/**
 * Riding conditions, the visible and audible side: light, sky and fog for dusk, night, rain and
 * fog; darker wet ground; rain streaks, tyre spray and drops on the visor; wind you can read
 * (dust, leaves or snow streaming across the trail and a windsock before every jump).
 *
 * The physics side (wet ground, wind field) is `applyConditionPhysics` in src/world/Conditions.ts;
 * `begin` applies both. Standard conditions change nothing: the look is the theme as the engine
 * set it, nothing extra is drawn and nothing runs per frame.
 *
 * Cheap on phones: two fixed-size line buffers (rain, wind streaks) and a handful of windsocks,
 * all allocated once; counts drop with the engine's quality level. No allocation per frame.
 */
import * as THREE from 'three';
import './weather.css';
import type { GameEngine } from '../engine/GameEngine';
import type { Sky } from '../engine/Sky';
import type { SoundEngine } from '../audio/SoundEngine';
import type { ParticleSystem } from './ParticleSystem';
import type { WorldData } from '../world/ZoneStructures';
import { applyConditionPhysics, cleanConditionCode, conditionOf, conditionTheme, STANDARD_CODE, themeIdOf, type Condition } from '../world/Conditions';
import { atmo } from '../world/Look';
import type { ZoneTheme } from '../world/Themes';

/** Engine internals the weather needs (passed once by GameEngine). */
export interface WeatherRefs {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  sky: Sky;
  sun: THREE.DirectionalLight;
  sunDir: THREE.Vector3;
  hemi: THREE.HemisphereLight;
  lamp: THREE.SpotLight;
  sound: SoundEngine;
  particles: ParticleSystem;
  /** 0 (full) .. 6 (lowest), the engine's automatic quality step. */
  quality: () => number;
}

const MAX_RAIN = 900;
const MAX_STREAKS = 160;
const MAX_SOCKS = 14;
const RAIN_BOX = 26; // half-size of the box of rain around the camera, metres

/** A pool of short line segments that move with a velocity and wrap round a box at the camera. */
class Streaks {
  public readonly lines: THREE.LineSegments;
  private pos: Float32Array;
  private data: Float32Array; // x y z vx vy vz per streak
  private max: number;
  public count = 0;
  /** Streak length, seconds of travel. */
  public len = 0.05;
  private seed = 12345;

  constructor(max: number, color: number, opacity: number) {
    this.max = max;
    this.pos = new Float32Array(max * 6);
    this.data = new Float32Array(max * 6);
    const g = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(this.pos, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', attr);
    g.setDrawRange(0, 0);
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: true });
    this.lines = new THREE.LineSegments(g, m);
    this.lines.frustumCulled = false;
    this.lines.renderOrder = 2;
    this.lines.visible = false;
  }

  public rand(): number {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  public setCount(n: number): void {
    this.count = Math.max(0, Math.min(this.max, n | 0));
    this.lines.geometry.setDrawRange(0, this.count * 2);
    this.lines.visible = this.count > 0;
  }

  public setStyle(color: number, opacity: number): void {
    const m = this.lines.material as THREE.LineBasicMaterial;
    m.color.setHex(color);
    m.opacity = opacity;
  }

  /** Raw streak data: x y z vx vy vz per streak. */
  public get buf(): Float32Array {
    return this.data;
  }

  /** Place streak i at (x, y, z) moving at (vx, vy, vz). */
  public put(i: number, x: number, y: number, z: number, vx: number, vy: number, vz: number): void {
    const d = this.data;
    const o = i * 6;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = vx;
    d[o + 4] = vy;
    d[o + 5] = vz;
  }

  /** Move every streak and write the segment ends. */
  public step(dt: number): void {
    const d = this.data;
    const p = this.pos;
    const L = this.len;
    for (let i = 0; i < this.count; i++) {
      const o = i * 6;
      d[o] += d[o + 3] * dt;
      d[o + 1] += d[o + 4] * dt;
      d[o + 2] += d[o + 5] * dt;
      p[o] = d[o];
      p[o + 1] = d[o + 1];
      p[o + 2] = d[o + 2];
      p[o + 3] = d[o] - d[o + 3] * L;
      p[o + 4] = d[o + 1] - d[o + 4] * L;
      p[o + 5] = d[o + 2] - d[o + 5] * L;
    }
    (this.lines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  public dispose(): void {
    this.lines.geometry.dispose();
    (this.lines.material as THREE.Material).dispose();
  }
}

interface Sock {
  root: THREE.Group;
  flag: THREE.Object3D;
  x: number;
  z: number;
  s: number;
}

export class Weather {
  /** Condition currently applied (physics and look). */
  public code = STANDARD_CODE;
  private cond: Condition = conditionOf(STANDARD_CODE);
  private world: WorldData | null = null;
  private litCode = STANDARD_CODE;
  private snowy = false;
  private rain: Streaks;
  private gusts: Streaks;
  private socks: Sock[] = [];
  private sockGroup = new THREE.Group();
  private sockPole: THREE.CylinderGeometry;
  private sockCone: THREE.ConeGeometry;
  private sockPoleMat: THREE.MeshStandardMaterial;
  private sockMat: THREE.MeshStandardMaterial;
  private groundMats: { mat: THREE.MeshStandardMaterial; color: THREE.Color; rough: number }[] = [];
  private visor: HTMLElement | null = null;
  private visorShown = -1;
  private sprayAccum = 0;
  private sockClock = 0;

  constructor(private engine: GameEngine, private refs: WeatherRefs) {
    this.rain = new Streaks(MAX_RAIN, 0xc8d4e4, 0.42);
    this.gusts = new Streaks(MAX_STREAKS, 0xd9c6a0, 0.5);
    refs.scene.add(this.rain.lines, this.gusts.lines, this.sockGroup);
    this.sockPole = new THREE.CylinderGeometry(0.045, 0.06, 3.2, 5);
    this.sockPole.translate(0, 1.6, 0);
    this.sockCone = new THREE.ConeGeometry(0.3, 1.5, 7, 1, true);
    // Cone along +z (the way the wind blows), open mouth at the pole.
    this.sockCone.rotateX(Math.PI / 2);
    this.sockCone.translate(0, 0, 0.75);
    this.sockPoleMat = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.6, metalness: 0.3, flatShading: true });
    this.sockMat = new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: 0.7, side: THREE.DoubleSide, flatShading: true, emissive: 0x5a1a00, emissiveIntensity: 0.25 });
    this.sockGroup.visible = false;
    engine.events.onFrame((dt) => this.frame(dt));
  }

  /** Apply `code` to `world` (physics, light, effects). Cheap when nothing changed. */
  public begin(world: WorldData | null, code: string): void {
    const clean = cleanConditionCode(code);
    if (!world) return;
    if (world !== this.world) {
      // A freshly built world was just lit by the engine with its own theme (standard).
      this.world = world;
      this.litCode = STANDARD_CODE;
      this.groundMats = [];
      atmo.uWet.value = 0;
      this.clearSocks();
      this.snowy = themeIdOf(world.theme) === 'winter';
    }
    applyConditionPhysics(world, clean);
    this.code = clean;
    this.cond = conditionOf(clean);
    if (this.litCode !== clean) {
      this.light(conditionTheme(world.theme, clean), world);
      this.wetGround(world, this.cond.wet);
      this.litCode = clean;
      this.clearSocks();
      if (this.cond.wind) this.buildSocks(world);
    }
    this.setupStreaks();
    this.soundBegin();
  }

  // ------------------------------------------------------------------ sound (SoundEngine weather beds)

  private soundOn = false;
  private soundLive = false;
  private soundClock = 0;

  /** A run (or replay) starts in this condition: arm the wet-tyre hiss, or free everything. */
  private soundBegin(): void {
    const snd = this.refs.sound;
    const c = this.cond;
    if (this.code === STANDARD_CODE || (!c.wet && !c.wind)) {
      snd.weatherOff();
      this.soundOn = false;
      return;
    }
    snd.setWetGround(this.snowy ? 0 : c.wet === 2 ? 1 : c.wet === 1 ? 0.5 : 0);
    this.soundOn = true;
    this.soundClock = 1; // update on the next frame
  }

  /**
   * Rain and wind levels, about twice a second (the engine ramps between steps). Wind follows the
   * gust at the rider: the same field and run clock the physics samples. Silent when paused; freed
   * in the menu and garage.
   */
  private soundFrame(dt: number): void {
    const e = this.engine;
    const snd = this.refs.sound;
    const c = this.cond;
    if (!c.wet && !c.wind) return;
    if (e.mode === 'menu' || e.mode === 'garage') {
      if (this.soundOn) snd.weatherOff();
      this.soundOn = false;
      return;
    }
    const live = (e.mode === 'riding' || e.mode === 'replay') && !e.paused;
    this.soundClock += dt;
    if (this.soundClock < 0.5 && live === this.soundLive) return;
    this.soundClock = 0;
    this.soundLive = live;
    if (!this.soundOn) this.soundBegin();
    const w = this.world;
    if (!w) return;
    const theme = themeIdOf(w.theme);
    snd.setRain(live && c.wet ? (c.wet === 2 ? 1 : 0.4) : 0, { night: c.light === 2 || !!w.theme.night, trees: theme === 'forest' || theme === 'autumn', snow: this.snowy });
    let wind = 0;
    if (live && c.wind && w.wind) {
      const s = e.physics.state;
      w.wind.sample(s.x, s.z, e.mode === 'riding' ? s.trailS : -1);
      wind = Math.min(1, Math.hypot(w.wind.wx, w.wind.wz) / 10);
    }
    snd.setWind(wind);
  }

  /** Same as the engine's own lighting in loadZoneWorld, from a theme adjusted for the condition. */
  private light(th: ZoneTheme, world: WorldData): void {
    const r = this.refs;
    const trail = world.trail;
    r.sky.apply(th, trail.pts[trail.pts.length - 1].y);
    // Thick fog: the far mountain ranges (drawn without scene fog, render order -9) disappear.
    if (this.cond.fog === 2) for (const m of r.sky.group.children) if (m.renderOrder === -9) m.visible = false;
    r.scene.fog = new THREE.Fog(th.fogColor, th.fogNear, th.fogFar);
    r.sunDir.set(...th.sunDir).normalize();
    r.sun.color.setHex(th.sunColor);
    r.sun.intensity = th.sunIntensity;
    r.hemi.color.setHex(th.hemiSky);
    r.hemi.groundColor.setHex(th.hemiGround);
    r.hemi.intensity = th.hemiIntensity;
    r.renderer.toneMappingExposure = th.exposure;
    r.lamp.visible = !!th.night;
    if (th.night) r.lamp.color.setHex(th.night.lamp);
    r.sound.setAmbience(th.ambience.wind, th.ambience.tone, th.ambience.birdsong, !!th.night);
  }

  /** Wet ground reads darker and glossier (terrain and trail ribbon materials). */
  private wetGround(world: WorldData, wet: number): void {
    if (!this.groundMats.length) {
      for (const m of [world.terrain.mesh, world.terrain.ribbon]) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && mat.isMeshStandardMaterial) this.groundMats.push({ mat, color: mat.color.clone(), rough: mat.roughness });
      }
    }
    const k = wet === 2 ? 1 : wet === 1 ? 0.5 : 0;
    atmo.uWet.value = this.snowy ? 0 : k;
    for (const g of this.groundMats) {
      g.mat.color.copy(g.color).multiplyScalar(1 - 0.38 * k);
      g.mat.color.r *= 1 - 0.04 * k;
      g.mat.roughness = Math.max(0.4, g.rough - 0.45 * k);
    }
  }

  private setupStreaks(): void {
    const q = this.refs.quality();
    const scale = q >= 5 ? 0.35 : q >= 3 ? 0.6 : 1;
    const c = this.cond;
    if (c.wet) {
      this.rain.setCount((c.wet === 2 ? MAX_RAIN : MAX_RAIN * 0.45) * scale);
      if (this.snowy) {
        this.rain.setStyle(0xf4f7fb, 0.75);
        this.rain.len = 0.06;
      } else {
        this.rain.setStyle(c.light === 2 ? 0x8a9ab4 : 0xd2dcea, c.light === 2 ? 0.35 : 0.55);
        this.rain.len = 0.06;
      }
      this.seedBox(this.rain, true);
    } else this.rain.setCount(0);
    if (c.wind) {
      const theme = this.world ? themeIdOf(this.world.theme) : '';
      const col = this.snowy ? 0xf6f9fc : theme === 'autumn' ? 0xe8a050 : theme === 'mesa' ? 0xf3dcb4 : theme === 'forest' ? 0xc8cf8a : c.light === 2 ? 0x9aa6bc : 0xf0e6c8;
      this.gusts.setStyle(col, c.light === 2 ? 0.4 : 0.7);
      this.gusts.len = 0.16;
      this.gusts.setCount((c.wind === 2 ? MAX_STREAKS : MAX_STREAKS * 0.45) * scale);
      this.seedBox(this.gusts, false);
    } else this.gusts.setCount(0);
    this.sockGroup.visible = !!c.wind && this.socks.length > 0;
    if (!c.wet) this.setVisor(0);
  }

  private seedBox(st: Streaks, rain: boolean): void {
    const cam = this.refs.camera.position;
    for (let i = 0; i < st.count; i++) this.respawn(st, i, cam.x, cam.y, cam.z, rain, true);
  }

  private respawn(st: Streaks, i: number, cx: number, cy: number, cz: number, rain: boolean, anywhere: boolean): void {
    const w = this.world?.wind;
    const wx = w ? w.ux * w.mean : 0;
    const wz = w ? w.uz * w.mean : 0;
    if (rain) {
      const fall = this.snowy ? 2.2 : 13;
      const drift = this.snowy ? 0.9 : 0.55;
      st.put(
        i,
        cx + (st.rand() * 2 - 1) * RAIN_BOX,
        cy + (anywhere ? (st.rand() * 2 - 1) * 12 : 10 + st.rand() * 4),
        cz + (st.rand() * 2 - 1) * RAIN_BOX,
        wx * drift + (this.snowy ? (st.rand() - 0.5) * 0.8 : 0),
        -fall * (0.85 + st.rand() * 0.3),
        wz * drift + (this.snowy ? (st.rand() - 0.5) * 0.8 : 0)
      );
    } else {
      // Wind streaks: start upwind of the rider, low over the ground, and stream across.
      const s = this.engine.physics.state;
      const len = Math.hypot(wx, wz) || 1;
      const ux = wx / len;
      const uz = wz / len;
      const along = anywhere ? (st.rand() * 2 - 1) * 22 : -22 - st.rand() * 4;
      const across = (st.rand() * 2 - 1) * 22;
      const sp = Math.max(2.5, len) * (1.1 + st.rand() * 0.6);
      st.put(i, s.x + ux * along - uz * across, s.y + 0.15 + st.rand() * 2.2, s.z + uz * along + ux * across, ux * sp, (st.rand() - 0.4) * 0.6, uz * sp);
    }
  }

  // ------------------------------------------------------------------ windsocks

  private buildSocks(world: WorldData): void {
    const trail = world.trail;
    const spots: number[] = [];
    for (const f of trail.feats) if (f.lipAt !== undefined && f.lane === undefined) spots.push(f.s0 + f.lipAt - 9);
    for (const st of world.structures) {
      if (st.kind !== 'kicker') continue;
      const m = trail.locate(st.x, st.z, 20);
      if (m) spots.push(m.s - st.length * 0.5 - 8);
    }
    spots.sort((a, b) => a - b);
    let last = -1e9;
    for (const s of spots) {
      if (this.socks.length >= MAX_SOCKS) break;
      if (s < 10 || s - last < 30) continue;
      last = s;
      const side = this.socks.length % 2 ? 1 : -1;
      const pose = trail.poseAt(s);
      const off = trail.laneLat ? Math.abs(trail.laneLat(s, side > 0 ? 'hard' : 'safe')) : 0;
      const lat = side * (pose.halfW + off + 1.6);
      const x = pose.x + pose.rx * lat;
      const z = pose.z + pose.rz * lat;
      const y = world.terrain.heightAt(x, z);
      const root = new THREE.Group();
      root.position.set(x, y, z);
      const pole = new THREE.Mesh(this.sockPole, this.sockPoleMat);
      const flag = new THREE.Mesh(this.sockCone, this.sockMat);
      flag.position.y = 3.05;
      flag.rotation.order = 'YXZ'; // droop about the sock's own axis, after turning it downwind
      pole.castShadow = false;
      flag.castShadow = false;
      root.add(pole, flag);
      this.sockGroup.add(root);
      this.socks.push({ root, flag, x, z, s });
    }
    this.sockGroup.visible = this.socks.length > 0;
  }

  private clearSocks(): void {
    for (const s of this.socks) this.sockGroup.remove(s.root);
    this.socks = [];
    this.sockGroup.visible = false;
  }

  // ------------------------------------------------------------------ per frame

  private setVisor(v: number): void {
    if (!this.visor) {
      if (v <= 0) return;
      this.visor = document.createElement('div');
      this.visor.className = 'cond-visor';
      this.visor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(this.visor);
    }
    const q = Math.round(v * 20) / 20;
    if (q === this.visorShown) return;
    this.visorShown = q;
    this.visor.style.opacity = String(q);
    this.visor.classList.toggle('on', q > 0);
  }

  private frame(dt: number): void {
    if (this.code === STANDARD_CODE) return;
    const world = this.engine.world;
    if (!world || world !== this.world) {
      // A new world was built without a condition (a replay of another trail): show it plain.
      this.rain.setCount(0);
      this.gusts.setCount(0);
      this.clearSocks();
      this.setVisor(0);
      this.code = STANDARD_CODE;
      this.refs.sound.weatherOff();
      this.soundOn = false;
      return;
    }
    this.soundFrame(dt);
    const e = this.engine;
    const cam = this.refs.camera.position;
    const riding = e.mode === 'riding';
    const live = e.captureHold !== 'photo';
    const step = live ? dt : 0;

    // Rain: wraps round the camera.
    if (this.rain.count) {
      const d = this.rain.buf;
      for (let i = 0; i < this.rain.count; i++) {
        const o = i * 6;
        if (d[o + 1] < cam.y - 12 || Math.abs(d[o] - cam.x) > RAIN_BOX || Math.abs(d[o + 2] - cam.z) > RAIN_BOX) this.respawn(this.rain, i, cam.x, cam.y, cam.z, true, false);
      }
      this.rain.step(step);
    }

    // Wind streaks near the rider.
    if (this.gusts.count) {
      const s = e.physics.state;
      const d = this.gusts.buf;
      for (let i = 0; i < this.gusts.count; i++) {
        const o = i * 6;
        const dx = d[o] - s.x;
        const dz = d[o + 2] - s.z;
        if (dx * dx + dz * dz > 30 * 30 || d[o + 1] < s.y - 3 || d[o + 1] > s.y + 6) this.respawn(this.gusts, i, cam.x, cam.y, cam.z, false, false);
      }
      this.gusts.step(step);
    }

    // Windsocks: point downwind, fill out with the local gust.
    const wind = world.wind;
    if (wind && this.socks.length) {
      this.sockClock += step;
      for (const k of this.socks) {
        wind.sample(k.x, k.z, k.s);
        const v = Math.hypot(wind.wx, wind.wz);
        const fill = Math.min(1, v / 7);
        k.flag.rotation.y = Math.atan2(wind.wx, wind.wz);
        k.flag.rotation.x = (1 - fill) * 1.05 + Math.sin(this.sockClock * (6 + v) + k.s) * 0.05 * fill;
        k.flag.scale.z = 0.55 + 0.45 * fill;
      }
    }

    // Spray off the tyres and drops on the visor.
    const c = this.cond;
    if (c.wet && riding && live) {
      const s = e.physics.state;
      const v = Math.abs(s.speed);
      if (s.grounded && !s.crashed && v > 3.5 && !this.snowy) {
        this.sprayAccum += dt * v * (c.wet === 2 ? 2.2 : 1) * (this.refs.quality() >= 4 ? 0.5 : 1);
        while (this.sprayAccum >= 1) {
          this.sprayAccum -= 1;
          const fx = Math.sin(s.yaw);
          const fz = Math.cos(s.yaw);
          this.refs.particles.emit(s.x - fx * 0.6, s.y + 0.25, s.z - fz * 0.6, -s.vx * 0.05, 1.4, -s.vz * 0.05, 'metal', 0.8);
        }
      }
      const fp = e.profile.settings.cameraMode === 'first_person';
      this.setVisor(fp && !this.snowy ? (c.wet === 2 ? 0.75 : 0.4) * Math.min(1, 0.45 + v / 14) : 0);
    } else if (this.visorShown > 0) this.setVisor(0);
  }
}

import * as THREE from 'three';
import { BikeModel } from '../bike/BikeModel';
import { BikePhysicsState, BikeSpec, BikeUpgrades, LiveryConfig, ReplayFrame, ZoneId } from '../types';

const KEY = 'loamline_ghosts_v1';
const STRIDE = 7;

export interface GhostData {
  time: number;
  /** Flat samples at 10 Hz: x, y, z, yaw, pitch, roll, flags (1 grounded, 2 rear pivot, 4 front pivot). */
  f: number[];
}

type GhostStore = Partial<Record<ZoneId, GhostData>>;

function readStore(): GhostStore {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as GhostStore;
  } catch {
    return {};
  }
}

export function saveGhost(zoneId: ZoneId, time: number, frames: ReplayFrame[]): void {
  const f: number[] = [];
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  // Resample on an exact 0.1 s grid: playback assumes sample i is at i / 10 seconds.
  const flags = (fr: ReplayFrame): number => (fr.gnd ? 1 : 0) | (fr.pm === 1 ? 2 : 0) | (fr.pm === 2 ? 4 : 0);
  const end = frames.length ? frames[frames.length - 1].t : -1;
  let j = 0;
  for (let k = 0; k * 0.1 <= end; k++) {
    const t = k * 0.1;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
    const n = frames[Math.min(j + 1, frames.length - 1)];
    const fr = n.t - t < t - frames[j].t ? n : frames[j];
    f.push(r2(fr.x), r2(fr.y), r2(fr.z), r2(fr.yaw), r2(fr.pitch), r2(fr.roll), flags(fr));
  }
  const store = readStore();
  store[zoneId] = { time, f };
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // Storage full: a ghost is a nice-to-have, drop it quietly.
  }
}

/** A translucent copy of the rider replaying the player's best run on this trail. */
export class Ghost {
  public model: BikeModel;
  private data: GhostData | null = null;
  private state: BikePhysicsState;
  private material = new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.3, depthWrite: false });
  private prevX = 0;
  private prevZ = 0;

  constructor(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig, template: BikePhysicsState) {
    this.model = new BikeModel(spec, upgrades, livery);
    this.state = { ...template };
    this.skin();
    this.model.root.visible = false;
  }

  public rebuild(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig): void {
    this.model.rebuild(spec, upgrades, livery);
    this.skin();
  }

  private skin(): void {
    this.model.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.material = this.material;
      m.castShadow = false;
      m.receiveShadow = false;
      m.renderOrder = 5;
    });
  }

  public load(zoneId: ZoneId): void {
    this.data = readStore()[zoneId] ?? null;
    this.model.root.visible = false;
  }

  public get bestTime(): number | null {
    return this.data ? this.data.time : null;
  }

  /** Pose the ghost at run time `t`; fades out when it would block the player's view. */
  public update(t: number, dt: number, active: boolean, playerX: number, playerZ: number): void {
    const d = this.data;
    if (!d || !active) {
      this.model.root.visible = false;
      return;
    }
    const n = d.f.length / STRIDE;
    const ft = t * 10;
    if (ft >= n - 1) {
      this.model.root.visible = false;
      return;
    }
    const i = Math.max(0, Math.floor(ft));
    const a = ft - i;
    const o0 = i * STRIDE;
    const o1 = o0 + STRIDE;
    const f = d.f;
    const lerp = (k: number): number => f[o0 + k] + (f[o1 + k] - f[o0 + k]) * a;
    const lerpA = (k: number): number => {
      let diff = ((f[o1 + k] - f[o0 + k] + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return f[o0 + k] + diff * a;
    };
    const s = this.state;
    s.x = lerp(0);
    s.y = lerp(1);
    s.z = lerp(2);
    s.yaw = lerpA(3);
    s.pitch = lerpA(4);
    s.roll = lerpA(5);
    const flags = f[o0 + 6];
    s.grounded = (flags & 1) !== 0;
    s.pivotMode = flags & 2 ? 'rear' : flags & 4 ? 'front' : 'center';
    s.manualActive = (flags & 2) !== 0;
    s.stoppieActive = (flags & 4) !== 0;
    s.weightShift = flags & 2 ? -1 : flags & 4 ? 1 : 0;
    s.crashed = false;
    s.airTime = s.grounded ? 0 : 0.5;
    const speed = Math.hypot(s.x - this.prevX, s.z - this.prevZ) / Math.max(dt, 1e-3);
    this.prevX = s.x;
    this.prevZ = s.z;
    s.speed = Math.min(30, speed);
    s.wheelSpin += (s.speed / 0.37) * dt;
    s.pedalCadence = 0;
    s.frontCompression = 0.2;
    s.rearCompression = 0.2;
    s.steerAngle = 0;
    s.leanAngle = 0;

    const dist = Math.hypot(s.x - playerX, s.z - playerZ);
    const fade = Math.max(0, Math.min(1, (dist - 2.5) / 5));
    this.material.opacity = 0.34 * fade;
    this.model.root.visible = fade > 0.02;
    if (this.model.root.visible) {
      this.model.applyPhysicsState(s);
      (this.model as unknown as { update?: (dt: number) => void }).update?.(dt);
    }
  }
}

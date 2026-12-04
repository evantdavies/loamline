import * as THREE from 'three';
import { BikeModel } from '../bike/BikeModel';
import { whipFromAirRoll } from '../bike/whipStyle';
import { freeRivalSpace } from '../share/rivals';
import { isSampleArray, resampleFrames, STRIDE } from '../share/frames';
import { BikePhysicsState, BikeSpec, BikeUpgrades, LiveryConfig, ReplayFrame, ZoneId } from '../types';
import type { Difficulty } from '../physics/Difficulty';

const KEY = 'loamline_ghosts_v1';
const GEN_PREFIX = 'gen:';
/**
 * Rider levels: the Easy ghost of a trail is stored under the trail id itself (so every ghost saved
 * before levels existed is the Easy ghost), Normal and Expert under `<trail id>@normal` / `@expert`.
 * No trail id contains '@'.
 */
const LEVEL_SEP = '@';

/** Store key of a trail's ghost at a rider level. */
export function ghostKey(zoneId: ZoneId, level: Difficulty = 'easy'): string {
  return level === 'easy' ? zoneId : `${zoneId}${LEVEL_SEP}${level}`;
}

/** The trail id of a store key (strips the level). */
function keyZone(key: string): string {
  const at = key.lastIndexOf(LEVEL_SEP);
  return at > 0 ? key.slice(0, at) : key;
}

/** Who rode the stored best run, so it can be shared as a link with the right bike and paint. */
export interface GhostMeta {
  name?: string;
  bikeId: string;
  upgrades: BikeUpgrades;
  livery: LiveryConfig;
  score: number;
  /** ms since epoch */
  date: number;
}

export interface GhostData {
  time: number;
  /** Samples per second (default 10). */
  hz?: number;
  /** Flat samples: x, y, z, yaw, pitch, roll, flags (1 grounded, 2 rear pivot, 4 front pivot). */
  f: number[];
  meta?: GhostMeta;
  /** Layout signature of the trail it was recorded on (Trail.signature()). Missing = old ghost. */
  sig?: string;
  /** When it was saved (ms); generated-trail ghosts are dropped oldest first when space runs out. */
  at?: number;
}

type GhostStore = Partial<Record<ZoneId, GhostData>>;

/**
 * Hooks the game supplies (GhostShareUI sets them): the current layout signature of a trail when it
 * is built, which generated trails to keep ghosts for, and what to do when a ghost is stale.
 */
export interface GhostStoreConfig {
  /** Signature of the trail as built right now, or null when it is not built. */
  signature?: (zoneId: ZoneId) => string | null;
  /** Generated-trail ids whose records are kept (the recent list); other `gen:` ghosts are pruned. */
  keepGen?: () => Iterable<string>;
  /** A stored ghost was recorded on a different layout and has been dropped (`level`: whose ghost). */
  onStale?: (zoneId: ZoneId, level: Difficulty) => void;
}

let config: GhostStoreConfig = {};

export function configureGhostStore(c: GhostStoreConfig): void {
  config = { ...config, ...c };
}

/** Read and validate the own-ghost store; anything malformed is dropped, never trusted. */
function readStore(): GhostStore {
  let raw: unknown;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
  const out: GhostStore = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const g = v as Partial<GhostData>;
    if (typeof g.time !== 'number' || !Number.isFinite(g.time) || g.time <= 0 || !isSampleArray(g.f)) continue;
    const hz = typeof g.hz === 'number' && Number.isInteger(g.hz) && g.hz >= 1 && g.hz <= 20 ? g.hz : 10;
    out[k as ZoneId] = {
      time: g.time,
      hz,
      f: g.f,
      meta: g.meta && typeof g.meta === 'object' ? g.meta : undefined,
      sig: typeof g.sig === 'string' && g.sig.length <= 16 ? g.sig : undefined,
      at: typeof g.at === 'number' && Number.isFinite(g.at) ? g.at : 0,
    };
  }
  return out;
}

function keepSet(): Set<string> | null {
  if (!config.keepGen) return null;
  try {
    return new Set(config.keepGen());
  } catch {
    return null;
  }
}

/** Remove generated-trail ghosts not in `keep`; built-in trails are never touched. Returns how many went. */
function pruneStore(store: GhostStore, keep: Set<string>, protect?: string): number {
  let n = 0;
  for (const k of Object.keys(store)) {
    if (k.startsWith(GEN_PREFIX) && k !== protect && !keep.has(keyZone(k))) {
      delete store[k as ZoneId];
      n++;
    }
  }
  return n;
}

/** Drop the oldest generated-trail ghost (never `protect`, never a built-in trail). */
function dropOldestGen(store: GhostStore, protect?: string): boolean {
  let victim: string | null = null;
  let oldest = Infinity;
  for (const [k, g] of Object.entries(store)) {
    if (!k.startsWith(GEN_PREFIX) || k === protect || !g) continue;
    const at = g.at ?? 0;
    if (at < oldest) {
      oldest = at;
      victim = k;
    }
  }
  if (victim === null) return false;
  delete store[victim as ZoneId];
  return true;
}

/** Drop the oldest Normal / Expert ghost (never `protect`, never an Easy ghost). */
function dropOldestLevel(store: GhostStore, protect?: string): boolean {
  let victim: string | null = null;
  let oldest = Infinity;
  for (const [k, g] of Object.entries(store)) {
    if (keyZone(k) === k || k === protect || !g) continue;
    const at = g.at ?? 0;
    if (at < oldest) {
      oldest = at;
      victim = k;
    }
  }
  if (victim === null) return false;
  delete store[victim as ZoneId];
  return true;
}

/**
 * Write the store. If storage is full: first old generated-trail ghosts go (oldest first, never the
 * one being saved, never a built-in trail's), then received rival ghosts, then the oldest Normal /
 * Expert ghosts. A built-in trail's Easy ghost and the profile are never touched.
 */
function writeStore(store: GhostStore, protect?: string): boolean {
  for (let tries = 0; tries < 120; tries++) {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
      return true;
    } catch {
      if (dropOldestGen(store, protect)) continue;
      if (freeRivalSpace()) continue;
      if (!dropOldestLevel(store, protect)) return false;
    }
  }
  return false;
}

/** Prune own-best ghosts of generated trails that are no longer in the recent list. */
export function pruneGenGhosts(keep?: Iterable<string>): number {
  const set = keep ? new Set(keep) : keepSet();
  if (!set) return 0;
  const store = readStore();
  const n = pruneStore(store, set);
  if (n) writeStore(store);
  return n;
}

export function saveGhost(zoneId: ZoneId, time: number, frames: ReplayFrame[], level: Difficulty = 'easy'): void {
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  // Resample on an exact 0.1 s grid: playback assumes sample i is at i / 10 seconds.
  const f = resampleFrames(frames, 10).map(r2);
  if (f.length < STRIDE * 2) return;
  const store = readStore();
  let sig: string | undefined;
  try {
    sig = config.signature?.(zoneId) ?? undefined;
  } catch {
    sig = undefined;
  }
  const key = ghostKey(zoneId, level) as ZoneId;
  store[key] = { time, hz: 10, f, sig, at: Date.now() };
  const keep = keepSet();
  if (keep) pruneStore(store, keep, key);
  // Storage full even after making room: a ghost is a nice-to-have, drop it quietly.
  writeStore(store, key);
}

/** Your stored best-run ghost on a trail at a rider level (default Easy), or null. */
export function loadOwnGhost(zoneId: ZoneId, level: Difficulty = 'easy'): GhostData | null {
  return readStore()[ghostKey(zoneId, level) as ZoneId] ?? null;
}

/** Remove a stored own-best ghost (the best time in the profile is not affected). */
export function dropOwnGhost(zoneId: ZoneId, level: Difficulty = 'easy'): void {
  const store = readStore();
  const key = ghostKey(zoneId, level) as ZoneId;
  if (!store[key]) return;
  delete store[key];
  writeStore(store);
}

/**
 * The stored ghost for a trail if it was recorded on the layout built now. A ghost from another
 * layout (or from before signatures existed) is dropped quietly and `onStale` is told.
 * When the trail is not built (no signature available) the stored ghost is returned unchecked.
 */
export function loadMatchingGhost(zoneId: ZoneId, currentSig: string | null, level: Difficulty = 'easy'): GhostData | null {
  const g = readStore()[ghostKey(zoneId, level) as ZoneId] ?? null;
  if (!g || currentSig === null) return g;
  if (g.sig === currentSig) return g;
  dropOwnGhost(zoneId, level);
  try {
    config.onStale?.(zoneId, level);
  } catch {
    // a failing hook must not stop the ride
  }
  return null;
}

/** Remember who rode the stored best run (called right after saveGhost on a new best). */
export function annotateOwnGhost(zoneId: ZoneId, time: number, meta: GhostMeta, sig?: string, level: Difficulty = 'easy'): void {
  const store = readStore();
  const key = ghostKey(zoneId, level) as ZoneId;
  const g = store[key];
  if (!g || Math.abs(g.time - time) > 0.005) return;
  g.meta = meta;
  if (sig && !g.sig) g.sig = sig;
  writeStore(store, key);
}

export interface GhostStyle {
  /** 'own' = the pale best-run ghost; 'rival' = the rider's own bike and paint, tinted, with a name tag. */
  kind: 'own' | 'rival';
  /** Rival tint (hex). */
  tint?: number;
  /** Rival name tag text. */
  label?: string;
}

const TAG_W = 256;
const TAG_H = 64;
const TAG_HEIGHT = 2.15;

/** A translucent copy of a rider replaying a stored run on this trail. */
export class Ghost {
  public model: BikeModel;
  /** Name tag (rival ghosts only): add it to the scene beside `model.root`. */
  public tag: THREE.Sprite | null = null;
  private data: GhostData | null = null;
  private state: BikePhysicsState;
  private material = new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.3, depthWrite: false });
  private rivalMats: THREE.Material[] = [];
  private style: GhostStyle;
  private tagTex: THREE.CanvasTexture | null = null;
  private prevX = 0;
  private prevZ = 0;
  /** True while the ghost is being replayed (even when faded out next to the rider). */
  private live = false;
  private _v = new THREE.Vector3();

  constructor(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig, template: BikePhysicsState, style: GhostStyle = { kind: 'own' }) {
    this.style = style;
    this.model = new BikeModel(spec, upgrades, livery, 'standard');
    this.state = { ...template };
    this.skin();
    this.model.root.visible = false;
    if (style.kind === 'rival' && style.label) this.makeTag(style.label, livery.accentColor);
  }

  public rebuild(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig): void {
    this.model.rebuild(spec, upgrades, livery);
    this.skin();
  }

  private skin(): void {
    if (this.style.kind === 'rival') {
      this.skinRival();
      return;
    }
    this.model.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.material = this.material;
      m.castShadow = false;
      m.receiveShadow = false;
      m.renderOrder = 5;
    });
  }

  /** Keep the rider's own bike and paint, see-through and tinted so it never reads as a real rider. */
  private skinRival(): void {
    const mats = new Set<THREE.Material>();
    this.model.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = false;
      m.receiveShadow = false;
      m.renderOrder = 6;
      const list = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of list) if (mat.colorWrite !== false) mats.add(mat);
    });
    const tint = new THREE.Color(this.style.tint ?? 0xffa23a);
    for (const mat of mats) {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.opacity = 0.5;
      const std = mat as THREE.MeshStandardMaterial;
      if (std.color) std.color.lerp(tint, 0.25);
      if (std.emissive) {
        std.emissive.copy(tint);
        std.emissiveIntensity = 0.32;
      }
      mat.needsUpdate = true;
    }
    this.rivalMats = [...mats];
  }

  private makeTag(label: string, accent: string): void {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = TAG_W;
    canvas.height = TAG_H;
    const g = canvas.getContext('2d');
    if (!g) return;
    g.font = '700 32px system-ui, -apple-system, "Segoe UI", sans-serif';
    const tw = Math.min(TAG_W - 52, g.measureText(label).width);
    const w = tw + 48;
    const x0 = (TAG_W - w) / 2;
    const y0 = 8;
    const h = 46;
    const box = (x: number, y: number, bw: number, bh: number, r: number): void => {
      g.beginPath();
      if (typeof g.roundRect === 'function') g.roundRect(x, y, bw, bh, r);
      else g.rect(x, y, bw, bh);
      g.fill();
    };
    const tint = '#' + new THREE.Color(this.style.tint ?? 0xffa23a).getHexString();
    g.fillStyle = 'rgba(12, 16, 22, 0.72)';
    box(x0, y0, w, h, 23);
    g.strokeStyle = tint;
    g.lineWidth = 3;
    g.beginPath();
    if (typeof g.roundRect === 'function') g.roundRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3, 22);
    else g.rect(x0 + 1.5, y0 + 1.5, w - 3, h - 3);
    g.stroke();
    // A small ghost-dot in the rider's accent colour.
    g.fillStyle = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : tint;
    g.beginPath();
    g.arc(x0 + 20, y0 + h / 2, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f8fafc';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillText(label, x0 + 34, y0 + h / 2 + 1, TAG_W - 52);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 20;
    sprite.center.set(0.5, 0);
    sprite.visible = false;
    this.tag = sprite;
    this.tagTex = tex;
  }

  public load(zoneId: ZoneId, level: Difficulty = 'easy'): void {
    let sig: string | null = null;
    try {
      sig = config.signature?.(zoneId) ?? null;
    } catch {
      sig = null;
    }
    this.data = loadMatchingGhost(zoneId, sig, level);
    this.model.root.visible = false;
  }

  /** Race against a given run instead of the stored best (rival ghosts). */
  public setData(data: GhostData | null): void {
    this.data = data && isSampleArray(data.f) ? data : null;
    this.hide();
  }

  public get bestTime(): number | null {
    return this.data ? this.data.time : null;
  }

  /** Where the ghost is on the ground right now, for the course map; null when it is not running. */
  public mapPos(): { x: number; z: number } | null {
    return this.live ? { x: this.state.x, z: this.state.z } : null;
  }

  public hide(): void {
    this.live = false;
    this.model.root.visible = false;
    if (this.tag) this.tag.visible = false;
  }

  /**
   * Pose the ghost at run time `t`; fades out when it would block the player's view.
   * `camera` is only needed to size the name tag of a rival ghost.
   */
  public update(t: number, dt: number, active: boolean, playerX: number, playerZ: number, camera?: THREE.PerspectiveCamera): void {
    const d = this.data;
    if (!d || !active) {
      this.hide();
      return;
    }
    const n = d.f.length / STRIDE;
    const ft = t * (d.hz ?? 10);
    if (ft >= n - 1) {
      this.hide();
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
    this.live = true;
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
    // Ghost frames carry roll but no whip angle: in the air the two go together, so the whip is read back from the roll (eased).
    s.whipAngle += ((s.grounded ? 0 : whipFromAirRoll(s.roll)) - s.whipAngle) * Math.min(1, dt * 8);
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
    if (this.style.kind === 'rival') {
      for (const m of this.rivalMats) m.opacity = 0.5 * fade;
    } else {
      this.material.opacity = 0.34 * fade;
    }
    this.model.root.visible = fade > 0.02;
    if (this.model.root.visible) {
      this.model.applyPhysicsState(s);
      (this.model as unknown as { update?: (dt: number) => void }).update?.(dt);
    }

    const tag = this.tag;
    if (tag) {
      tag.visible = this.model.root.visible && fade > 0.3;
      if (tag.visible) {
        tag.position.set(s.x, s.y + TAG_HEIGHT, s.z);
        let h = 0.5;
        if (camera) {
          const camDist = this._v.set(s.x, s.y + 1, s.z).distanceTo(camera.position);
          const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
          h = Math.max(0.34, Math.min(30, camDist * viewH * 0.042));
        }
        tag.scale.set(h * 4, h, 1);
        (tag.material as THREE.SpriteMaterial).opacity = Math.min(1, fade);
      }
    }
  }

  public dispose(): void {
    this.hide();
    this.model.root.removeFromParent();
    this.model.dispose();
    this.material.dispose();
    if (this.tag) {
      this.tag.removeFromParent();
      (this.tag.material as THREE.SpriteMaterial).dispose();
    }
    this.tagTex?.dispose();
  }
}

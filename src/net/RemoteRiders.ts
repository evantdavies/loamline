/**
 * Other racers in a multiplayer room: their pose wire format, a jitter buffer per rider, and a solid
 * bike + rider (with a floating name tag) drawn from those buffered poses.
 *
 * Poses come from someone else's browser, so everything that arrives here is validated and clamped
 * before it can reach a matrix: a bad packet is dropped, never rendered.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BikeModel } from '../bike/BikeModel';
import { BIKES, getBikeById, getEffectiveBikeSpec } from '../data/bikes';
import { BikePhysicsState, BikeUpgrades, LiveryConfig, LiveryPattern } from '../types';
import { MAX_RIDERS, PeerId, POSE_HZ, RiderIdentity, RoomPlayer } from './types';

// =====================================================================================
// Wire format
// =====================================================================================

export const POSE_VERSION = 1;

/**
 * Flat pose layout (index: field, unit, rounding). About 110-170 bytes as JSON.
 *
 *  0 version (=1)            10 speed m/s (0.01)        20 barspin angle rad (0.01)
 *  1 t sender race clock s   11 steer (0.01)            21 whip rad (0.01)
 *  2 x m (0.01)              12 body lean (0.01)        22 tabletop (0.01)
 *  3 y m (0.01)              13 front compression (.01) 23 spin angle rad (0.01)
 *  4 z m (0.01)              14 rear compression (0.01) 24 no-hand (0.01)
 *  5 yaw rad (0.001)         15 crouch (0.01)           25 crash timer s (0.01)
 *  6 pitch rad (0.001)       16 weight shift (0.01)     26 flags: 1 grounded, 2 crashed, 4 rear pivot,
 *  7 roll rad (0.001)        17 pedal cadence (0.01)       8 front pivot, 16 barspin active
 *  8 pitch rate rad/s (0.01) 18 crank angle rad (0.01)  27 teleport epoch (0..999, bumps on rewind/respawn)
 *  9 vertical speed m/s (.01)19 brake (0.01)
 *
 * `t` is the sender's race clock (seconds since GO, negative on the grid). Receivers only use it to
 * order and space samples; they never compare it with their own clock directly.
 */
export const POSE_LEN = 28;

const P = {
  ver: 0,
  t: 1,
  x: 2,
  y: 3,
  z: 4,
  yaw: 5,
  pitch: 6,
  roll: 7,
  pitchVel: 8,
  vy: 9,
  speed: 10,
  steer: 11,
  lean: 12,
  fc: 13,
  rc: 14,
  crouch: 15,
  shift: 16,
  cadence: 17,
  crank: 18,
  brake: 19,
  barspin: 20,
  whip: 21,
  tabletop: 22,
  spin: 23,
  noHand: 24,
  crashTimer: 25,
  flags: 26,
  epoch: 27,
} as const;

const enum K {
  Lin,
  Ang,
  Step,
}

/** Per field: interpolation kind, min, max, rounding step. Angles are wrapped, not clamped. */
const FIELDS: ReadonlyArray<readonly [K, number, number, number]> = [
  [K.Step, 1, 1, 1], // ver
  [K.Lin, -120, 36000, 0.01], // t
  [K.Lin, -1e5, 1e5, 0.01], // x
  [K.Lin, -1e4, 1e4, 0.01], // y
  [K.Lin, -1e5, 1e5, 0.01], // z
  [K.Ang, -Math.PI, Math.PI, 0.001], // yaw
  [K.Ang, -Math.PI, Math.PI, 0.001], // pitch
  [K.Ang, -Math.PI, Math.PI, 0.001], // roll
  [K.Lin, -25, 25, 0.01], // pitchVel
  [K.Lin, -40, 40, 0.01], // vy
  [K.Lin, -40, 40, 0.01], // speed
  [K.Lin, -1.6, 1.6, 0.01], // steer
  [K.Lin, -1.5, 1.5, 0.01], // lean
  [K.Lin, 0, 1, 0.01], // fc
  [K.Lin, 0, 1, 0.01], // rc
  [K.Lin, 0, 1, 0.01], // crouch
  [K.Lin, -1, 1, 0.01], // shift
  [K.Lin, 0, 1, 0.01], // cadence
  [K.Ang, -Math.PI, Math.PI, 0.01], // crank
  [K.Lin, 0, 1, 0.01], // brake
  [K.Ang, -Math.PI, Math.PI, 0.01], // barspin
  [K.Lin, -2, 2, 0.01], // whip
  [K.Lin, -1.5, 1.5, 0.01], // tabletop
  [K.Ang, -Math.PI, Math.PI, 0.01], // spin
  [K.Lin, 0, 1, 0.01], // noHand
  [K.Lin, 0, 30, 0.01], // crashTimer
  [K.Step, 0, 31, 1], // flags
  [K.Step, 0, 999, 1], // epoch
];

/** Fields that must be present and finite or the whole pose is rejected. */
const CRITICAL: readonly number[] = [P.ver, P.t, P.x, P.y, P.z];

const TAU = Math.PI * 2;
function wrapPi(a: number): number {
  let r = (a + Math.PI) % TAU;
  if (r < 0) r += TAU;
  return r - Math.PI;
}
function roundTo(v: number, step: number): number {
  const r = Math.round(v / step) * step;
  // Strip float noise (0.30000000000000004) so the JSON stays short.
  return step >= 1 ? r : Number(r.toFixed(step >= 0.01 ? 2 : 3));
}
function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** The slice of a physics state the pose carries (the model state, after pivot correction). */
export type PoseSource = Pick<
  BikePhysicsState,
  | 'x'
  | 'y'
  | 'z'
  | 'yaw'
  | 'pitch'
  | 'roll'
  | 'pitchVel'
  | 'vy'
  | 'speed'
  | 'steerAngle'
  | 'leanAngle'
  | 'frontCompression'
  | 'rearCompression'
  | 'crouchAmount'
  | 'weightShift'
  | 'pedalCadence'
  | 'crankAngle'
  | 'brakeInput'
  | 'barspinAngle'
  | 'whipAngle'
  | 'tabletopAmount'
  | 'spinAngle'
  | 'noHandAmount'
  | 'crashTimer'
  | 'grounded'
  | 'crashed'
  | 'pivotMode'
  | 'barspinActive'
>;

/** Build the wire pose for the local rider. `t` = sender race clock; `epoch` bumps on every teleport. */
export function packPose(s: PoseSource, t: number, epoch: number): number[] {
  const flags =
    (s.grounded ? 1 : 0) |
    (s.crashed ? 2 : 0) |
    (s.pivotMode === 'rear' ? 4 : 0) |
    (s.pivotMode === 'front' ? 8 : 0) |
    (s.barspinActive ? 16 : 0);
  const raw = [
    POSE_VERSION,
    t,
    s.x,
    s.y,
    s.z,
    s.yaw,
    s.pitch,
    s.roll,
    s.pitchVel,
    s.vy,
    s.speed,
    s.steerAngle,
    s.leanAngle,
    s.frontCompression,
    s.rearCompression,
    s.crouchAmount,
    s.weightShift,
    s.pedalCadence,
    s.crankAngle,
    s.brakeInput,
    s.barspinAngle,
    s.whipAngle,
    s.tabletopAmount,
    s.spinAngle,
    s.noHandAmount,
    s.crashed ? s.crashTimer : 0,
    flags,
    ((Math.floor(epoch) % 1000) + 1000) % 1000,
  ];
  return sanitize(raw) ?? raw.map(() => 0);
}

/**
 * Validate a pose from the network. Returns a clean copy (length POSE_LEN, all finite, in range),
 * or null when it cannot be trusted: not an array, wrong version or length, or a non-finite /
 * absurd clock or position. Secondary fields that are bad are clamped or zeroed instead.
 */
export function unpackPose(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length < POSE_LEN || raw.length > 64) return null;
  return sanitize(raw as unknown[]);
}

function sanitize(raw: readonly unknown[]): number[] | null {
  const out = new Array<number>(POSE_LEN);
  for (let i = 0; i < POSE_LEN; i++) {
    const v = raw[i];
    const [kind, lo, hi, step] = FIELDS[i];
    const ok = typeof v === 'number' && Number.isFinite(v);
    if (!ok) {
      if (CRITICAL.includes(i)) return null;
      out[i] = 0;
      continue;
    }
    let n = v as number;
    if (i === P.ver) {
      if (n !== POSE_VERSION) return null;
    } else if (i === P.t || i === P.x || i === P.y || i === P.z) {
      if (n < lo || n > hi) return null;
    } else if (kind === K.Ang) {
      // Anything beyond a few turns is not a real angle.
      n = Math.abs(n) > 1e4 ? 0 : wrapPi(n);
    } else {
      n = clamp(n, lo, hi);
    }
    if (kind === K.Step) n = Math.round(n);
    out[i] = roundTo(n, step);
  }
  out[P.flags] = out[P.flags] & 31;
  return out;
}

// =====================================================================================
// Identity
// =====================================================================================

const HEX = /^#[0-9a-fA-F]{6}$/;
const PATTERNS: LiveryPattern[] = ['solid', 'stripes', 'splatter', 'camo', 'racing'];

/** Make someone else's identity safe to build a model from. */
export function sanitizeIdentity(raw: unknown): RiderIdentity {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof RiderIdentity, unknown>>;
  const bikeId = typeof r.bikeId === 'string' && BIKES.some((b) => b.id === r.bikeId) ? r.bikeId : BIKES[0].id;
  const bike = getBikeById(bikeId);
  const u = (r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : {}) as Partial<Record<keyof BikeUpgrades, unknown>>;
  const lvl = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), 1, 3) : 1);
  const upgrades: BikeUpgrades = { fork: lvl(u.fork), shock: lvl(u.shock), tires: lvl(u.tires), brakes: lvl(u.brakes) };
  const l = (r.livery && typeof r.livery === 'object' ? r.livery : {}) as Partial<Record<keyof LiveryConfig, unknown>>;
  const d = bike.defaultLivery;
  const col = (v: unknown, def: string): string => (typeof v === 'string' && HEX.test(v) ? v : def);
  const livery: LiveryConfig = {
    primaryColor: col(l.primaryColor, d.primaryColor),
    accentColor: col(l.accentColor, d.accentColor),
    forkColor: col(l.forkColor, d.forkColor),
    rimColor: col(l.rimColor, d.rimColor),
    pattern: PATTERNS.includes(l.pattern as LiveryPattern) ? (l.pattern as LiveryPattern) : d.pattern,
  };
  const name =
    typeof r.name === 'string'
      ? r.name
          .replace(/[\u0000-\u001f\u007f<>]/g, '')
          .trim()
          .slice(0, 16)
      : '';
  return { name: name || 'Rider', bikeId, upgrades, livery };
}

function identityKey(id: RiderIdentity): string {
  return JSON.stringify([id.name, id.bikeId, id.upgrades, id.livery]);
}

// =====================================================================================
// Playback tuning
// =====================================================================================

const BUFFER_MAX = 32;
/** Render delay bounds (seconds behind the newest sample, on the sender's clock). */
const DELAY_MIN = 0.1;
const DELAY_MAX = 0.4;
/** How far past the newest sample we keep moving the rider before holding still. */
const EXTRAPOLATE_MAX = 0.25;
/** Hide a rider who has sent nothing for this long (tab asleep, results, dropped). */
const STALE_AFTER = 4;
/** A jump faster than this between two samples is a teleport (rewind / respawn), not motion. */
const TELEPORT_SPEED = 45;
const TELEPORT_MIN_DIST = 6;
/** Fade a rider out inside this distance of the camera (metres): invisible at NEAR, solid at FAR. */
const FADE_NEAR = 1.0;
const FADE_FAR = 2.8;
/** Shadows only close by; full secondary animation only within ANIM_DIST. */
const SHADOW_DIST = 28;
const SHADOW_CASTERS = 3;
const ANIM_DIST = 70;
/**
 * Beyond this a rider is drawn as one baked snapshot (one mesh per material: 4, no shadows) instead of
 * the 40-odd-mesh animated model: ~80-90 draw calls per rider (colour + shadow passes) drop to 4.
 * Hysteresis avoids flicker.
 */
const FAR_LOD_IN = 48;
const FAR_LOD_OUT = 42;
const TAG_HEIGHT = 2.15;
/** A rider's bike / name tag is rebuilt at most this often (seconds); later changes wait their turn. */
const REBUILD_MIN_INTERVAL = 2;

// =====================================================================================
// One remote rider
// =====================================================================================

const _v = new THREE.Vector3();

class RemoteRider {
  public readonly id: PeerId;
  public identity: RiderIdentity;
  public key: string;
  public model: BikeModel;
  public tag: THREE.Sprite;
  public state: BikePhysicsState;
  public echo = false;

  public buf: number[][] = [];
  /** Local time minus sender time, tracked as a low envelope (the fastest-arriving samples). */
  private offset = NaN;
  private jitter = 0.02;
  public delay = DELAY_MIN + 0.02;
  public lastRecv = -1e9;
  public renderT = -1e9;
  public visible = false;
  public received = 0;
  public rejected = 0;

  private far: THREE.Group | null = null;
  private farGeos: THREE.BufferGeometry[] = [];
  public lodFar = false;
  private mats: THREE.Material[] = [];
  private meshes: { mesh: THREE.Mesh; cast: boolean }[] = [];
  private faded = false;
  private castOn = true;
  public fade = 1;
  private cur = new Array<number>(POSE_LEN).fill(0);
  private tagTex: THREE.CanvasTexture;
  /** Bell icon over the name tag (shown for a moment when this rider rings). */
  public bell: THREE.Sprite;
  public bellUntil = -1e9;

  constructor(id: PeerId, identity: RiderIdentity, template: BikePhysicsState) {
    this.id = id;
    this.identity = identity;
    this.key = identityKey(identity);
    this.state = { ...template };
    this.model = this.buildModel(identity);
    const { sprite, tex } = makeTag(identity);
    this.tag = sprite;
    this.tagTex = tex;
    this.bell = new THREE.Sprite(bellMaterial().clone()); // own opacity / swing, shared texture
    this.bell.renderOrder = 21;
    this.bell.center.set(0.5, 0);
    this.bell.visible = false;
    this.model.root.visible = false;
    this.tag.visible = false;
  }

  private buildModel(id: RiderIdentity): BikeModel {
    const spec = getEffectiveBikeSpec(getBikeById(id.bikeId), id.upgrades);
    // Other riders get the standard-detail model: same silhouette and colours, fine parts left out.
    const m = new BikeModel(spec, id.upgrades, id.livery, 'standard');
    this.model = m;
    this.collect();
    return m;
  }

  private collect(): void {
    const mats = new Set<THREE.Material>();
    this.meshes = [];
    this.model.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      this.meshes.push({ mesh, cast: mesh.castShadow });
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of list) if (mat.colorWrite !== false) mats.add(mat);
    });
    this.mats = [...mats];
    this.faded = false;
    this.castOn = true;
    this.bakeFar();
  }

  /** Snapshot the model (in its current, neutral pose) into one mesh per material. */
  private bakeFar(): void {
    const parent = this.far?.parent ?? null;
    this.disposeFar();
    const root = this.model.root;
    // Pose it as a rider pedalling along on the flat, at the origin.
    const n: BikePhysicsState = {
      ...this.state,
      x: 0,
      y: 0,
      z: 0,
      yaw: 0,
      pitch: 0,
      roll: 0,
      grounded: true,
      crashed: false,
      crashTimer: 0,
      pivotMode: 'center',
      barspinActive: false,
      barspinAngle: 0,
      whipAngle: 0,
      tabletopAmount: 0,
      spinAngle: 0,
      noHandAmount: 0,
      steerAngle: 0,
      leanAngle: 0,
      airTime: 0,
    };
    this.model.applyPhysicsState(n);
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.visible) return;
      const mat = mesh.material;
      if (mat.colorWrite === false) return;
      let g = mesh.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
      if (g.index) g = g.toNonIndexed();
      for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'color' && name !== 'uv') g.deleteAttribute(name);
      const list = byMat.get(mat) ?? [];
      list.push(g);
      byMat.set(mat, list);
    });
    const group = new THREE.Group();
    group.rotation.order = 'YXZ';
    for (const [mat, list] of byMat) {
      // Only merge geometries that share an attribute layout (mergeGeometries requires it).
      const sig = (g: THREE.BufferGeometry): string => Object.keys(g.attributes).sort().join(',');
      const groups = new Map<string, THREE.BufferGeometry[]>();
      for (const g of list) groups.set(sig(g), [...(groups.get(sig(g)) ?? []), g]);
      for (const gs of groups.values()) {
        const merged = mergeGeometries(gs, false);
        for (const g of gs) g.dispose();
        if (!merged) continue;
        this.farGeos.push(merged);
        const m = new THREE.Mesh(merged, mat);
        m.castShadow = false;
        m.receiveShadow = false;
        m.matrixAutoUpdate = false;
        group.add(m);
      }
    }
    group.visible = false;
    this.far = group;
    if (parent) parent.add(group);
  }

  private disposeFar(): void {
    if (this.far) this.far.removeFromParent();
    for (const g of this.farGeos) g.dispose();
    this.farGeos = [];
    this.far = null;
  }

  /** The baked far-distance stand-in (added to the scene by the owner). */
  public get farObject(): THREE.Object3D | null {
    return this.far;
  }

  private pendingIdentity: RiderIdentity | null = null;
  private identityAt = -1e9;

  /**
   * New name / bike / paint for this rider. Rebuilding the model is costly, so changes are applied
   * at most every REBUILD_MIN_INTERVAL seconds (`now` on the owner's clock); the latest one wins.
   */
  public setIdentity(id: RiderIdentity, now?: number): void {
    const key = identityKey(id);
    if (key === this.key) {
      this.pendingIdentity = null;
      return;
    }
    if (now !== undefined && now - this.identityAt < REBUILD_MIN_INTERVAL) {
      this.pendingIdentity = id;
      return;
    }
    if (now !== undefined) this.identityAt = now;
    this.pendingIdentity = null;
    const nameChanged = id.name !== this.identity.name || id.livery.accentColor !== this.identity.livery.accentColor;
    const bikeChanged = JSON.stringify([id.bikeId, id.upgrades, id.livery]) !== JSON.stringify([this.identity.bikeId, this.identity.upgrades, this.identity.livery]);
    this.identity = id;
    this.key = key;
    if (bikeChanged) {
      const spec = getEffectiveBikeSpec(getBikeById(id.bikeId), id.upgrades);
      this.model.rebuild(spec, id.upgrades, id.livery);
      this.collect();
    }
    if (nameChanged) drawTag(this.tagTex, id);
  }

  public resetBuffer(): void {
    this.buf = [];
    this.offset = NaN;
    this.jitter = 0.02;
    this.renderT = -1e9;
  }

  /** Add a validated sample that arrived at local time `now`. */
  public push(p: number[], now: number): void {
    this.received++;
    const t = p[P.t];
    const newest = this.buf.length ? this.buf[this.buf.length - 1] : null;
    // The sender's clock went backwards a long way (new race) or leapt forward: start over.
    if (newest && (t < newest[P.t] - 2 || t > newest[P.t] + 30)) this.resetBuffer();

    const o = now - t;
    if (Number.isNaN(this.offset) || o < this.offset) {
      this.offset = o;
    } else {
      // Drift up slowly so a one-off fast packet doesn't pin the envelope forever.
      this.offset += (o - this.offset) * 0.01;
    }
    this.jitter += (Math.min(0.5, o - this.offset) - this.jitter) * 0.08;
    this.lastRecv = now;

    const n = this.buf.length;
    if (n === 0 || t > this.buf[n - 1][P.t]) {
      this.buf.push(p);
    } else {
      // Late or duplicate: slot it in if it is still ahead of the playhead, else drop it.
      if (t <= this.renderT) return;
      let i = n - 1;
      while (i >= 0 && this.buf[i][P.t] > t) i--;
      if (i >= 0 && this.buf[i][P.t] === t) return;
      this.buf.splice(i + 1, 0, p);
    }
    if (this.buf.length > BUFFER_MAX) this.buf.splice(0, this.buf.length - BUFFER_MAX);
  }

  /** Interpolated pose at the playhead; false when there is nothing to show. */
  private sample(now: number, dt: number): boolean {
    const b = this.buf;
    if (b.length === 0) return false;
    const target = clamp(DELAY_MIN + this.jitter * 2, DELAY_MIN, DELAY_MAX);
    // Ease the delay so the playhead never visibly jumps.
    this.delay += clamp(target - this.delay, -dt * 0.1, dt * 0.1);
    let rt = now - this.offset - this.delay;
    // Never play backwards (the offset envelope can move the playhead back a touch).
    if (rt < this.renderT && this.renderT - rt < 0.5) rt = this.renderT;
    this.renderT = rt;

    while (b.length > 2 && b[1][P.t] <= rt) b.shift();

    const cur = this.cur;
    const first = b[0];
    if (rt <= first[P.t] || b.length === 1) {
      // Nothing to blend between yet: hold the oldest sample.
      for (let i = 0; i < POSE_LEN; i++) cur[i] = first[i];
      return true;
    }
    const last = b[b.length - 1];
    if (rt >= last[P.t]) {
      for (let i = 0; i < POSE_LEN; i++) cur[i] = last[i];
      this.extrapolate(b[b.length - 2], last, rt);
      return true;
    }
    let k = 0;
    while (k + 1 < b.length && b[k + 1][P.t] <= rt) k++;
    const a = b[k];
    const c = b[k + 1];
    if (isTeleport(a, c)) {
      // Rewind / respawn: hold the old spot until the new sample is due, then snap.
      for (let i = 0; i < POSE_LEN; i++) cur[i] = a[i];
      return true;
    }
    const span = Math.max(1e-4, c[P.t] - a[P.t]);
    const f = clamp((rt - a[P.t]) / span, 0, 1);
    for (let i = 0; i < POSE_LEN; i++) {
      const kind = FIELDS[i][0];
      if (kind === K.Lin) cur[i] = a[i] + (c[i] - a[i]) * f;
      else if (kind === K.Ang) cur[i] = a[i] + wrapPi(c[i] - a[i]) * f;
      else cur[i] = f < 0.5 ? a[i] : c[i];
    }
    // Crash timer only runs while crashed in both samples.
    if (!((a[P.flags] & 2) && (c[P.flags] & 2))) cur[P.crashTimer] = (cur[P.flags] & 2) ? c[P.crashTimer] : 0;
    return true;
  }

  private extrapolate(prev: number[], last: number[], rt: number): void {
    const ahead = Math.min(rt - last[P.t], EXTRAPOLATE_MAX);
    if (ahead <= 0 || isTeleport(prev, last)) return;
    const span = last[P.t] - prev[P.t];
    if (span < 1e-3 || span > 0.6) return;
    const cur = this.cur;
    for (const i of [P.x, P.y, P.z]) cur[i] = last[i] + ((last[i] - prev[i]) / span) * ahead;
    if (last[P.flags] & 2) cur[P.crashTimer] = last[P.crashTimer] + ahead;
  }

  /** Pose the model for this frame. */
  public update(now: number, dt: number, cam: THREE.Vector3, viewH: number, hideBeyond: number, shadowOk = true): void {
    if (this.pendingIdentity && now - this.identityAt >= REBUILD_MIN_INTERVAL) this.setIdentity(this.pendingIdentity, now);
    const stale = now - this.lastRecv > STALE_AFTER;
    if (stale || !this.sample(now, dt)) {
      this.hide();
      return;
    }
    const c = this.cur;
    const s = this.state;
    const flags = c[P.flags];
    s.x = c[P.x];
    s.y = c[P.y];
    s.z = c[P.z];
    s.yaw = c[P.yaw];
    s.pitch = c[P.pitch];
    s.roll = c[P.roll];
    s.pitchVel = c[P.pitchVel];
    s.vy = c[P.vy];
    s.vx = Math.sin(s.yaw) * c[P.speed];
    s.vz = Math.cos(s.yaw) * c[P.speed];
    s.speed = c[P.speed];
    s.steerAngle = c[P.steer];
    s.leanAngle = c[P.lean];
    s.frontCompression = c[P.fc];
    s.rearCompression = c[P.rc];
    s.crouchAmount = c[P.crouch];
    s.weightShift = c[P.shift];
    s.pedalCadence = c[P.cadence];
    s.crankAngle = c[P.crank];
    s.brakeInput = c[P.brake];
    s.barspinAngle = c[P.barspin];
    s.whipAngle = c[P.whip];
    s.tabletopAmount = c[P.tabletop];
    s.spinAngle = c[P.spin];
    s.noHandAmount = c[P.noHand];
    s.grounded = (flags & 1) !== 0;
    s.crashed = (flags & 2) !== 0;
    s.crashTimer = s.crashed ? c[P.crashTimer] : 0;
    s.pivotMode = flags & 4 ? 'rear' : flags & 8 ? 'front' : 'center';
    s.manualActive = (flags & 4) !== 0;
    s.stoppieActive = (flags & 8) !== 0;
    s.barspinActive = (flags & 16) !== 0;
    s.airTime = s.grounded ? 0 : Math.min(5, s.airTime + dt);
    s.suspensionVel = 0;
    // Wheels turn from speed (a wrapped wheel angle would alias at 15 Hz).
    s.wheelSpin = (s.wheelSpin + (s.speed / 0.37) * dt) % (TAU * 1000);

    _v.set(s.x, s.y + 1.0, s.z);
    const dist = _v.distanceTo(cam);
    if (dist > hideBeyond) {
      this.hide();
      return;
    }
    if (this.lodFar ? dist < FAR_LOD_OUT : dist > FAR_LOD_IN) this.lodFar = !this.lodFar;
    const root = this.model.root;
    const far = this.far;
    if (this.lodFar && far) {
      root.visible = false;
      far.visible = true;
      this.visible = true;
      if (this.fade !== 1) this.applyFade(1);
      far.position.set(s.x, s.y, s.z);
      far.rotation.set(-s.pitch, s.yaw + (s.crashed ? 0 : s.spinAngle) + (s.grounded ? 0 : s.whipAngle), s.crashed ? 1.3 : s.roll + s.tabletopAmount * 0.95);
      far.updateMatrixWorld(true);
    } else {
      if (far) far.visible = false;
      const fade = clamp((dist - FADE_NEAR) / (FADE_FAR - FADE_NEAR), 0, 1);
      this.applyFade(fade);
      root.visible = fade > 0.02;
      this.visible = root.visible;
    }
    if (root.visible) {
      this.model.applyPhysicsState(s);
      if (dist < ANIM_DIST) this.model.update(dt);
      const cast = shadowOk && dist < SHADOW_DIST && this.fade >= 1;
      if (cast !== this.castOn) {
        this.castOn = cast;
        for (const m of this.meshes) m.mesh.castShadow = cast && m.cast;
      }
    }
    // Name tag: roughly constant on-screen size at range, a sensible minimum up close.
    const tag = this.tag;
    tag.visible = this.visible && this.fade > 0.5;
    if (tag.visible) {
      tag.position.set(s.x, s.y + TAG_HEIGHT, s.z);
      // ~4.5% of the screen height at range (text ~15 px on a 630 px view); never below 0.34 m.
      const h = clamp(dist * viewH * 0.045, 0.34, 30);
      tag.scale.set(h * 4, h, 1);
      (tag.material as THREE.SpriteMaterial).opacity = Math.min(1, this.fade) * clamp(1.4 - dist / hideBeyond, 0.35, 1);
    }
    // Bell: pops up over the tag, with a little bounce and swing, then fades.
    const left = this.bellUntil - now;
    const bell = this.bell;
    bell.visible = tag.visible && left > 0;
    if (bell.visible) {
      const age = BELL_SHOW - left;
      const h = clamp(dist * viewH * 0.06, 0.4, 36) * (age < 0.15 ? 0.6 + (age / 0.15) * 0.55 : age < 0.3 ? 1.15 - ((age - 0.15) / 0.15) * 0.15 : 1);
      bell.scale.set(h, h, 1);
      bell.position.set(s.x, s.y + TAG_HEIGHT + clamp(dist * viewH * 0.045, 0.34, 30) * 1.05, s.z);
      (bell.material as THREE.SpriteMaterial).rotation = Math.sin(age * 22) * 0.35 * Math.max(0, 1 - age / 0.9);
      (bell.material as THREE.SpriteMaterial).opacity = clamp(left / 0.35, 0, 1);
    }
  }

  /** Pose for a camera to follow: valid while this rider is being received. */
  public followPose(now: number): { x: number; y: number; z: number; yaw: number; speed: number; crashed: boolean } | null {
    if (this.buf.length === 0 || now - this.lastRecv > STALE_AFTER) return null;
    const s = this.state;
    return { x: s.x, y: s.y, z: s.z, yaw: s.yaw, speed: s.speed, crashed: s.crashed };
  }

  private applyFade(f: number): void {
    if (Math.abs(f - this.fade) < 0.005 && (f < 1) === this.faded) return;
    this.fade = f;
    const want = f < 1;
    for (const m of this.mats) {
      if (want !== this.faded) {
        m.transparent = want;
        m.needsUpdate = true;
      }
      m.opacity = f;
    }
    this.faded = want;
  }

  public hide(): void {
    this.model.root.visible = false;
    if (this.far) this.far.visible = false;
    this.tag.visible = false;
    this.bell.visible = false;
    this.visible = false;
  }

  public triangles(): number {
    return this.model.getTriangleCount();
  }

  public dispose(): void {
    this.disposeFar();
    this.model.root.removeFromParent();
    this.tag.removeFromParent();
    this.bell.removeFromParent();
    (this.bell.material as THREE.SpriteMaterial).dispose();
    this.model.dispose();
    this.tagTex.dispose();
    (this.tag.material as THREE.SpriteMaterial).dispose();
  }
}

function isTeleport(a: number[], b: number[]): boolean {
  if (a[P.epoch] !== b[P.epoch]) return true;
  const d = Math.hypot(b[P.x] - a[P.x], b[P.y] - a[P.y], b[P.z] - a[P.z]);
  if (d < TELEPORT_MIN_DIST) return false;
  return d > TELEPORT_SPEED * Math.max(0.05, b[P.t] - a[P.t]);
}

// ---- bell icon ------------------------------------------------------------------------------

/** Seconds the bell icon stays up. */
const BELL_SHOW = 1.6;
let bellMat: THREE.SpriteMaterial | null = null;

/** One shared material: a brass bell in a dark disc, drawn once. */
function bellMaterial(): THREE.SpriteMaterial {
  if (bellMat) return bellMat;
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = 'rgba(12, 16, 22, 0.78)';
    g.beginPath();
    g.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2b632';
    g.strokeStyle = '#a86a08';
    g.lineWidth = 4;
    // Dome and skirt of the bell.
    g.beginPath();
    g.moveTo(S * 0.26, S * 0.7);
    g.quadraticCurveTo(S * 0.3, S * 0.6, S * 0.32, S * 0.46);
    g.quadraticCurveTo(S * 0.36, S * 0.24, S * 0.5, S * 0.23);
    g.quadraticCurveTo(S * 0.64, S * 0.24, S * 0.68, S * 0.46);
    g.quadraticCurveTo(S * 0.7, S * 0.6, S * 0.74, S * 0.7);
    g.closePath();
    g.fill();
    g.stroke();
    // Clapper and knob.
    g.beginPath();
    g.arc(S * 0.5, S * 0.76, S * 0.065, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(S * 0.5, S * 0.19, S * 0.045, 0, Math.PI * 2);
    g.fill();
    // Ring lines.
    g.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    g.lineWidth = 5;
    g.lineCap = 'round';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.arc(S * 0.5, S * 0.47, S * 0.33, side < 0 ? Math.PI * 0.92 : -Math.PI * 0.08, side < 0 ? Math.PI * 1.08 : Math.PI * 0.08);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  bellMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false });
  return bellMat;
}

// ---- name tags ------------------------------------------------------------------------------

const TAG_W = 256;
const TAG_H = 64;

function makeTag(id: RiderIdentity): { sprite: THREE.Sprite; tex: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = TAG_W;
  canvas.height = TAG_H;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 2;
  drawTag(tex, id);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false });
  const sprite = new THREE.Sprite(mat);
  sprite.renderOrder = 20;
  sprite.center.set(0.5, 0);
  return { sprite, tex };
}

function drawTag(tex: THREE.CanvasTexture, id: RiderIdentity): void {
  const canvas = tex.image as HTMLCanvasElement;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, TAG_W, TAG_H);
  g.font = '700 34px system-ui, -apple-system, "Segoe UI", sans-serif';
  const text = id.name;
  const tw = Math.min(TAG_W - 40, g.measureText(text).width);
  const w = tw + 34;
  const x0 = (TAG_W - w) / 2;
  const y0 = 8;
  const h = 46;
  const box = (x: number, y: number, bw: number, bh: number, r: number): void => {
    g.beginPath();
    if (typeof g.roundRect === 'function') g.roundRect(x, y, bw, bh, r);
    else g.rect(x, y, bw, bh);
    g.fill();
  };
  g.fillStyle = 'rgba(12, 16, 22, 0.72)';
  box(x0, y0, w, h, 12);
  g.fillStyle = id.livery.accentColor;
  box(x0 + 8, y0 + 10, 6, h - 20, 3);
  g.fillStyle = '#f8fafc';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillText(text, x0 + 22, y0 + h / 2 + 1, TAG_W - 40);
  tex.needsUpdate = true;
}

// =====================================================================================
// The set of remote riders
// =====================================================================================

export interface RemoteRiderInfo {
  id: PeerId;
  name: string;
  x: number;
  y: number;
  z: number;
  visible: boolean;
  /** 1 = solid, 0 = faded out (too close to the camera). */
  fade: number;
  buffered: number;
  delay: number;
  received: number;
  rejected: number;
}

interface EchoPacket {
  at: number;
  peer: PeerId;
  json: string;
}

export class RemoteRiders {
  /** Seconds, advanced by `update`. Arrival times are measured on this clock. */
  public now = 0;
  /** Poses outside these bounds (plus a margin) are rejected. */
  public bounds: { minX: number; maxX: number; minZ: number; maxZ: number } | null = null;

  private riders = new Map<PeerId, RemoteRider>();
  private scene: THREE.Scene;
  private template: BikePhysicsState;
  private rejectedUnknown = 0;

  // debug echo
  private echoCount = 0;
  private echoQueue: EchoPacket[] = [];
  private echoAccum = 0;
  private echoGround: ((x: number, z: number) => number) | null = null;
  public echoBytes = 0;
  /** Test knob: multiplies the echo riders' delays (1 = 0.35 s per rider). */
  public echoDelayScale = 1;

  constructor(scene: THREE.Scene, template: BikePhysicsState) {
    this.scene = scene;
    this.template = { ...template };
  }

  public get count(): number {
    return this.riders.size;
  }

  /**
   * A pose arrived from `peer`. `identity` is looked up from the room roster by the caller; a pose
   * from somebody not in the roster (identity null) is ignored. Returns false if it was rejected.
   */
  public receive(peer: PeerId, raw: unknown, identity: RiderIdentity | null): boolean {
    let r = this.riders.get(peer);
    if (!r) {
      if (!identity || this.riders.size >= MAX_RIDERS * 2) {
        this.rejectedUnknown++;
        return false;
      }
    }
    const p = unpackPose(raw);
    if (!p || !this.inBounds(p)) {
      if (r) r.rejected++;
      else this.rejectedUnknown++;
      return false;
    }
    if (!r) {
      r = new RemoteRider(peer, sanitizeIdentity(identity), this.template);
      this.scene.add(r.model.root);
      this.scene.add(r.tag);
      this.scene.add(r.bell);
      if (r.farObject) this.scene.add(r.farObject);
      this.riders.set(peer, r);
    }
    r.push(p, this.now);
    return true;
  }

  private inBounds(p: number[]): boolean {
    const b = this.bounds;
    if (!b) return true;
    const m = 400;
    return p[P.x] >= b.minX - m && p[P.x] <= b.maxX + m && p[P.z] >= b.minZ - m && p[P.z] <= b.maxZ + m && Math.abs(p[P.y]) < 5000;
  }

  /** Keep riders in step with the roster: drop people who left or retired, rebuild changed bikes. */
  public syncPlayers(players: readonly RoomPlayer[]): void {
    if (this.riders.size === 0) return;
    for (const [id, r] of this.riders) {
      if (r.echo) continue;
      const p = players.find((q) => q.id === id);
      if (!p || p.self || p.left || p.retired) {
        this.remove(id);
        continue;
      }
      r.setIdentity(sanitizeIdentity(p.identity), this.now);
    }
  }

  public remove(id: PeerId): void {
    const r = this.riders.get(id);
    if (!r) return;
    r.dispose();
    this.riders.delete(id);
  }

  /** Remove every real remote rider (echo riders stay). */
  public clearNet(): void {
    for (const [id, r] of this.riders) if (!r.echo) this.remove(id);
  }

  /** A new race: everyone's clock restarts, so old samples are meaningless. */
  public resetBuffers(): void {
    for (const r of this.riders.values()) {
      r.resetBuffer();
      r.hide();
    }
  }

  public hideAll(): void {
    for (const r of this.riders.values()) r.hide();
  }

  public update(dt: number, camera: THREE.PerspectiveCamera, hideBeyond: number): void {
    this.now += dt;
    const cam = camera.position;
    // World height of the view per metre of distance.
    const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    if (this.echoQueue.length) this.deliverEcho();
    // Only the nearest few riders cast shadows (each caster is ~40 extra draw calls on the grid).
    const near: { r: RemoteRider; d: number }[] = [];
    for (const r of this.riders.values()) near.push({ r, d: Math.hypot(r.state.x - cam.x, r.state.z - cam.z) });
    near.sort((a, b) => a.d - b.d);
    near.forEach(({ r }, i) => r.update(this.now, dt, cam, viewH, hideBeyond, i < SHADOW_CASTERS));
  }

  /** Show the bell icon over `id`'s name tag. False if that rider isn't being drawn. */
  public ringBell(id: PeerId): boolean {
    const r = this.riders.get(id);
    if (!r) return false;
    r.bellUntil = this.now + BELL_SHOW;
    return true;
  }

  /** Where `id` is drawn right now (interpolated), or null if we have nothing recent for them. */
  public poseOf(id: PeerId): { x: number; y: number; z: number; yaw: number; speed: number; crashed: boolean } | null {
    return this.riders.get(id)?.followPose(this.now) ?? null;
  }

  public list(): RemoteRiderInfo[] {
    return [...this.riders.values()].map((r) => ({
      id: r.id,
      name: r.identity.name,
      x: +r.state.x.toFixed(2),
      y: +r.state.y.toFixed(2),
      z: +r.state.z.toFixed(2),
      visible: r.visible,
      fade: +r.fade.toFixed(2),
      buffered: r.buf.length,
      delay: +r.delay.toFixed(3),
      received: r.received,
      rejected: r.rejected,
    }));
  }

  public stats(): { riders: number; trianglesEach: number[]; rejectedUnknown: number } {
    return {
      riders: this.riders.size,
      trianglesEach: [...this.riders.values()].map((r) => r.triangles()),
      rejectedUnknown: this.rejectedUnknown,
    };
  }

  // ---- debug echo: fake riders that replay the local rider's own poses ------------------------

  /** Spawn `n` echo riders (0 removes them). They run through the full pack → JSON → unpack path. */
  public setEcho(n: number, base: RiderIdentity, groundAt: ((x: number, z: number) => number) | null): void {
    n = clamp(Math.floor(Number.isFinite(n) ? n : 0), 0, MAX_RIDERS - 1);
    for (const [id, r] of this.riders) if (r.echo) this.remove(id);
    this.echoQueue = [];
    this.echoCount = n;
    this.echoGround = groundAt;
    const hues = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#6366f1', '#ec4899', '#a3e635'];
    for (let i = 1; i <= n; i++) {
      const bike = BIKES[i % BIKES.length];
      const id = sanitizeIdentity({
        name: `Echo ${i}`,
        bikeId: bike.id,
        upgrades: base.upgrades,
        livery: { ...bike.defaultLivery, primaryColor: hues[(i - 1) % hues.length] },
      });
      const r = new RemoteRider(`echo-${i}`, id, this.template);
      r.echo = true;
      this.scene.add(r.model.root);
      this.scene.add(r.tag);
      this.scene.add(r.bell);
      if (r.farObject) this.scene.add(r.farObject);
      this.riders.set(r.id, r);
    }
  }

  /** Feed the local rider's pose to the echo riders (throttled to POSE_HZ, with a little jitter). */
  public echoInput(pose: number[], dt: number): void {
    if (this.echoCount === 0) return;
    this.echoAccum += dt;
    if (this.echoAccum < 1 / POSE_HZ) return;
    this.echoAccum = 0;
    const yaw = pose[P.yaw];
    const rx = -Math.cos(yaw);
    const rz = Math.sin(yaw);
    for (let i = 1; i <= this.echoCount; i++) {
      const side = (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2) * 1.5;
      const p = pose.slice();
      p[P.x] = pose[P.x] + rx * side;
      p[P.z] = pose[P.z] + rz * side;
      if (this.echoGround) p[P.y] = pose[P.y] + this.echoGround(p[P.x], p[P.z]) - this.echoGround(pose[P.x], pose[P.z]);
      const json = JSON.stringify(sanitize(p) ?? p);
      this.echoBytes = json.length;
      // Rider i trails by 0.35 s × i, and each packet gets up to 40 ms of random network jitter.
      this.echoQueue.push({ at: this.now + 0.35 * i * this.echoDelayScale + Math.random() * 0.04, peer: `echo-${i}`, json });
    }
  }

  private deliverEcho(): void {
    const due = this.echoQueue.filter((q) => q.at <= this.now);
    if (!due.length) return;
    this.echoQueue = this.echoQueue.filter((q) => q.at > this.now);
    due.sort((a, b) => a.at - b.at);
    for (const q of due) {
      const r = this.riders.get(q.peer);
      if (!r) continue;
      const p = unpackPose(JSON.parse(q.json));
      if (p && this.inBounds(p)) r.push(p, this.now);
      else r.rejected++;
    }
  }

  public dispose(): void {
    for (const id of [...this.riders.keys()]) this.remove(id);
  }
}

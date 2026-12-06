import { BikePhysicsState, BikeSpec, InputState } from '../types';
import type { TrailFeature } from '../world/Trail';
import type { Envelope, TrailDetail } from '../world/TrailDetail';
import { SURFACE_PROPS, WorldData } from '../world/ZoneStructures';
import { AIR_WIND_ALONG, AIR_WIND_K, GROUND_WIND_K } from '../world/Conditions';
import { Difficulty, RIDE_TUNING, RideTuning } from './Difficulty';
import * as Style from '../bike/whipStyle';

export interface PhysicsCallbacks {
  onHop: (charge: number) => void;
  onLanding: (
    quality: 'stomped' | 'clean' | 'sketchy',
    impactSpeed: number,
    airHeight: number,
    airTime: number,
    isDrop: boolean,
    /** 0..1: how close to a crash the landing was on the harder rider levels (0 on Easy, and for a landing that cost nothing). */
    heavy?: number
  ) => void;
  onPumpBoost: (speedGain: number) => void;
  onTrick: (name: string, points: number, color: string) => void;
  onManualComplete: (timeSec: number, dist: number) => void;
  onStoppieComplete: (timeSec: number) => void;
  onCrash: (reason: string) => void;
  onBump?: (severity: number) => void;
  /** A wheel met a rock or root edge: how tall it was (m) and the speed it cost the bike (m/s). */
  onEdge?: (e: { wheel: 'front' | 'rear'; kind: 'rock' | 'root'; height: number; loss: number }) => void;
}

export const GRAVITY = 9.81;
/** Height of the combined bike + rider centre of mass above the contact line. */
export const comHeight = (spec: BikeSpec): number => spec.wheelRadius + 0.45;

// ---- speed model -------------------------------------------------------------------------------
// Speed is made by the hill: gravity along the slope, less rolling resistance (by surface) and air
// drag. Pedalling is strong from a standstill and fades to nothing as the rider spins out.

/** Rolling-resistance coefficient for a surface's drag number: dirt 0.035, wood 0.026, rock 0.044, grass 0.076, mud 0.12. */
export const rollCoef = (drag: number): number => 0.008 + 2.25 * drag;
/** `spec.maxSpeed` is the speed the bike coasts up to on a smooth dirt straight at this grade. */
export const REF_GRADE = 0.15;
const REF_ANGLE = Math.atan(REF_GRADE);
const REF_PULL = GRAVITY * (Math.sin(REF_ANGLE) - rollCoef(0.012) * Math.cos(REF_ANGLE));
/** Air drag (1/m): deceleration = k * v^2. Follows from the bike's coasting speed on the reference grade. */
export const airDragOf = (spec: BikeSpec): number => REF_PULL / (spec.maxSpeed * spec.maxSpeed);
/** Speed (m/s) at which pedalling has faded to nothing. */
export const spinOutOf = (spec: BikeSpec): number => spec.spinOut ?? 8.6;
/** Tyre friction coefficient on hardpack dirt (the surface's own grip multiplies it). */
export const tyreMu = (spec: BikeSpec): number => 0.71 * Math.pow(Math.max(0.3, spec.grip), 0.6);
/** Share of full pedal drive left at speed v: full force to PEDAL_KNEE, constant power above it, nothing at spin-out. */
export function pedalShare(spec: BikeSpec, v: number): number {
  const vs = spinOutOf(spec);
  if (v >= vs) return 0;
  const t = clamp((v - 0.7 * vs) / (0.3 * vs), 0, 1);
  return Math.min(1, PEDAL_KNEE / Math.max(PEDAL_KNEE, v)) * (1 - t * t * (3 - 2 * t));
}
/** Speed (m/s) a bike settles at coasting down a straight of this grade (rise per metre, negative = downhill). 0 if it will not roll. */
export function coastSpeed(spec: BikeSpec, grade: number, surfaceDrag = 0.012): number {
  const a = Math.atan(-grade);
  const pull = GRAVITY * (Math.sin(a) - rollCoef(surfaceDrag) * Math.cos(a));
  return pull > 0 ? Math.sqrt(pull / airDragOf(spec)) : 0;
}
const PEDAL_KNEE = 2.2;

// ---- brakes ------------------------------------------------------------------------------------
// The tyres can only push back so hard (friction), and the bike only stays on both wheels while
// the braking force passes behind the front contact patch. That second limit is a ratio (how far
// the rider's mass sits behind the front axle over how high it is): hips back raise it, a steep
// face and leaning forward lower it. Past it the rear wheel lifts and the rider goes over the bars.
/** Tip ratio with the weight neutral on level ground. */
export const tipBase = (spec: BikeSpec): number => 0.62 + 0.2 * spec.stability;
const TIP_SHIFT = 0.31; // a full weight shift moves the ratio this much
const TIP_SLOPE = 0.45; // lost per unit of downhill grade (the rider only partly stays behind the bike)
const SKID_MU = 0.7; // a locked, sliding tyre against one still rolling at the limit
// ---- rough ground and pumping ------------------------------------------------------------------
/**
 * How much of rough ground reaches the rider: about 1 for a hardtail, 0.3 for a 200 mm downhill
 * bike. More travel soaks up more; a more stable bike is knocked about less.
 */
export function harshnessOf(spec: BikeSpec): number {
  const travel = (spec.forkTravel + (spec.fullSuspension ? spec.shockTravel : 0)) * 0.5;
  return clamp(1.2 - 4.2 * travel, 0.35, 1.1) / (0.55 + 0.4 * spec.stability);
}
const ROUGH_FLOOR = 0.02; // smooth transitions (lips, rollers, landings) read below this
const ROUGH_DRAG = 2.2; // speed lost to the lumps: 1/s per unit of roughness reaching the rider
const ROUGH_SKIP = 5; // grip lost to skipping tyres, per unit of roughness
const ROUGH_YAW = 30; // heading kick (rad/s^2 per unit)
const ROUGH_SLIP = 90; // sideways kick (m/s^2 per unit)
const PUMP_GAIN = 1.1; // share of the extra slope a pump turns into drive
const PUMP_FACE = 0.6; // and what pushing into a face costs
const PUMP_MAX_SLOPE = 0.22; // a steeper backside than this pumps no harder
const PUMP_TREND = 11; // metres over which the trail's running slope is averaged
// ---- rocks and roots on the tread ---------------------------------------------------------------
// A tyre meets a rock along its own arc (TrailDetail.envelope). Meeting an edge of height H square on,
// a wheel of radius R keeps about cos(phi) of its speed, cos(phi) = (R - H) / R: the rest goes into the
// edge. Suspension and the rider's arms and legs soak up part of the edge; what is left costs the bike
// the wheel's share of its weight times that loss, and a big enough loss at the front stops the wheel
// dead. A rock's flank pushes the wheel sideways; a root met at a shallow angle turns it along the root.
const EDGE_SOAK = 0.03; // metres of any edge the tyre and the rider's arms swallow
const EDGE_BITE = 0.85; // share of the front wheel's lost speed the bike loses
const EDGE_REAR = 0.6; // the rear: the rider's legs take more of it
const EDGE_KNOCK = 1.5; // how hard an off-centre hit throws the wheel aside, against the speed it loses
const FLANK_PUSH = 1.0; // sideways push of a flank, as a share of the wheel's load
const WET_ROOT = 3.5; // a wet root pushes harder: 1 + this times the grip lost to the wet
const BUMP_SKIP = 0.3; // share of the tyres' grip lost to 5 cm braking bumps
const ROOT_GLANCE = 50 * (Math.PI / 180); // roots met at a shallower angle than this turn the wheel along them

// ---- jumps built for a speed -------------------------------------------------------------------
// A trail piece may say what it was built for: `designSpeed` (m/s at the lip, the middle of the
// sweet spot) and `speedWindow` ([min, max] m/s). The physics never needs them: the flight is
// ballistic and the landing is judged by the ground. They are read only for Easy's speed trim.
interface SizedLip {
  s: number;
  /** The band the trim aims for (the middle of the window). */
  lo: number;
  hi: number;
  /** Height of the ground at the lip. */
  y: number;
  lane?: -1 | 1;
}
const sizedLipCache = new WeakMap<object, SizedLip[]>();
function nextSizedLip(world: WorldData, trailS: number, trailLat: number, reach: number): SizedLip | null {
  const trail = world.trail;
  let lips = sizedLipCache.get(trail);
  if (!lips) {
    lips = [];
    for (const f of trail.feats as (TrailFeature & { designSpeed?: number; speedWindow?: [number, number] })[]) {
      if (f.lipAt === undefined) continue;
      const win = Array.isArray(f.speedWindow) && f.speedWindow.length === 2 && f.speedWindow[1] > f.speedWindow[0] ? f.speedWindow : null;
      const mid = typeof f.designSpeed === 'number' && f.designSpeed > 0 ? f.designSpeed : win ? (win[0] + win[1]) / 2 : 0;
      if (!(mid > 0)) continue;
      const lo = win ? mid - 0.4 * Math.max(0, mid - win[0]) : mid - 0.5;
      const hi = win ? mid + 0.4 * Math.max(0, win[1] - mid) : mid + 0.5;
      const at = f.s0 + f.lipAt;
      // (The very top of the lip: the bike leaves from there, once the rear wheel reaches it.)
      const pose = trail.poseAt(Math.max(0, at - 0.03), f.lat ?? 0);
      lips.push({ s: at, lo, hi, y: world.sampleGround(pose.x, pose.z, 1e6).height, lane: f.lane });
    }
    lips.sort((a, b) => a.s - b.s);
    sizedLipCache.set(trail, lips);
  }
  for (const l of lips) {
    if (l.s < trailS + 0.5) continue;
    if (l.s > trailS + reach) break;
    if (l.lane !== undefined && l.lane * trailLat < 0) continue;
    return l;
  }
  return null;
}

// ---- corners, for Easy's speed trim --------------------------------------------------------------
// Every trail knows its corners (found from the centreline). The banking is read off the real ground
// across the tread at the middle of each corner, so an off-camber corner counts against it.
interface TrimCorner {
  s0: number;
  s1: number;
  radius: number;
  /** Tangent of the banking toward the inside of the turn (negative = off-camber). */
  bankTan: number;
  grip: number;
  /** Height of the ground at the middle of the corner. */
  y: number;
}
// (Keyed by the world's ground sampler, not the trail: the corners' grip is read through it, and a
// condition swaps the sampler, so a trail ridden dry and then wet must not keep the dry grip.)
const trimCornerCache = new WeakMap<object, TrimCorner[]>();
/** Share of the tyres' grip Easy's corner trim plans with: a beginner's line is not the fastest one. */
const CORNER_TRIM_MARGIN = 0.8;
function nextCorner(world: WorldData, trailS: number, reach: number): TrimCorner | null {
  const trail = world.trail;
  let list = trimCornerCache.get(world.sampleGround);
  if (!list) {
    list = [];
    for (const c of trail.corners ?? []) {
      const p = trail.poseAt((c.s0 + c.s1) / 2, 0);
      const e = 0.6;
      const left = world.sampleGround(p.x - p.rx * e, p.z - p.rz * e, 1e6);
      const right = world.sampleGround(p.x + p.rx * e, p.z + p.rz * e, 1e6);
      const mid = world.sampleGround(p.x, p.z, 1e6);
      // A left turn (turn > 0) has its outside on the rider's right: ground rising to the right banks it.
      const bankTan = clamp(((right.height - left.height) / (2 * e)) * Math.sign(c.turn), -0.5, 1.1);
      list.push({ s0: c.s0, s1: c.s1, radius: c.radius, bankTan, grip: mid.grip, y: mid.height });
    }
    list.sort((a, b) => a.s0 - b.s0);
    trimCornerCache.set(world.sampleGround, list);
  }
  for (const c of list) {
    if (c.s1 < trailS) continue;
    if (c.s0 > trailS + reach) break;
    return c;
  }
  return null;
}

/**
 * Most sideways acceleration a rider can hold even in a steep berm (m/s^2): 1.8 g. A 35-40 degree
 * wall would in theory hold over 3 g on dirt; a rider's legs and arms cannot, so a big berm carries
 * a lot of speed, not any speed.
 */
const MAX_TURN = 1.8 * GRAVITY;

/** Sideways acceleration (m/s^2) the tyres hold on level dirt: upright, and with the bike leaned over. */
export const turnGrip = (spec: BikeSpec, lean = 0): number => GRAVITY * tyreMu(spec) * (1 + 0.16 * Math.abs(lean));

const PHI0 = 0.92; // angle of the centre of mass above the wheelbase, seen from a contact patch
const SHIFT = 0.3; // how far a full weight shift swings that angle
const AG = 16.5; // gravity / pendulum length
const LOOP_LIMIT = 1.22;
const OTB_LIMIT = 1.12;
const SPRING_K = 256; // suspension natural frequency ~2.5 Hz for a unit mass
const SPRING_C = 17.5;
/**
 * Rebound damping (the suspension extending again), heavier than compression as on a real damper
 * (damping ratio about 0.8 against 0.55). With the lighter value the bike bucked: a jump's
 * transition loaded it and the rebound threw it off the ramp before the lip.
 */
const SPRING_C_REB = 26;
const TRAVEL = 0.19;
const SAG = GRAVITY / SPRING_K;
/** A slope (rad) the bike is climbing steeply enough to be a jump's face (the same 9 degrees that marks a lip). */
const FACE_SLOPE = 0.16;
/** How far ahead (s) a topped-out bike looks for the face it is on to meet its wheels again. */
const CATCH_HORIZON = 0.15;

const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrapPi = (a: number): number => {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
};

type Mode = 'both' | 'rear' | 'front';

// ---- save and restore helpers --------------------------------------------------------------------
const KNOCK_SEED = 0x2f6b1e93;
/** Configuration, not riding state: never saved (the run's proof says which bike and level). */
const CONFIG_KEYS = new Set(['state', 'spec', 'cb', 'tune', 'level', 'pristine']);
const keyCache = new WeakMap<object, string[]>();
function riderKeys(p: object): string[] {
  let keys = keyCache.get(p);
  if (!keys) {
    keys = Object.keys(p)
      .filter((k) => !CONFIG_KEYS.has(k) && typeof (p as Record<string, unknown>)[k] !== 'function')
      .sort();
    keyCache.set(p, keys);
  }
  return keys;
}
/** Strings (and null) as numbers: 0 is null, any string 1 + its FNV-1a hash. Every code seen is remembered for loading. */
const stringOf = new Map<number, string>();
export function stateCode(v: string | null | undefined): number {
  if (v === null || v === undefined) return 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i), 0x01000193) >>> 0;
  const c = h + 1;
  if (!stringOf.has(c)) stringOf.set(c, v);
  return c;
}
for (const v of ['', 'both', 'rear', 'front', 'center', 'rock', 'root', ...Object.keys(SURFACE_PROPS)]) stateCode(v);
function walkSave(v: unknown, out: number[]): void {
  if (typeof v === 'number') out.push(v);
  else if (typeof v === 'boolean') out.push(v ? 1 : 0);
  else if (typeof v === 'string' || v === null || v === undefined) out.push(stateCode(v as string | null | undefined));
  else if (typeof v === 'object') for (const k of Object.keys(v as object).sort()) walkSave((v as Record<string, unknown>)[k], out);
}
function walkLoad(cur: unknown, a: ArrayLike<number>, pos: { i: number }): unknown {
  if (typeof cur === 'number') return a[pos.i++];
  if (typeof cur === 'boolean') return a[pos.i++] !== 0;
  if (typeof cur === 'string' || cur === null || cur === undefined) {
    const c = a[pos.i++];
    if (c === 0) return null;
    if (stateCode(cur as string | null | undefined) === c) return cur;
    return stringOf.get(c) ?? '';
  }
  if (typeof cur === 'object') {
    const o = cur as Record<string, unknown>;
    for (const k of Object.keys(o).sort()) o[k] = walkLoad(o[k], a, pos);
    return o;
  }
  return cur;
}
function walkKinds(v: unknown, out: number[]): void {
  if (typeof v === 'number') out.push(0);
  else if (typeof v === 'boolean') out.push(1);
  else if (typeof v === 'string' || v === null || v === undefined) out.push(2);
  else if (typeof v === 'object') for (const k of Object.keys(v as object).sort()) walkKinds((v as Record<string, unknown>)[k], out);
}
function walkNames(v: unknown, name: string, out: string[]): void {
  if (v !== null && typeof v === 'object') for (const k of Object.keys(v as object).sort()) walkNames((v as Record<string, unknown>)[k], `${name}.${k}`, out);
  else out.push(name);
}

/**
 * The bike.
 *
 * Speed is made by the hill: gravity along the slope against rolling resistance and air drag (see
 * the speed model above); pedalling only gets the bike moving. Brakes and cornering share one
 * budget of tyre friction, and banking adds to it. The bike's speed lives along the surface; the
 * wheelbase midpoint has real vertical inertia, so any lip, crest or drop launches the bike on its
 * own (no scripted jump triggers) and the flight is ballistic. A landing is judged by how the bike
 * meets the ground. Pitch is an inverted pendulum about whichever wheel is carrying the bike, which
 * is what makes manuals and stoppies a balance game, and going over the bars a real risk.
 */
export class BikePhysics {
  public state: BikePhysicsState;
  private spec: BikeSpec;
  private cb: PhysicsCallbacks;

  private mode: Mode = 'both';
  private pitchVel = 0;
  private slip = 0; // sideways speed relative to the heading (m/s, + = toward rider's right)
  private yawRate = 0;
  private load = 1; // smoothed normal-force factor (1 = static weight)
  private noContact = 0; // seconds since the wheels last pressed on the ground
  private prevHF = 0;
  private prevHR = 0;
  private prevValid = false;
  private bumpAccum = 0;
  private bumpTimer = 0;
  private hopLock = 0;
  private pumpGain = 0;
  private pumpCooldown = 0;
  private airStartY = 0;
  private airFromHop = false;
  private airFromLip = false; // this air left from an upward lip (a jump), not off an edge (a drop)
  private barspinDoneInAir = false;
  private whipSetup = 0; // -1..1 what the rider did on the lip (lean / carve across the take-off)
  private styleCarry = 0; // seconds of this jump flown before a wheel brushed the lip (the whip goes on)
  private styleBrush = 0; // seconds left in which lifting off again is still the same jump
  private flightEnd = 0; // air time at which this flight is expected to touch down (s)
  private flightAge = 0; // steps until that is looked up again
  private whipPeak = 0; // largest whip angle of this air (rad, signed)
  private whipVel = 0;
  private tabletopPeak = 0; // flattest tabletop of this air (0..1)
  private tabletopVel = 0;
  private wobblePhase = 0;
  private stoppieGrace = 0;
  private offCourse = 0;
  private offEdge = 0; // seconds spent well beyond the trail edge (harder rider levels only)
  private offNow = 0; // metres beyond the trail edge at the last ground step
  private washTime = 0; // seconds the bike has been sliding at more than the wash-out angle
  private fresh = true; // just placed: the first ground step sits the bike on whatever slope it is on
  private rough = 0; // how lumpy the ground under the wheels is (mean slope change per metre, smoothed)
  private meanF = 0; // running average of each wheel's departure from the rolling line (the smooth part)
  private meanR = 0;
  private trend = 0; // the slope the trail has been running at lately: pumping works against this
  private tune: RideTuning = RIDE_TUNING.easy;
  private level: Difficulty = 'easy';
  private ext = 0; // height of the wheels' contact line with the suspension fully extended
  private prevSupport = 0;
  private supportValid = false;
  private airMaxY = 0;
  private travel = 0;
  private lipSlope = 0;
  private lipSlopeTimer = 0;
  private landSlope = 0;
  private barspinBuffer = 0;
  private spinVel = 0;
  private spinDir = 0;
  private spinHold = 0;
  private spinNeedRelease = false;
  private spinKeysTime = 0;
  private whipKeyWas = false; // lean (not a spin) was held on the last step: a new press kicks the whip
  private spinsThisAir = 0;
  private noHandTime = 0;
  private noHandAwarded = false;
  private flipCommitted = false;
  // Rocks and roots: the envelope each tyre rolls on, and whether it is climbing an edge right now.
  private prevEnvF = 0;
  private prevEnvR = 0;
  private climbF = false;
  private climbR = false;
  private frontLight = 9; // seconds since the front wheel last carried the bike (a manual, a hop)
  private envF: Envelope = { h: 0, at: 0, contact: 0, kind: null };
  private envR: Envelope = { h: 0, at: 0, contact: 0, kind: null };
  private envT: Envelope = { h: 0, at: 0, contact: 0, kind: null };
  /** State of the generator behind the knock off line on a heavy landing (see `knockRandom`). */
  private knock = KNOCK_SEED;
  /** Every riding field as constructed: `reset` starts from it, so nothing carries over from an earlier ride. */
  private readonly pristine: Float64Array;

  constructor(spec: BikeSpec, callbacks: PhysicsCallbacks) {
    this.spec = spec;
    // Whips and tabletops are scored by the landing that follows them (see bankStyle).
    this.cb = { ...callbacks, onLanding: (q, ...rest) => (this.bankStyle(q), callbacks.onLanding(q, ...rest)) };
    this.state = this.createInitialState(0, 0, 0, 0);
    this.pristine = this.saveState();
  }

  // ===========================================================================================
  // SAVE AND RESTORE
  // ===========================================================================================
  // A run's proof (src/verify) carries the whole riding state every couple of seconds, and the
  // server re-runs the physics from it. The state is found by walking the instance, so a field added
  // later is covered without touching this: `state` first, then every own field in key order, minus
  // the configuration (spec, callbacks, tuning, level). Numbers are stored as they are, booleans as
  // 0 / 1, strings and null as a code (see stateCode), nested plain objects (the wheel envelopes)
  // field by field.

  /** Every field that changes while riding, as numbers (layout: `stateLayout`). */
  public saveState(): Float64Array {
    const out: number[] = [];
    walkSave(this.state, out);
    for (const k of riderKeys(this)) walkSave((this as unknown as Record<string, unknown>)[k], out);
    return Float64Array.from(out);
  }

  /** Put back a state from `saveState` (of a physics with the same code). False, and nothing changed, if it does not fit. */
  public loadState(a: ArrayLike<number>): boolean {
    if (a.length !== this.stateLength()) return false;
    for (let i = 0; i < a.length; i++) if (typeof a[i] !== 'number') return false;
    const pos = { i: 0 };
    this.state = walkLoad(this.state, a, pos) as BikePhysicsState;
    const self = this as unknown as Record<string, unknown>;
    for (const k of riderKeys(this)) self[k] = walkLoad(self[k], a, pos);
    return true;
  }

  /** Name of each number in `saveState` ('state.x', 'slip', 'envF.h'...), for reports. */
  public stateLayout(): string[] {
    const names: string[] = [];
    walkNames(this.state, 'state', names);
    for (const k of riderKeys(this)) walkNames((this as unknown as Record<string, unknown>)[k], k, names);
    return names;
  }

  /** What each number in `saveState` is: 0 a number, 1 a boolean, 2 a string or null (a code). */
  public stateKinds(): Uint8Array {
    const kinds: number[] = [];
    walkKinds(this.state, kinds);
    for (const k of riderKeys(this)) walkKinds((this as unknown as Record<string, unknown>)[k], kinds);
    return Uint8Array.from(kinds);
  }

  private stateLength(): number {
    const out: number[] = [];
    walkSave(this.state, out);
    let n = out.length;
    for (const k of riderKeys(this)) {
      out.length = 0;
      walkSave((this as unknown as Record<string, unknown>)[k], out);
      n += out.length;
    }
    return n;
  }

  /** 0..1 from the knock generator (mulberry32): random-looking, but the same for every replay of a run. */
  private knockRandom(): number {
    this.knock = (this.knock + 0x6d2b79f5) >>> 0;
    let t = this.knock;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  public setSpec(spec: BikeSpec): void {
    this.spec = spec;
  }

  /** Rider level (src/physics/Difficulty.ts): Expert is the real thing, Normal widens the margins, Easy adds rider aids. */
  public setDifficulty(level: Difficulty): void {
    this.level = level;
    this.tune = RIDE_TUNING[level] ?? RIDE_TUNING.easy;
  }

  public get difficulty(): Difficulty {
    return this.level;
  }

  private createInitialState(x: number, y: number, z: number, yaw: number): BikePhysicsState {
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw,
      pitch: 0,
      roll: 0,
      pitchVel: 0,
      rollVel: 0,
      yawVel: 0,
      steerAngle: 0,
      leanAngle: 0,
      speed: 0,
      wheelSpin: 0,
      crankAngle: 0,
      frontCompression: 0.2,
      rearCompression: 0.22,
      frontGrounded: true,
      rearGrounded: true,
      grounded: true,
      surface: 'dirt',
      groundPitch: 0,
      groundRoll: 0,
      airTime: 0,
      airPeakHeight: 0,
      groundHeightBelow: y,
      crouchAmount: 0,
      hopCharge: 0,
      manualActive: false,
      manualTime: 0,
      manualDist: 0,
      stoppieActive: false,
      stoppieTime: 0,
      pivotMode: 'center',
      barspinAngle: 0,
      barspinActive: false,
      whipAngle: 0,
      tabletopAmount: 0,
      flipAccumulator: 0,
      spinAccumulator: 0,
      spinAngle: 0,
      noHandAmount: 0,
      mudSplashIntensity: 0,
      skidding: false,
      pumping: false,
      crashed: false,
      crashReason: '',
      crashTimer: 0,
      mudVisorAmount: 0,
      weightShift: 0,
      pedalCadence: 0,
      brakeInput: 0,
      suspensionVel: 0,
      balance: 0,
      trailS: 0,
      onTrail: true,
      sliding: 0,
      rough: 0,
    };
  }

  public reset(x: number, y: number, z: number, yaw: number, speed = 0): void {
    // Everything back to as built first (spin timers, wobble phase, the knock generator...), so where
    // the bike is put down is all that decides what it does next: a replay of a run from any reset
    // rides exactly the same.
    if (this.pristine) this.loadState(this.pristine);
    this.state = this.createInitialState(x, y, z, yaw);
    this.state.speed = speed;
    this.mode = 'both';
    this.pitchVel = 0;
    this.slip = 0;
    this.yawRate = 0;
    this.load = 1;
    this.noContact = 0;
    this.prevValid = false;
    this.bumpAccum = 0;
    this.bumpTimer = 0;
    this.hopLock = 0;
    this.pumpGain = 0;
    this.pumpCooldown = 0;
    this.airStartY = y;
    this.airFromHop = false;
    this.barspinDoneInAir = false;
    this.barspinBuffer = 0;
    this.whipSetup = 0;
    this.whipPeak = 0;
    this.whipVel = 0;
    this.styleCarry = 0;
    this.styleBrush = 0;
    this.tabletopPeak = 0;
    this.tabletopVel = 0;
    this.stoppieGrace = 0;
    this.offCourse = 0;
    this.offEdge = 0;
    this.offNow = 0;
    this.washTime = 0;
    this.fresh = true;
    this.rough = 0;
    this.meanF = 0;
    this.meanR = 0;
    this.trend = 0;
    this.ext = y - SAG;
    this.supportValid = false;
    this.airMaxY = y;
    this.travel = 0;
    this.lipSlope = 0;
    this.lipSlopeTimer = 0;
    this.prevEnvF = 0;
    this.prevEnvR = 0;
    this.climbF = false;
    this.climbR = false;
    this.frontLight = 9;
  }

  // ===========================================================================================
  public step(dt: number, input: InputState, world: WorldData): void {
    const s = this.state;

    if (s.mudVisorAmount > 0) {
      s.mudVisorAmount = Math.max(0, s.mudVisorAmount - dt * (0.09 + Math.abs(s.speed) * 0.008));
    }

    if (s.crashed) {
      this.stepCrashed(dt, world);
      return;
    }

    if (this.hopLock > 0) this.hopLock -= dt;
    if (this.pumpCooldown > 0) this.pumpCooldown -= dt;
    if (this.bumpTimer > 0) {
      this.bumpTimer -= dt;
      if (this.bumpTimer <= 0) this.bumpAccum = 0;
    }

    // Rider body targets shared by ground and air.
    s.leanAngle += (input.lean - s.leanAngle) * Math.min(1, dt * 8.5);
    // How long the spin combination (pump + lean) has been held, on the ground too.
    const comboHeld = input.pumpHeld && Math.abs(input.lean) > 0.5;
    this.spinKeysTime = comboHeld ? this.spinKeysTime + dt : 0;
    // Lean pressed this step (not held from before, and not part of a spin): in the air it kicks a whip.
    const whipKey = !input.pumpHeld && Math.abs(input.lean) > 0.1;
    const whipPressed = whipKey && !this.whipKeyWas;
    this.whipKeyWas = whipKey;
    // Braking, a rider moves their hips back without being told to; how far on a steep face depends on the rider level.
    const steep = Math.max(0, -Math.tan(s.groundPitch));
    const autoBack = s.grounded && input.pitch === 0 ? -Math.min(1, 0.35 + this.tune.steepBack * steep) * input.brake * smooth(1.2, 4, s.speed) : 0;
    s.weightShift += (clamp(-input.pitch + autoBack, -1, 1) - s.weightShift) * Math.min(1, dt * 9);
    s.brakeInput += (input.brake - s.brakeInput) * Math.min(1, dt * 18);
    s.hopCharge = input.hopCharge;

    if (s.grounded) this.stepGround(dt, input, world);
    else this.stepAir(dt, input, world, whipPressed);
    if (s.crashed) return;

    // Barspin runs to completion once thrown.
    if (s.barspinActive) {
      s.barspinAngle += dt * 15.5 * this.spec.agility;
      if (s.barspinAngle >= Math.PI * 2) {
        s.barspinAngle = 0;
        s.barspinActive = false;
        if (!s.grounded && !this.barspinDoneInAir) {
          this.barspinDoneInAir = true;
          this.cb.onTrick('BARSPIN', 320, '#facc15');
        }
      }
    }

    s.wheelSpin += (s.speed / Math.max(0.2, this.spec.wheelRadius)) * dt;
    if (s.pedalCadence > 0.02) s.crankAngle += (3.5 + Math.abs(s.speed) * 0.5) * s.pedalCadence * dt;

    this.collideObstacles(world);
    if (s.crashed) return;

    if (world.waterY !== undefined && s.y < world.waterY - 0.25) {
      this.triggerCrash('Went for a swim');
      return;
    }

    // Wandered far off the course: send the rider back to their last gate.
    if (s.trailS < 0) {
      this.offCourse += dt;
      if (this.offCourse > this.tune.lostNoTrail) this.triggerCrash('Lost the trail');
    } else {
      this.offCourse = 0;
    }
    // Harder rider levels: riding on well beyond the trail edge ends the run too (never judged in the air).
    if (s.grounded && this.offNow > this.tune.lostBeyond) {
      this.offEdge += dt;
      if (this.offEdge > this.tune.lostAfter) this.triggerCrash('Left the trail');
    } else if (s.grounded) {
      this.offEdge = 0;
    }
    const b = world.bounds;
    if (s.x < b.minX + 6 || s.x > b.maxX - 6 || s.z < b.minZ + 6 || s.z > b.maxZ - 6) {
      this.triggerCrash('Lost the trail');
    }
  }

  // ===========================================================================================
  // GROUND
  // ===========================================================================================
  private stepGround(dt: number, input: InputState, world: WorldData): void {
    const s = this.state;
    const spec = this.spec;
    const wb = spec.wheelbase;
    const halfWB = wb * 0.5;

    let fwdX = Math.sin(s.yaw);
    let fwdZ = Math.cos(s.yaw);
    let rightX = -fwdZ;
    let rightZ = fwdX;
    const probeY = s.y + 0.45;

    if (this.fresh) {
      // Just placed (start, respawn, a test): sit the bike on the slope under its wheels, rolling
      // along it, so that being put down at speed on a steep face is not a launch.
      this.fresh = false;
      const hF0 = world.sampleGround(s.x + fwdX * halfWB, s.z + fwdZ * halfWB, probeY).height;
      const hR0 = world.sampleGround(s.x - fwdX * halfWB, s.z - fwdZ * halfWB, probeY).height;
      const slope0 = Math.atan2(hF0 - hR0, wb);
      this.travel = slope0;
      s.pitch = slope0;
      s.groundPitch = slope0;
      s.vy = s.speed * Math.sin(slope0);
      s.y = (hF0 + hR0) * 0.5;
      this.ext = s.y - SAG;
      this.trend = slope0;
    }
    const gC = world.sampleGround(s.x, s.z, probeY);
    const contact = this.noContact < 0.03;
    const loadNow = contact ? this.load : 0;

    s.surface = gC.surface;
    s.trailS = gC.trailS;
    s.onTrail = gC.onTrail;
    const base = this.travel; // slope the bike is actually rolling along
    const bankDot = gC.nx * rightX + gC.nz * rightZ; // <0: surface faces the rider's left
    s.groundRoll = Math.asin(clamp(bankDot, -0.75, 0.75));

    let v = s.speed;
    const absV = Math.abs(v);
    const frontUp = this.mode === 'rear';
    const rearUp = this.mode === 'front';
    // Harder rider levels: the ground beside the trail is rough (less grip, more drag the further out).
    const tune = this.tune;
    const off = tune.roughDrag > 0 || tune.lostBeyond < 90 ? gC.trailOff ?? 0 : 0;
    this.offNow = off;
    // Rough ground (rocks, roots, braking bumps, the lumps beside the trail): what the suspension
    // does not soak up reaches the rider. It drags, it makes the tyres skip, it knocks the bike about.
    const harsh = harshnessOf(spec);
    const rough = Math.max(0, this.rough - ROUGH_FLOOR) * harsh;
    // Braking bumps: the tyres skip from crest to crest and only bite between them, at any speed.
    const bumps = world.trail && world.trail.hasBumps && gC.trailS >= 0 ? world.trail.bumpsAt(gC.trailS) : 0;
    const skip = Math.min(0.4, rough * ROUGH_SKIP * smooth(2, 10, absV) + (bumps > 0 ? (bumps / 0.05) * BUMP_SKIP * smooth(0.8, 3, absV) : 0));
    // Friction coefficient of these tyres on this ground.
    const mu = gC.grip * tyreMu(spec) * tune.gripScale * (1 - skip) * (off > 0 ? 1 - (1 - tune.roughGrip) * Math.min(1, off / 2) : 1);

    // ---- drive, drag, brakes --------------------------------------------------------------
    // Gravity only drives the bike along the slope while the tyres are actually pressing on it.
    let acc = contact ? -GRAVITY * Math.sin(base) : 0;

    // Pedalling: full push from a standstill, constant power above walking pace, nothing once the
    // rider has spun out. It gets the bike moving and across the flats; it cannot hold trail speed.
    const pedalling = input.throttle > 0.05 && !rearUp && loadNow > 0.2;
    const pedalNow = pedalling ? pedalShare(spec, v) : 0;
    if (pedalNow > 0) {
      const mud = gC.surface === 'mud' ? 0.6 : 1;
      acc += input.throttle * spec.pedalPower * pedalNow * mud * Math.min(1, loadNow);
    }
    const cadTarget = pedalling && pedalNow > 0.02 ? input.throttle : 0;
    s.pedalCadence += (cadTarget - s.pedalCadence) * Math.min(1, dt * 8);

    // Air drag, then the tyres' rolling resistance (a steady force, heavier on soft ground).
    const kAir = airDragOf(spec);
    acc -= kAir * v * absV;
    // Riding conditions: wind along the bike changes the air drag (absent in calm air). Sideways the
    // tyres hold the line; a crosswind only moves the bike in the air.
    const wind = world.wind;
    if (wind && contact) {
      wind.sample(s.x, s.z, gC.trailS);
      const rel = v - (wind.wx * fwdX + wind.wz * fwdZ);
      acc += GROUND_WIND_K * kAir * (v * absV - rel * Math.abs(rel));
    }
    const pressing = Math.min(1.5, loadNow) * Math.cos(base);
    let rollDecel = rollCoef(gC.drag) * GRAVITY * pressing;
    // Beside the trail the ground is soft and lumpy: it drags harder the further out the bike goes.
    if (off > 0 && tune.roughDrag > 0) rollDecel += tune.roughDrag * Math.min(off, tune.roughReach) * GRAVITY * pressing;
    // A resistance, never a push: it fades out as the bike stops.
    acc -= rollDecel * clamp(v / 0.4, -1, 1);
    // Every lump the bike has to climb takes a little speed with it.
    if (rough > 0 && contact) acc -= ROUGH_DRAG * rough * v;

    // Rider aids (Easy): speed trimmed toward what the next jump was built for, and a hand on the
    // brakes down a steep chute. Both work through the brakes, so they are bound by the same grip.
    let aidBrake = 0;
    if (tune.jumpTrim > 0 && contact && v > 2.5 && gC.trailS >= 0) {
      const lip = nextSizedLip(world, gC.trailS, gC.trailLat, tune.jumpTrimReach);
      if (lip) {
        // Speed the bike will reach the lip with if left alone: what it has, plus the height still to lose, less drag.
        const d = Math.max(2, lip.s - gC.trailS);
        const pred2 = v * v + 2 * GRAVITY * (s.y - lip.y) - 2 * d * (rollDecel + kAir * v * v);
        const hi = lip.hi;
        const lo = lip.lo;
        if (pred2 > hi * hi) aidBrake = Math.min(tune.jumpTrim, ((pred2 - hi * hi) / (2 * d)) * 1.3);
        else if (pred2 < lo * lo) acc += Math.min(tune.jumpTrim * 0.6, ((lo * lo - pred2) / (2 * d)) * 1.3) * Math.min(1, loadNow);
      }
    }
    if (tune.chuteBrake > 0 && contact && v > tune.chuteSpeed && -Math.tan(base) > tune.chuteGrade) {
      aidBrake = Math.max(aidBrake, Math.min(tune.chuteBrake, (v - tune.chuteSpeed) * 2.5));
    }
    if (tune.cornerTrim > 0 && contact && v > 3 && gC.trailS >= 0) {
      // Into a corner no faster than these tyres hold round it (banking included), with a margin.
      const c = nextCorner(world, gC.trailS, tune.cornerTrimReach);
      if (c) {
        const muC = tyreMu(spec) * tune.gripScale * c.grip * CORNER_TRIM_MARGIN;
        const hold = Math.sqrt(c.radius * clamp((GRAVITY * (muC + c.bankTan)) / Math.max(0.45, 1 - muC * c.bankTan), 1.2, MAX_TURN));
        const d = Math.max(1, c.s0 - gC.trailS);
        const pred2 = v * v + 2 * GRAVITY * Math.max(0, s.y - c.y) - 2 * d * (rollDecel + kAir * v * v);
        if (pred2 > hold * hold) aidBrake = Math.max(aidBrake, Math.min(tune.cornerTrim, ((pred2 - hold * hold) / (2 * d)) * 1.3));
      }
      // Rocks and roots: into them no faster than they were built for, and no faster than the top of
      // their window through them (the clean line is only clean at that speed).
      const trail = world.trail;
      if (trail && trail.roughs && trail.roughs.length) {
        for (const rp of trail.roughs) {
          const f = trail.feats[rp.feature];
          if (f.designSpeed === undefined || rp.s0 + rp.len < gC.trailS || rp.s0 > gC.trailS + tune.cornerTrimReach) continue;
          // (A piece in one lane of a split only for a rider heading down that side.)
          if (rp.lane !== undefined && rp.lane * gC.trailLat < 0) continue;
          const inside = rp.s0 <= gC.trailS;
          const hold = inside ? (f.speedWindow?.[1] ?? f.designSpeed) : f.designSpeed + 0.5;
          const d = Math.max(1, rp.s0 - gC.trailS);
          const pred2 = inside ? v * v : v * v + 2 * GRAVITY * Math.max(0, s.y - trail.poseAt(rp.s0).y) - 2 * d * (rollDecel + kAir * v * v);
          if (pred2 > hold * hold) aidBrake = Math.max(aidBrake, Math.min(tune.cornerTrim, inside ? (v - hold) * 2.5 : ((pred2 - hold * hold) / (2 * d)) * 1.3));
          break;
        }
      }
    }

    // Brakes. `brakeDecel` is the force the tyres are putting into the ground (per unit mass).
    s.skidding = false;
    let brakeDecel = 0;
    // Share of the tyres' grip the brakes are using: what is left is all there is to corner with.
    let brakeUse = 0;
    // Rear wheel about to lift: the braking force at which it does (0 = no risk).
    let tipForce = 0;
    if ((input.brake > 0.03 || aidBrake > 0) && loadNow > 0.1) {
      if (v > 0.25) {
        const press = Math.min(1.3, loadNow) * Math.cos(base);
        const gripForce = mu * GRAVITY * press;
        const demand = Math.max(input.brake * spec.brakePower, aidBrake);
        if (frontUp) {
          // In a manual only the rear brake is on the ground, and it carries everything.
          brakeDecel = Math.min(demand * 0.5, gripForce * 0.8);
        } else {
          const downGrade = Math.max(0, -Math.tan(base));
          const tipRatio = Math.max(0.25, tipBase(spec) + TIP_SHIFT * -s.weightShift - TIP_SLOPE * downGrade);
          tipForce = tipRatio * GRAVITY * press;
          brakeDecel = Math.min(demand, gripForce);
          const deliberate = input.pitch < -0.15; // leaning over the bars on the brake: a stoppie
          const grabbed = input.brake > tune.brakeLock;
          if (rearUp) {
            // Rear wheel already up. A rider who meant it (or is being helped) eases the lever as it
            // rises so the stoppie can be held; one who just grabbed a handful keeps squeezing.
            if (deliberate || tune.brakeHelp) brakeDecel *= 1 - 0.55 * smooth(0.28, 0.56, s.groundPitch - s.pitch);
          } else if (!deliberate && (!grabbed || tune.brakeHelp)) {
            // Feathered: the rider holds the front just short of lifting the rear.
            brakeDecel = Math.min(brakeDecel, tipForce * 0.96);
          }
          if (grabbed && !rearUp && v > 3) {
            // A handful of lever locks the rear wheel. It was carrying little, so the bike barely
            // slows less, but a sliding tyre has almost nothing left to hold a line with.
            s.skidding = true;
            const rearLoad = clamp(1 - brakeDecel / Math.max(0.1, tipForce), 0, 0.5);
            brakeDecel *= 1 - (1 - SKID_MU) * rearLoad;
          }
        }
        brakeUse = clamp(brakeDecel / Math.max(0.1, gripForce), 0, 1);
        acc -= brakeDecel;
      } else {
        // Brakes hold the bike still on a slope.
        acc = 0;
        v *= Math.max(0, 1 - dt * 12);
      }
    }

    // ---- pumping: push on the backsides, stay light on the faces ---------------------------
    // Pushing the bike into ground that is falling away faster than the trail has been running
    // (the back of a roller, a landing) makes speed; pushing into a face costs it. A steady
    // slope is not a backside: holding pump down a hill does nothing.
    s.pumping = input.pumpHeld;
    const sl = Math.sin(base);
    if (contact) this.trend += (sl - this.trend) * Math.min(1, (absV * dt) / PUMP_TREND);
    if (input.pumpHeld && loadNow > 0.3 && absV > 3) {
      const rel = sl - this.trend;
      if (rel < -0.025) {
        const push = PUMP_GAIN * GRAVITY * Math.min(PUMP_MAX_SLOPE, -rel);
        acc += push;
        this.pumpGain += push * dt;
        if (this.pumpGain > 0.3 && this.pumpCooldown <= 0) {
          this.cb.onPumpBoost(this.pumpGain);
          this.pumpGain = 0;
          this.pumpCooldown = 0.7;
        }
      } else if (rel > 0.04) {
        acc -= PUMP_FACE * GRAVITY * Math.min(PUMP_MAX_SLOPE, rel);
        this.pumpGain = 0;
      }
    } else if (!input.pumpHeld) {
      this.pumpGain = 0;
    }

    v += acc * dt;
    if (v > spec.maxSpeed * 2.1) v = spec.maxSpeed * 2.1;
    if (v < -3) v = -3;
    if (Math.abs(v) < 0.02 && Math.abs(acc) < 0.6 && input.throttle < 0.05) v = 0;

    // ---- steering ---------------------------------------------------------------------------
    const turnSign = v >= -0.1 ? 1 : -1;
    // Leaning the bike over (carving) plants the side knobs: a little more grip.
    const leanBoost = 1 + 0.16 * Math.abs(s.leanAngle);
    // Handlebars do nothing with the front wheel in the air: manuals are steered with the hips.
    const bar = frontUp ? input.steer * 0.22 : input.steer;
    // Progressive high-speed calm: the bike tracks straight down fast chutes instead of darting,
    // while leaning with the bike unlocks full berm-carving authority.
    const speedDamp = 1 / (1 + Math.max(0, absV - 5.5) * 0.03);
    const turn = clamp(bar * 0.68 * speedDamp + s.leanAngle * (frontUp ? 0.72 : 0.44), -1.1, 1.1);
    // The cornering limit. Friction is all the tyres have: what the brakes are using is gone (the
    // friction circle), a light bike over a crest has less, a loaded one in a compression more.
    const muTurn = mu * leanBoost * Math.sqrt(1 - 0.92 * brakeUse * brakeUse);
    // Banking: a berm on the outside of the turn pushes the bike round as well as the tyres do;
    // off-camber ground takes grip away.
    const bankSin = clamp(-bankDot * Math.sign(turn || 1), -0.5, 0.75);
    const bankTan = bankSin / Math.sqrt(1 - bankSin * bankSin);
    const aLim = clamp(((GRAVITY * (muTurn + bankTan)) / Math.max(0.45, 1 - muTurn * bankTan)) * clamp(loadNow, 0.15, 1.35), 1.2, MAX_TURN);
    // What the rider asks for. Up to nine tenths of the controls the bike rails round inside its
    // grip; the last tenth (bars and body both hard over) asks for more than the tyres have, and
    // the bike starts to push wide.
    const ask = Math.abs(turn);
    const askShare = ask <= 0.9 ? ask / 0.9 : 1 + (ask - 0.9) * tune.overAsk;
    const lowSpeedRate = 1.78 * spec.agility;
    const yawMax = Math.min(lowSpeedRate * Math.min(1, absV / 2.6), (aLim * askShare) / Math.max(1.8, absV));
    const yawTarget = Math.sign(turn) * Math.min(yawMax, (ask / 0.9) * lowSpeedRate * Math.min(1, absV / 2.6)) * turnSign * (contact ? 1 : 0.12);
    this.yawRate += (yawTarget - this.yawRate) * Math.min(1, dt * (4.8 + 1.9 * spec.agility));
    // Rough ground knocks the front wheel about (the same lumps for every rider: no dice).
    let kick = 0;
    if (rough > 0.004 && contact && absV > 2) {
      kick = rough * smooth(2, 9, absV) * (Math.sin(s.x * 0.9 + s.z * 1.3) + 0.6 * Math.sin(s.x * 2.3 - s.z * 1.7));
      this.yawRate += kick * ROUGH_YAW * dt;
    }
    s.yaw += this.yawRate * dt;
    s.yawVel = this.yawRate;

    const steerVis = (input.steer * 0.36) / (1 + absV * 0.11) + s.leanAngle * 0.05;
    s.steerAngle += (steerVis - s.steerAngle) * Math.min(1, dt * 7.2);

    // ---- sideways grip ----------------------------------------------------------------------
    // Re-express the velocity in the new heading: turning creates slip, tyres work it off.
    const vhOld = v * Math.cos(base);
    const wvx = fwdX * vhOld + rightX * this.slip;
    const wvz = fwdZ * vhOld + rightZ * this.slip;
    fwdX = Math.sin(s.yaw);
    fwdZ = Math.cos(s.yaw);
    rightX = -fwdZ;
    rightZ = fwdX;
    let vh = wvx * fwdX + wvz * fwdZ;
    this.slip = wvx * rightX + wvz * rightZ;

    // Camber pulls the bike down the fall line.
    this.slip += GRAVITY * bankDot * 0.9 * dt * Math.min(1, loadNow + 0.2);
    this.slip += kick * ROUGH_SLIP * dt;
    // The tyres push back against the slip, up to their limit (the banking's own share of the turn
    // is the camber term above, so it comes off what the tyres have to find).
    const gripRate = s.skidding ? 3.2 : 14 * tune.slipHold;
    const want = gripRate * Math.abs(this.slip);
    const tyreLim = Math.max(1, aLim - 0.9 * GRAVITY * bankSin);
    const limit = (s.skidding ? tyreLim * 0.5 : tyreLim) * (contact ? 1 : 0.05);
    const applied = Math.min(want, limit);
    this.slip -= Math.sign(this.slip) * Math.min(Math.abs(this.slip), applied * dt);
    // Sliding: the bike is pointing one way and travelling another. That alone scrubs speed (the
    // tyres' sideways force now has a part pointing backwards: it is in the re-expression above),
    // and past a certain angle the front tucks.
    const drift = Math.abs(this.slip) / Math.max(3, Math.abs(vh));
    const slide = want > limit * 1.02 ? clamp((want - limit) / (limit + 1), 0, 1) : 0;
    s.sliding += (Math.max(slide, clamp((drift - 0.07) / 0.2, 0, 1), s.skidding ? 0.7 : 0) - s.sliding) * Math.min(1, dt * 10);
    v = vh / Math.max(0.3, Math.cos(base));
    if (contact && Math.abs(vh) > 3.5 && drift > tune.washAngle * (s.skidding ? 1.5 : 1)) {
      this.washTime += dt;
      if (this.washTime > 0.22) {
        s.speed = v;
        this.triggerCrash('Washed out');
        return;
      }
    } else if (this.washTime > 0) {
      this.washTime = Math.max(0, this.washTime - dt * 2);
    }

    // ---- move ---------------------------------------------------------------------------------
    s.vx = fwdX * vh + rightX * this.slip;
    s.vz = fwdZ * vh + rightZ * this.slip;
    const dxz = Math.hypot(s.vx, s.vz) * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;

    const gF = world.sampleGround(s.x + fwdX * halfWB, s.z + fwdZ * halfWB, probeY);
    const gR = world.sampleGround(s.x - fwdX * halfWB, s.z - fwdZ * halfWB, probeY);
    let hF = gF.height;
    let hR = gR.height;
    // Rocks and roots: each tyre rolls on its own circle over them (not on the point under its axle).
    const det: TrailDetail | null = world.trail ? world.trail.detail : null;
    let envF = 0;
    let envR = 0;
    if (det) {
      const sl = Math.tan(base);
      const R = spec.wheelRadius;
      if (!gF.onStructure) {
        det.envelope(s.x + fwdX * halfWB, s.z + fwdZ * halfWB, fwdX, fwdZ, sl, R, this.envF);
        envF = this.envF.h;
        hF += envF - this.envF.at;
      }
      if (!gR.onStructure) {
        det.envelope(s.x - fwdX * halfWB, s.z - fwdZ * halfWB, fwdX, fwdZ, sl, R, this.envR);
        envR = this.envR.h;
        hR += envR - this.envR.at;
      }
    }
    const newBase = Math.atan2(hF - hR, wb);
    s.groundHeightBelow = Math.max(hF, hR);

    // ---- wheels meeting sudden edges ---------------------------------------------------------
    if (!(this.prevValid && dxz > 1e-4 && contact)) this.rough *= Math.max(0, 1 - dt * 6);
    if (this.prevValid && dxz > 1e-4 && contact) {
      const slopeLine = Math.tan(base);
      const riseF = hF - (this.prevHF + slopeLine * dxz);
      const riseR = hR - (this.prevHR + slopeLine * dxz);
      // How lumpy: each wheel's departure from the line it was rolling along, per metre, less its
      // own running average (a smooth lip, roller or landing bends the line steadily: that is shape,
      // not roughness).
      const dF = riseF / Math.max(0.03, dxz);
      const dR = riseR / Math.max(0.03, dxz);
      // The ground's own part of each rise: rocks and roots are edges for the tyres (below), not drops.
      const groundF = det ? riseF - (envF - this.prevEnvF) : riseF;
      const groundR = det ? riseR - (envR - this.prevEnvR) : riseR;
      // Only a wheel rolling on the ground feels it: not one lifted in a manual or stoppie, not the
      // rear still above a landing face while the bike pivots on the front, and not a wheel the
      // ground has just fallen away from (a drop's edge: that is handled below, as an edge).
      const feelF = this.mode !== 'rear' && !(groundF < -0.11 && groundF / dxz < -1.1);
      const feelR = this.mode !== 'front' && !(groundR < -0.11 && groundR / dxz < -1.1);
      if (feelF || feelR) {
        const follow = Math.min(1, dt * 8);
        if (feelF) this.meanF += (dF - this.meanF) * follow;
        if (feelR) this.meanR += (dR - this.meanR) * follow;
        const sum = (feelF ? Math.abs(dF - this.meanF) : 0) + (feelR ? Math.abs(dR - this.meanR) : 0);
        const chatter = Math.min(0.6, sum / ((feelF ? 1 : 0) + (feelR ? 1 : 0)));
        this.rough += (chatter - this.rough) * Math.min(1, dt * 9);
      }
      s.rough = clamp(Math.max(0, this.rough - ROUGH_FLOOR) * 6, 0, 1);
      if (this.mode === 'both') {
        // Ground vanished under one wheel (a drop's edge, the back of a big rock): hang off the other
        // instead of pivoting into the hole.
        if (riseF < -0.11 && riseF / dxz < -1.1) this.mode = 'rear';
        else if (riseR < -0.11 && riseR / dxz < -1.1 && riseF > -0.05) this.mode = 'front';
        // Front wheel over the top of a jump's lip (onto a deck, a gap, the back of a kicker): it
        // carries on along the lip's line while the rear wheel finishes the ramp, and the bike leaves
        // when the rear does.
        else if (this.lipSlope > 0.2 && v > 5 && groundF < -0.03 && groundF / dxz < -0.3) this.mode = 'rear';
      }
      // Square-edged hits (logs, cased landings).
      const hit = Math.max(this.mode !== 'rear' ? groundF : 0, groundR * 0.6);
      if (hit > 0.035 && hit / dxz > 1.15 && v > 1.5) {
        this.bumpAccum += hit;
        this.bumpTimer = 0.18;
        v *= Math.max(0.35, 1 - hit * 1.25);
        s.frontCompression = Math.min(1, s.frontCompression + hit * 2.4);
        this.cb.onBump?.(hit);
        if (this.bumpAccum > 0.31 && v > 4.2) {
          s.speed = v;
          this.triggerCrash(this.bumpAccum > 0.6 ? 'Cased it' : 'Front wheel stopped dead');
          return;
        }
      }
    }
    if (det) {
      v = this.meetDetail(dt, det, v, absV, dxz, contact, fwdX, fwdZ, rightX, rightZ, base, brakeDecel, envF, envR, gF.grip / SURFACE_PROPS[gF.surface].grip, gR.grip / SURFACE_PROPS[gR.surface].grip);
      if (s.crashed) return;
    }
    this.prevHF = hF;
    this.prevHR = hR;
    this.prevEnvF = envF;
    this.prevEnvR = envR;
    this.prevValid = true;

    // ---- pitch: both wheels down, or balancing on one -----------------------------------------
    const back = -s.weightShift; // +1 = hips fully behind the saddle
    const wantsBack = input.pitch > 0.15;
    let brakeTorque = brakeDecel;

    const rearAlpha = (p: number, w: number, hanging: boolean): number => {
      const phi = PHI0 + SHIFT * back;
      let a = -AG * Math.cos(phi + p);
      const lift = p - newBase;
      if (wantsBack && !hanging) {
        // The pull that gets the front wheel up: aims for a lift *rate*, so a tap is a small lift
        // and a hold floats the wheel up to the balance point instead of flinging it over.
        const wantRate = 2.4 * input.pitch * spec.agility * (1 - smooth(0.04, 0.34, lift));
        a += clamp(13 * (wantRate - w), 0, 30);
        // Small automatic hip corrections: strong at first, fading as the manual goes on.
        const auth = 4.2 * Math.exp(-s.manualTime / 3.4) * (spec.stability / 1.2);
        a += clamp(-15 * (phi + p - Math.PI / 2) - 4.5 * w, -auth, auth);
        const wob = 0.4 + Math.min(2.4, s.manualTime * 0.3);
        a += wob * (Math.sin(this.wobblePhase * 2.3) + 0.6 * Math.sin(this.wobblePhase * 5.1 + 1.3));
      }
      if (input.throttle > 0.1 && v < spinOutOf(spec) && lift < 0.9 && wantsBack) a += 3.5 * input.throttle;
      a -= 45 * input.brake;
      if (hanging) a += 0.92 * smooth(1.5, 6.5, v) * AG * Math.cos(phi + p);
      return a - 3.0 * w;
    };
    // Pivoting on the front wheel. q = how far the rear has lifted off the ground line. The
    // rider's mass sits at angle phi above that line seen from the front contact patch (the tip
    // ratio above is its cotangent): braking force tips it forward, weight holds it down.
    const frontPress = Math.max(0.3, Math.min(1.3, loadNow)) * Math.cos(newBase);
    const frontPhi = Math.atan(1 / Math.max(0.25, tipBase(spec) + TIP_SHIFT * -s.weightShift - TIP_SLOPE * Math.max(0, -Math.tan(newBase))));
    const frontAlpha = (q: number, w: number): number => {
      let a = AG * ((brakeTorque / (GRAVITY * frontPress)) * Math.sin(frontPhi + q) - Math.cos(frontPhi + q)) - 3.2 * w;
      if (input.pitch < -0.15) {
        const auth = 6.5 * Math.exp(-s.stoppieTime / 3.5);
        a += clamp(-14 * (frontPhi + q - (Math.PI / 2 - 0.14)) - 4 * w, -auth, auth);
      }
      if (v < 1.1) a -= 12;
      return a;
    };
    // True when the front wheel is over a void (drop edge, gap) rather than lifted by the rider.
    const frontHanging = hR + Math.tan(this.travel) * wb - hF > 0.32;

    if (this.mode === 'both') {
      s.pitch = newBase;
      this.pitchVel = 0;
      if (contact && v > 1.8) {
        // (Not on the brakes: braking plants the front wheel, and hips back is how a steep face is braked.)
        if (wantsBack && !input.hopHeld && !frontHanging && input.brake < 0.15 && rearAlpha(newBase, 0, false) > 0) {
          this.mode = 'rear';
        } else if (input.brake > 0.25 && v > 2.6 && brakeDecel > tipForce && frontAlpha(0, 0) > 0) {
          // More braking than the rider's weight can hold down: the rear wheel comes up.
          this.mode = 'front';
        }
      }
    }

    if (this.mode === 'rear') {
      this.wobblePhase += dt * (1 + s.manualTime * 0.1);
      const hanging = frontHanging;
      this.pitchVel += rearAlpha(s.pitch, this.pitchVel, hanging) * dt;
      s.pitch += this.pitchVel * dt;
      if (s.pitch <= newBase) {
        // Front wheel comes back down.
        if (this.pitchVel < -1.5) s.frontCompression = Math.min(1, s.frontCompression + -this.pitchVel * 0.12);
        s.pitch = newBase;
        this.pitchVel = 0;
        this.mode = 'both';
      } else if (s.pitch - newBase > LOOP_LIMIT && !hanging) {
        s.speed = v;
        this.triggerCrash('Looped out');
        return;
      } else if (v < 1.2 && !hanging) {
        this.pitchVel -= 14 * dt;
      }
    } else if (this.mode === 'front') {
      // Easing the lever as the rear rises is what holds a stoppie; a panic grab gets no such grace.
      if (input.pitch < -0.15 || tune.brakeHelp) brakeTorque *= 1 - 0.9 * smooth(0.28, 0.56, newBase - s.pitch);
      const aq = frontAlpha(newBase - s.pitch, -this.pitchVel);
      this.pitchVel -= aq * dt;
      s.pitch += this.pitchVel * dt;
      if (s.pitch >= newBase) {
        if (this.pitchVel > 1.5) s.rearCompression = Math.min(1, s.rearCompression + this.pitchVel * 0.12);
        s.pitch = newBase;
        this.pitchVel = 0;
        this.mode = 'both';
      } else if (newBase - s.pitch > OTB_LIMIT) {
        s.speed = v;
        this.triggerCrash('Over the bars');
        return;
      }
    }
    s.pitchVel = this.pitchVel;
    s.groundPitch = newBase;
    // With one wheel off the ground the bike rolls along whatever is under the other one.
    // (Measured over the ground just behind that wheel, so an edge ahead cannot fool it.)
    let travelNext = newBase;
    if (this.mode === 'rear') {
      const hb = world.sampleGround(s.x - fwdX * (halfWB + 0.35), s.z - fwdZ * (halfWB + 0.35), probeY).height;
      travelNext = Math.atan2(hR - hb, 0.35);
    } else if (this.mode === 'front') {
      const hb = world.sampleGround(s.x + fwdX * (halfWB - 0.35), s.z + fwdZ * (halfWB - 0.35), probeY).height;
      travelNext = Math.atan2(hF - hb, 0.35);
    }

    // ---- manual / stoppie bookkeeping ---------------------------------------------------------
    const lifted = s.pitch - newBase;
    const manualNow = this.mode === 'rear' && lifted > 0.1 && contact && !frontHanging;
    if (manualNow) {
      s.manualActive = true;
      s.manualTime += dt;
      s.manualDist += Math.abs(v) * dt;
    } else if (s.manualActive && (this.mode !== 'rear' || lifted < 0.04)) {
      if (s.manualTime >= 0.6) this.cb.onManualComplete(s.manualTime, s.manualDist);
      s.manualActive = false;
      s.manualTime = 0;
      s.manualDist = 0;
    }
    const stoppieNow = this.mode === 'front' && -lifted > 0.1 && contact;
    if (stoppieNow) {
      s.stoppieActive = true;
      s.stoppieTime += dt;
      this.stoppieGrace = 0.12;
    } else if (s.stoppieActive) {
      this.stoppieGrace -= dt;
      if (this.stoppieGrace <= 0) {
        if (s.stoppieTime >= 0.45) this.cb.onStoppieComplete(s.stoppieTime);
        s.stoppieActive = false;
        s.stoppieTime = 0;
      }
    }
    // Balance read-out for the HUD: 0 = wheel down, 1 = sweet spot, ~3 = going over.
    if (this.mode === 'rear' && !frontHanging) s.balance = lifted / (Math.PI / 2 - PHI0 - SHIFT - newBase);
    else if (this.mode === 'front') s.balance = lifted / 0.5;
    else s.balance += (0 - s.balance) * Math.min(1, dt * 12);

    // ---- vertical: sprung mass riding on the wheels (one-way contact) ----------------------------
    const sp = Math.sin(s.pitch) * halfWB;
    const support = this.mode === 'both' ? (hF + hR) * 0.5 : this.mode === 'rear' ? hR + sp : hF - sp;
    // The damping sees how fast the ground moves the wheels. A rock or root moves them far faster than
    // any ramp, and a real damper blows off at those shaft speeds: it passes on the ground's motion only.
    const onRocks = this.mode === 'both' ? (envF + envR) * 0.5 : this.mode === 'rear' ? envR : envF;
    const rate = this.supportValid ? clamp((support - onRocks - this.prevSupport) / dt, -60, 60) : s.vy;
    this.prevSupport = support - onRocks;
    this.supportValid = true;
    let compress = support - this.ext;
    let force = 0;
    if (compress > 0) {
      force = SPRING_K * compress + (s.vy > rate ? SPRING_C_REB : SPRING_C) * (rate - s.vy);
      if (force < 0) force = 0;
      if (force > GRAVITY * 9) force = GRAVITY * 9;
    }
    s.vy += (force - GRAVITY) * dt;
    this.ext += s.vy * dt;
    compress = support - this.ext;
    if (compress > TRAVEL) {
      // Bottomed out: the ground wins.
      this.ext = support - TRAVEL;
      // A square edge can only kick the chassis so hard before something else gives.
      if (s.vy < rate) s.vy = Math.min(rate, s.vy + 2.2);
      compress = TRAVEL;
      force = Math.max(force, GRAVITY * 3);
    }
    // Topped out on a face that keeps rising ahead (a jump's ramp, just after the transition has
    // loaded the bike): left alone, the rebound would lift the wheels a few centimetres off the ramp
    // and the ramp would catch the rear wheel again a tenth of a second later, so the bike took off
    // early and then again off the lip. The rebound damping and the rider's legs keep the wheels on
    // the ramp instead: the bike follows it to the lip and leaves from there, once. (A rebound still
    // under way at the lip itself is not caught: it leaves with the lip, as a little extra pop.)
    let pinned = false;
    if (compress < 0 && this.travel > FACE_SLOPE && absV > 2 && this.rampCatches(world, fwdX, fwdZ, halfWB)) {
      this.ext = support;
      // With both wheels on the face the chassis rises no faster than the ground under it. Pivoting
      // on the rear wheel over the top of the lip it keeps the rise it has (the bike is rotating over
      // that wheel, which the support line of one wheel does not see).
      if (this.mode === 'both' && s.vy > rate) s.vy = rate;
      compress = 0;
      pinned = true;
    }
    this.load += (force / GRAVITY - this.load) * Math.min(1, dt * 26);
    if (compress < -0.015) this.noContact += dt;
    else this.noContact = 0;
    // Only ground that is actually carrying the bike can redirect it; a face falling away cannot.
    if (compress > 0 || pinned) {
      this.travel = travelNext;
      // (A wheel climbing a rock or a root pitches the bike up too: that is not a jump's lip.)
      if (travelNext > 0.16 && !(det && (envF > 0.003 || envR > 0.003))) {
        this.lipSlope = Math.max(this.lipSlope, travelNext);
        this.lipSlopeTimer = 0.09;
      } else if (this.lipSlopeTimer > 0) {
        this.lipSlopeTimer -= dt;
        if (this.lipSlopeTimer <= 0) this.lipSlope = 0;
      }
    } else if (this.lipSlopeTimer > 0) {
      this.lipSlopeTimer -= dt;
      if (this.lipSlopeTimer <= 0) this.lipSlope = 0;
    }
    s.y = Math.max(support, this.ext);
    s.speed = v;
    const travelUse = clamp(compress / TRAVEL, 0, 1);

    // ---- bunny hop -------------------------------------------------------------------------------
    const crouchTarget = input.hopHeld ? 0.35 + input.hopCharge * 0.65 : input.pumpHeld ? 0.6 : 0;
    s.crouchAmount += (crouchTarget - s.crouchAmount) * Math.min(1, dt * 16);
    if (input.hopJustReleased && this.hopLock <= 0 && this.noContact < 0.09) {
      // (Scaled so a hop reaches the height it always did, now that gravity is 9.81.)
      const pop = spec.hopPower * (0.283 + 0.239 * input.hopCharge);
      const rising = Math.max(s.vy, rate, 0);
      s.vy = Math.max(pop, rising + pop * 0.45);
      this.ext = Math.max(this.ext, support) + 0.02;
      s.y = this.ext;
      this.pitchVel = 0.9;
      this.hopLock = 0.3;
      this.cb.onHop(input.hopCharge);
      this.beginAir(true);
      return;
    }

    // ---- leave the ground once the wheels have truly unloaded --------------------------------
    const leavingLip = this.lipSlope > 0.2 && v > 5.0 && compress < -0.045;
    if (leavingLip || compress < -0.12 || this.noContact > 0.075) {
      if (!leavingLip && this.lipSlope <= 0.2) this.lipSlope = 0;
      this.beginAir(false);
      return;
    }

    // ---- suspension & body ----------------------------------------------------------------------
    s.suspensionVel = clamp(this.load - 1, -1, 3);
    const rock = gC.surface === 'rock' ? Math.abs(Math.sin(s.x * 2.7 + s.z * 2.3)) * 0.14 * smooth(1, 6, absV) : 0;
    const dive = brakeDecel * 0.035;
    let fTarget = 0.06 + travelUse * 0.82 + s.crouchAmount * 0.25 + dive + rock;
    let rTarget = 0.08 + travelUse * 0.84 + s.crouchAmount * 0.27 - dive * 0.4 + rock;
    if (this.mode === 'rear') {
      fTarget = 0.02;
      rTarget += 0.2;
    } else if (this.mode === 'front') {
      rTarget = 0.02;
      fTarget += 0.28;
    }
    s.frontCompression += (clamp(fTarget, 0, 1) - s.frontCompression) * Math.min(1, dt * 24);
    s.rearCompression += (clamp(rTarget, 0, 1) - s.rearCompression) * Math.min(1, dt * 24);

    const aLat = this.yawRate * v;
    const leanTarget = clamp(-Math.atan2(aLat, GRAVITY) * 0.9 + s.groundRoll * 0.55 - s.leanAngle * 0.18, -0.82, 0.82);
    s.roll += (leanTarget - s.roll) * Math.min(1, dt * 7.5);
    if (this.styleBrush > 0) {
      // A wheel brushing the lip on the way off: the jump, and the whip in it, carry on.
      this.styleBrush -= dt;
      this.styleCarry += dt;
    } else {
      s.whipAngle *= Math.exp(-12 * dt);
      this.whipVel = 0;
      s.tabletopAmount *= Math.exp(-12 * dt);
      this.styleCarry = 0;
    }
    s.noHandAmount *= Math.exp(-14 * dt);

    s.frontGrounded = this.mode !== 'rear';
    s.rearGrounded = this.mode !== 'front';
    s.pivotMode = this.mode === 'rear' ? 'rear' : this.mode === 'front' ? 'front' : 'center';
    s.airTime = 0;

    // Mud spray.
    if (gC.surface === 'mud' && absV > 3) {
      s.mudSplashIntensity = Math.min(1, absV / 12);
      s.mudVisorAmount = Math.min(1, s.mudVisorAmount + dt * 0.2 * s.mudSplashIntensity);
    } else {
      s.mudSplashIntensity = 0;
    }
  }

  /**
   * Rocks and roots under the tyres (src/world/TrailDetail.ts). Each wheel rolls on its envelope over
   * them (sampled in stepGround). When a wheel starts up a new edge it is an impact: square on, it costs
   * the bike the wheel's share of its weight times the speed the wheel drives into the edge, and at
   * the front a big enough hit stops the wheel dead; off centre, it turns the wheel aside. On a flank
   * (a rock's side, a root crossed at a shallow angle) the wheel is pushed sideways, harder on wet roots.
   * Returns the speed after any hit.
   */
  private meetDetail(
    dt: number,
    det: TrailDetail,
    v: number,
    absV: number,
    dxz: number,
    contact: boolean,
    fwdX: number,
    fwdZ: number,
    rightX: number,
    rightZ: number,
    base: number,
    brakeDecel: number,
    envF: number,
    envR: number,
    dryF: number,
    dryR: number
  ): number {
    const s = this.state;
    const spec = this.spec;
    const tune = this.tune;
    const halfWB = spec.wheelbase * 0.5;
    const R = spec.wheelRadius;
    const sl = Math.tan(base);
    const xF = s.x + fwdX * halfWB;
    const zF = s.z + fwdZ * halfWB;
    const xR = s.x - fwdX * halfWB;
    const zR = s.z - fwdZ * halfWB;
    this.frontLight = this.mode === 'rear' ? 0 : this.frontLight + dt;
    if (!(this.prevValid && dxz > 1e-4 && contact)) {
      // Just put down (a landing, a skip off a rock): an edge still being climbed next step is a hit.
      this.climbF = false;
      this.climbR = false;
      return v;
    }
    // Who carries the weight: hips back unload the front wheel; braking and a steep face load it.
    const back = -s.weightShift;
    let loadF = clamp(0.5 - 0.24 * back + 0.4 * clamp(brakeDecel / GRAVITY, 0, 1) + 0.25 * Math.max(0, -Math.sin(base)), 0.1, 0.9);
    if (this.mode === 'rear') loadF = 0;
    else if (this.mode === 'front') loadF = 1;
    const loads = [loadF, 1 - loadF];
    const harsh = harshnessOf(spec);
    const slopeAcross = (x: number, z: number): number =>
      (det.envelope(x + rightX * 0.06, z + rightZ * 0.06, fwdX, fwdZ, sl, R, this.envT).h - det.envelope(x - rightX * 0.06, z - rightZ * 0.06, fwdX, fwdZ, sl, R, this.envT).h) / 0.12;

    let pushF = 0;
    let pushR = 0;
    for (let w = 0; w < 2; w++) {
      const front = w === 0;
      const x = front ? xF : xR;
      const z = front ? zF : zR;
      const env = front ? envF : envR;
      const prev = front ? this.prevEnvF : this.prevEnvR;
      const load = loads[w];
      const kind = (front ? this.envF : this.envR).kind ?? 'rock';
      const climb = env - prev;
      const wasClimbing = front ? this.climbF : this.climbR;
      const climbing = climb > 0.003 || (wasClimbing && climb > 0.0005);
      if (front) this.climbF = climbing;
      else this.climbR = climbing;
      if (load <= 0.02 || env < 0.003) continue;
      const gf = climb / Math.max(0.03, dxz);
      const gl = slopeAcross(x, z);
      // A flank pushes the wheel down its slope, across the bike.
      const wet = kind === 'root' ? 1 + WET_ROOT * (1 - Math.min(1, front ? dryF : dryR)) : 1;
      const push = (-GRAVITY * load * FLANK_PUSH * tune.rockKnock * wet * gl) / Math.sqrt(1 + gf * gf + gl * gl);
      if (front) pushF = push;
      else pushR = push;

      if (!climbing || wasClimbing) continue;
      // ---- a new edge: how tall it is, from where the tyre rolls now to the top of what it has met ----
      const H = det.topAhead(x, z, fwdX, fwdZ, R) - prev;
      // The front's fork and the rider's arms, or the rider's legs behind (more so just after the
      // front was lifted over it), swallow part of it.
      const soak = front ? EDGE_SOAK : EDGE_SOAK + 0.02 + (this.frontLight < 0.6 ? 0.05 : 0);
      const hEff = H * (0.55 + 0.45 * harsh) - soak;
      if (hEff <= 0) continue;
      const c = clamp((R - hEff) / R, 0, 1);
      const bite = 1 - c;
      // Square on, or a flank that turns the wheel aside: which way the edge the tyre has met faces.
      const ahead = (det.envelope(x + fwdX * 0.06, z + fwdZ * 0.06, fwdX, fwdZ, sl, R, this.envT).h - det.envelope(x - fwdX * 0.06, z - fwdZ * 0.06, fwdX, fwdZ, sl, R, this.envT).h) / 0.12;
      const gn = Math.hypot(Math.max(0, ahead), gl) || 1;
      const head = Math.max(0, ahead) / gn;
      const across = gl / gn;
      const into = absV * bite * head * head;
      const impact = into * load;
      if (front && impact > tune.rockStop && absV > 2.5) {
        s.speed = v;
        this.triggerCrash('Front wheel stopped dead');
        return v;
      }
      const loss = Math.min(Math.abs(v), impact * EDGE_BITE * tune.rockBite * (front ? 1 : EDGE_REAR * (this.frontLight < 0.6 ? 0.4 : 1)));
      v -= Math.sign(v) * loss;
      // Off centre: a flank rising to the right throws the wheel left (and the other way round).
      const aside = absV * bite * head * across * load * EDGE_KNOCK * tune.rockKnock;
      this.yawRate += ((front ? 1 : -0.6) * aside) / spec.wheelbase;
      this.slip -= aside * 0.35;
      if (kind === 'root') {
        // A root met at a shallow angle does not let the tyre climb it square: the wheel skates along
        // it, turned toward the root's line. The bigger and wetter the root, the further.
        const angle = Math.atan2(head, Math.abs(across));
        const dry = Math.min(1, front ? dryF : dryR);
        const slick = clamp(0.3 + 1.75 * (1 - dry), 0.3, 1);
        const turn = angle * clamp(1 - angle / ROOT_GLANCE, 0, 1) * clamp(hEff / 0.05, 0, 1) * slick * tune.rockKnock;
        const kick = absV * Math.sin(turn) * Math.sign(across);
        this.yawRate += ((front ? 1 : -0.6) * kick) / spec.wheelbase;
        this.slip -= kick * (front ? 0.5 : 0.3);
      }
      if (front) s.frontCompression = Math.min(1, s.frontCompression + hEff * 3);
      else s.rearCompression = Math.min(1, s.rearCompression + hEff * 3);
      this.cb.onBump?.(H);
      this.cb.onEdge?.({ wheel: front ? 'front' : 'rear', kind, height: H, loss });
    }
    if (pushF !== 0 || pushR !== 0) {
      this.slip += (pushF + pushR) * dt;
      this.yawRate -= ((pushF - pushR) / (0.6 * spec.wheelbase)) * dt;
    }
    return v;
  }

  // ===========================================================================================
  // AIR
  // ===========================================================================================
  private beginAir(fromHop: boolean): void {
    const s = this.state;
    if (s.manualActive && s.manualTime >= 0.6) this.cb.onManualComplete(s.manualTime, s.manualDist);
    if (s.stoppieActive && s.stoppieTime >= 0.45) this.cb.onStoppieComplete(s.stoppieTime);
    s.manualActive = false;
    s.manualTime = 0;
    s.manualDist = 0;
    s.stoppieActive = false;
    s.stoppieTime = 0;

    // Preserve true tangent launch pop off sculpted jump lips so suspension sag never eats the jump.
    this.airFromLip = !fromHop && this.lipSlope > 0.2;
    if (!fromHop && this.lipSlope > 0.2 && s.speed > 5.0) {
      const lipVy = s.speed * Math.sin(this.lipSlope) * 1.02;
      if (s.vy < lipVy) s.vy = lipVy;
    }
    this.lipSlope = 0;
    this.lipSlopeTimer = 0;

    // Horizontal velocity is whatever the ground step last produced.
    // Switch the reference point from the wheelbase midpoint to "under the centre of mass" so
    // rotation in the air happens about the rider, not the tyres.
    const hc = comHeight(this.spec);
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    s.x -= Math.sin(s.yaw) * hc * sp;
    s.z -= Math.cos(s.yaw) * hc * sp;
    s.y -= hc * (1 - cp);

    s.grounded = false;
    s.frontGrounded = false;
    s.rearGrounded = false;
    s.pivotMode = 'center';
    s.skidding = false;
    s.pumping = false;
    s.sliding = 0;
    s.mudSplashIntensity = 0;
    s.airTime = 0;
    s.airPeakHeight = 0;
    s.flipAccumulator = 0;
    s.spinAccumulator = 0;
    s.spinAngle = 0;
    this.spinVel = 0;
    this.spinDir = 0;
    this.spinHold = 0;
    // Steering and leaning through a corner must not turn into a spin if the bike leaves the ground
    // mid-turn. Throwing it just before the lip is fine; having held it for a while is cornering.
    this.spinNeedRelease = this.spinKeysTime > 0.35;
    this.spinsThisAir = 0;
    this.noHandTime = 0;
    this.noHandAwarded = false;
    this.flipCommitted = false;
    s.balance = 0;
    this.airStartY = s.y;
    this.airMaxY = s.y;
    this.airFromHop = fromHop;
    this.supportValid = false;
    this.landSlope = s.groundPitch;
    this.barspinDoneInAir = false;
    this.barspinBuffer = 0;
    // Whip set-up: the lean held into the lip (leanAngle remembers the last tenths of a second) and
    // the carve across it. The bike leaves the ground already turning a little.
    // (Off again straight after a wheel brushed the lip: still the same jump, set-up and swing kept.)
    this.flightAge = 0;
    if (this.styleBrush > 0 && !fromHop) {
      this.styleBrush = 0;
      // The bike was still on the lip until now, so what the rider did there still sets it up.
      const again = Style.whipSetupAtLip(s.leanAngle, (this.yawRate * s.speed) / GRAVITY);
      if (Math.abs(again) > Math.abs(this.whipSetup)) this.whipSetup = again;
    } else {
      this.styleBrush = 0;
      this.styleCarry = 0;
      this.whipSetup = Style.whipSetupAtLip(s.leanAngle, (this.yawRate * s.speed) / GRAVITY);
      this.whipPeak = 0;
      this.whipVel = fromHop ? 0 : Style.whipKick(this.whipSetup);
      this.tabletopPeak = 0;
      this.tabletopVel = 0;
    }
    this.mode = 'both';
    this.prevValid = false;
    this.load = 0;
    // (In the air the front is light: a rock under the rear just after landing is ridden over.)
    this.frontLight = 0;
    // Nothing rough reaches the rider in the air, and the landing is felt afresh (the edge of a drop
    // or a lip must not carry over and knock the bike about after a clean touchdown).
    this.rough = 0;
    this.meanF = 0;
    this.meanR = 0;
    s.rough = 0;
  }

  private stepAir(dt: number, input: InputState, world: WorldData, whipPressed: boolean): void {
    const s = this.state;
    const spec = this.spec;
    const halfWB = spec.wheelbase * 0.5;
    const hc = comHeight(spec);

    s.airTime += dt;
    s.vy -= GRAVITY * dt;
    // Air drag on the whole flight path (the same drag the bike has on the ground).
    const dragK = 1 / (1 + airDragOf(spec) * Math.hypot(s.vx, s.vy, s.vz) * dt);
    s.vx *= dragK;
    s.vy *= dragK;
    s.vz *= dragK;
    // Riding conditions: the wind pushes bike and rider in the air (absent in calm air).
    const wind = world.wind;
    if (wind) {
      wind.sample(s.x, s.z, s.trailS);
      // Full push across the flight line, a gentler one along it (a headwind shortens a jump, never ruins it).
      const vl = Math.hypot(s.vx, s.vz);
      const ax = vl > 0.5 ? s.vx / vl : 0;
      const az = vl > 0.5 ? s.vz / vl : 0;
      const along = (wind.wx * ax + wind.wz * az) * (1 - AIR_WIND_ALONG);
      s.vx += (wind.wx - along * ax) * AIR_WIND_K * dt;
      s.vz += (wind.wz - along * az) * AIR_WIND_K * dt;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    const vh = Math.hypot(s.vx, s.vz);
    s.speed = vh;
    s.pedalCadence += (0 - s.pedalCadence) * Math.min(1, dt * 8);

    s.frontCompression += (0.04 - s.frontCompression) * Math.min(1, dt * 9);
    s.rearCompression += (0.04 - s.rearCompression) * Math.min(1, dt * 9);
    s.crouchAmount += ((input.hopHeld ? 0.4 : 0) - s.crouchAmount) * Math.min(1, dt * 8);

    // ---- rotation -------------------------------------------------------------------------------
    // Flips need room. On a small air (a hop, a roller) leaning only tilts the bike a little, so a
    // manual held over a log comes down on the back wheel instead of going over backwards.
    const fallTime = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * GRAVITY * Math.max(0, s.y - s.groundHeightBelow)))) / GRAVITY;
    if (s.airTime + fallTime > (this.airFromHop ? 1.0 : 0.5)) this.flipCommitted = true;
    if (Math.abs(input.pitch) > 0.08 && this.flipCommitted) {
      const rate = 7.0 * spec.agility;
      this.pitchVel += (input.pitch * rate - this.pitchVel) * Math.min(1, dt * 9);
    } else if (Math.abs(input.pitch) > 0.08) {
      const err = wrapPi(this.landSlope * 0.8 + input.pitch * 0.4 - s.pitch);
      this.pitchVel += (clamp(err * 6, -3.2, 3.2) - this.pitchVel) * Math.min(1, dt * 7);
    } else {
      // Hands off: the rider matches the bike to the ground coming up underneath (with a little of
      // the flight path mixed in), so a jump taken at the right speed lands itself.
      const path = clamp(Math.atan2(s.vy, Math.max(2, vh)) * 0.3, -0.3, 0.3);
      const err = wrapPi(this.landSlope * 0.8 + path - s.pitch);
      const upright = Math.abs(err) < 1.25;
      const target = upright ? clamp(err * 5.5, -3.2, 3.2) : 0;
      this.pitchVel += (target - this.pitchVel) * Math.min(1, dt * (upright ? 6 : 1.2));
    }
    const dPitch = this.pitchVel * dt;
    s.pitch += dPitch;
    s.pitchVel = this.pitchVel;
    s.flipAccumulator += dPitch;
    if (s.flipAccumulator > Math.PI * 1.7) {
      s.flipAccumulator -= Math.PI * 2;
      this.cb.onTrick('BACKFLIP', 650, '#f43f5e');
    } else if (s.flipAccumulator < -Math.PI * 1.7) {
      s.flipAccumulator += Math.PI * 2;
      this.cb.onTrick('FRONTFLIP', 700, '#fb7185');
    }

    // Small heading trim; the flight path itself cannot change.
    const spinning = this.spinDir !== 0 || this.spinHold > 0;
    this.yawRate += ((spinning ? 0 : input.steer * 0.15) - this.yawRate) * Math.min(1, dt * 6);
    s.yaw += this.yawRate * dt;
    // The bars are light in the air: steering turns them well round (they swing a whip, below).
    s.steerAngle += (Style.barTurn(input.steer) * Style.AIR_BAR_LOCK - s.steerAngle) * Math.min(1, dt * 14);

    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);
    const gBelow = world.sampleGround(s.x, s.z, s.y + 0.5);
    s.groundHeightBelow = gBelow.height;
    s.trailS = gBelow.trailS;
    const above = s.y - gBelow.height;
    if (above > s.airPeakHeight) s.airPeakHeight = above;
    // Slope of the ground a little ahead of the bike, along its heading: where it will come down.
    const gAhead = world.sampleGround(s.x + s.vx * 0.22, s.z + s.vz * 0.22, s.y + 0.5);
    const slopeAhead = Math.atan(-(gAhead.nx * fx + gAhead.nz * fz) / Math.max(0.3, gAhead.ny));
    this.landSlope += (clamp(slopeAhead, -0.7, 0.5) - this.landSlope) * Math.min(1, dt * 9);
    if (s.y > this.airMaxY) this.airMaxY = s.y;

    // ---- style: whips, tabletops & 360 spins -----------------------------------------------------
    // Time until touchdown, measured against the actual landing ground ahead (not the table deck
    // directly under the wheels): it is what the rider sees and times the move to.
    // The flight is ballistic, so the answer found at take-off holds: it is looked up again every few steps.
    if (this.flightAge <= 0 || s.airTime > this.flightEnd - 0.03) {
      this.flightEnd = s.airTime + this.timeToGround(world);
      this.flightAge = 8;
    } else {
      this.flightAge -= 1;
    }
    const airLeft = Math.max(0, this.flightEnd - s.airTime);
    // Whips and tabletops are timed from the first lift-off, through a wheel brushing the lip.
    const styleT = s.airTime + this.styleCarry;
    const totalFlight = Math.max(this.flightEnd, s.airTime) + this.styleCarry;

    // Spins: pump (Shift, LB: it does nothing else in the air) with a full lean, held, when there is
    // plenty of air. Steering and leaning the same way is a whip with the bars, never a spin.
    const spinKeys = input.pumpHeld && Math.abs(input.lean) > 0.68;
    const wantSpin = spinKeys && s.airTime > 0.04;
    this.spinHold = wantSpin ? this.spinHold + dt : 0;
    if (!spinKeys) this.spinNeedRelease = false;
    if (this.spinDir === 0 && !this.spinNeedRelease && this.spinHold > 0.09) {
      if (airLeft > (Math.PI * 2 * 1.14) / (9.4 * spec.agility)) this.spinDir = Math.sign(input.lean);
    }
    if (this.spinDir !== 0) {
      const TAU = Math.PI * 2;
      const rate = 9.4 * spec.agility;
      const turns = (s.spinAngle * this.spinDir) / TAU;
      const remaining = (Math.floor(turns + 1e-4) + 1 - turns) * TAU;
      const target = clamp(remaining * 16, 3.2, rate);
      this.spinVel += (target - this.spinVel) * Math.min(1, dt * 22);
      const stepAngle = this.spinVel * dt;
      if (stepAngle >= remaining) {
        s.spinAngle = 0;
        this.spinVel = 0;
        this.spinDir = 0;
        this.spinNeedRelease = true;
        this.spinsThisAir += 1;
        this.awardSpin();
      } else {
        s.spinAngle += this.spinDir * stepAngle;
      }
    }
    // Whip (src/bike/whipStyle.ts): the bike's sideways swing has inertia. Lean throws it (a fresh
    // press kicks at once), the bars turned the same way swing it further and quicker, turned against
    // it they straighten it. A set-up on the lip makes it bigger. It builds through the first half of
    // the flight, as far as this flight leaves time to bring back, and it comes back at the rate legs
    // can pull it: holding the lean holds the bike out (and lands it sideways), letting go by the top
    // of the arc brings it straight in time. Holding pump turns the lean into a spin instead.
    // The Easy rider starts pulling a held whip back by reflex just before touchdown; nobody else does.
    const styleReflex = this.level === 'easy' ? 1 : 0;
    const whipLean = this.spinDir !== 0 || input.pumpHeld ? 0 : clamp(input.lean, -1, 1);
    this.whipSetup = Style.whipSetupInAir(this.whipSetup, whipLean, styleT, dt);
    {
      // The bars count for the side being leaned to, or once let go, the side the bike is out to.
      const whipDir = Math.abs(whipLean) > 0.1 ? Math.sign(whipLean) : Math.abs(s.whipAngle) > 0.15 ? Math.sign(s.whipAngle) : 0;
      const bars = Style.barsWith(input.steer, whipDir);
      // (Not mid-spin, and not to snap one back: pressing the other way is the legs' pull, in stepWhip.)
      if (whipPressed && whipDir === Math.sign(whipLean) && whipDir !== 0 && (whipLean * s.whipAngle >= 0 || Math.abs(s.whipAngle) < 0.15)) {
        this.whipVel = Style.whipPress(this.whipVel, whipLean, styleT, bars, spec.agility);
      }
      const goal = Style.whipGoal(whipLean, this.whipSetup, totalFlight, styleT, airLeft, styleReflex, bars);
      const w = Style.stepWhip(s.whipAngle, this.whipVel, dt, goal, styleT, totalFlight, spec.agility, bars);
      s.whipAngle = w.value;
      this.whipVel = w.vel;
      if (Math.abs(s.whipAngle) > Math.abs(this.whipPeak)) this.whipPeak = s.whipAngle;
    }

    // Yaw and roll go together: the bike lays over as it swings out, the lean leading a little.
    const rollTarget = this.spinDir !== 0 ? -s.leanAngle * 0.42 : Style.whipRoll(s.whipAngle, whipLean) - input.steer * 0.12;
    s.roll += (rollTarget - s.roll) * Math.min(1, dt * 10);

    // No-hander: let go of the bars for as long as you dare.
    const nhTarget = input.noHandHeld && above > 0.7 && s.airTime > 0.1 && !s.barspinActive ? 1 : 0;
    s.noHandAmount += (nhTarget - s.noHandAmount) * Math.min(1, dt * (nhTarget ? 11 : 14));
    if (s.noHandAmount > 0.7) {
      this.noHandTime += dt;
      if (!this.noHandAwarded && this.noHandTime > 0.28) {
        this.noHandAwarded = true;
        this.cb.onTrick('NO-HANDER', 380, '#c084fc');
      }
    }

    if (input.barspinPressed) this.barspinBuffer = 0.3;
    else if (this.barspinBuffer > 0) this.barspinBuffer -= dt;
    if (this.barspinBuffer > 0 && !s.barspinActive && s.airTime > 0.06) {
      s.barspinActive = true;
      s.barspinAngle = 0;
      this.barspinBuffer = 0;
    }
    // Tabletop: laid flat and stood back up at the same human rate as a whip, with the same need
    // for room. Like the whip it is scored by the landing (bankStyle). It cannot be started close
    // to the ground, but one already laid over stays laid over while it is held, all the way down.
    {
      const ttHeld = input.tabletopHeld && (above > 0.5 || s.tabletopAmount > 0.08);
      const tt = Style.stepTabletop(s.tabletopAmount, this.tabletopVel, dt, ttHeld, styleT, totalFlight, airLeft, styleReflex);
      s.tabletopAmount = tt.value;
      this.tabletopVel = tt.vel;
      if (s.tabletopAmount > this.tabletopPeak) this.tabletopPeak = s.tabletopAmount;
    }

    if (this.hopLock > 0.12) return;

    // ---- touchdown: whichever wheel reaches the ground first ----------------------------------
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    const lift = hc * (1 - cp);
    const fOff = hc * sp + halfWB * cp;
    const rOff = hc * sp - halfWB * cp;
    const fY = s.y + lift + halfWB * sp;
    const rY = s.y + lift - halfWB * sp;
    const probe = Math.min(fY, rY) + 0.5;
    const hFw = world.sampleGround(s.x + fx * fOff, s.z + fz * fOff, probe).height;
    const hRw = world.sampleGround(s.x + fx * rOff, s.z + fz * rOff, probe).height;

    // Upside down and out of room: the rider's head finds the ground before a wheel does.
    if (cp < 0.2 && s.y + hc + cp * 0.8 < gBelow.height + 0.15) {
      this.triggerCrash('Landed on your head');
      return;
    }
    if (fY > hFw && rY > hRw) return;
    // Just left a lip: the rear wheel is still skimming it. That is not a landing.
    if (s.airTime < 0.1 && s.vy > -2.5) return;
    if (cp < 0.1) {
      this.triggerCrash('Landed upside down');
      return;
    }
    // One wheel down with the other over thin air (edge of a drop, lip of a gap): judge the landing
    // against the ground that wheel is actually on.
    const slopeBehind = (off: number, h: number): number =>
      Math.atan2(h - world.sampleGround(s.x + fx * (off - 0.35), s.z + fz * (off - 0.35), probe).height, 0.35);
    let single: 'rear' | 'front' | null = null;
    let singleSlope = 0;
    if (rY <= hRw && fY - hFw > 0.3) {
      single = 'rear';
      singleSlope = slopeBehind(rOff, hRw);
    } else if (fY <= hFw && rY - hRw > 0.3) {
      single = 'front';
      singleSlope = slopeBehind(fOff, hFw);
    }
    this.land(world, single, singleSlope);
  }

  private land(world: WorldData, single: 'rear' | 'front' | null, singleSlope: number): void {
    const s = this.state;
    const spec = this.spec;
    const wb = spec.wheelbase;
    const halfWB = wb * 0.5;
    const hc = comHeight(spec);

    s.pitch = wrapPi(s.pitch);
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);

    // Back to the wheelbase-midpoint reference.
    s.x += fx * hc * sp;
    s.z += fz * hc * sp;
    s.y += hc * (1 - cp);

    const hF = world.sampleGround(s.x + fx * halfWB, s.z + fz * halfWB, s.y + 0.6).height;
    const hR = world.sampleGround(s.x - fx * halfWB, s.z - fz * halfWB, s.y + 0.6).height;
    const chord = Math.atan2(hF - hR, wb);
    const base = single ? singleSlope : chord;
    const pitchErr = s.pitch - base;

    // Split the arrival velocity into "along the slope" (kept) and "into the slope" (absorbed).
    const vhFwd = s.vx * fx + s.vz * fz;
    const along = vhFwd * Math.cos(base) + s.vy * Math.sin(base);
    const into = vhFwd * Math.sin(base) - s.vy * Math.cos(base);
    this.slip = s.vx * -fz + s.vz * fx;

    const airTime = s.airTime;
    const peak = s.airPeakHeight;
    const dropH = this.airStartY - s.y;
    const real = airTime > 0.26;
    const stab = spec.stability;

    s.grounded = true;
    s.airTime = 0;
    s.groundPitch = chord;
    this.travel = base;
    this.noContact = 0;
    this.prevValid = false;
    this.hopLock = 0.12;
    s.speed = Math.max(0, along);
    // Keep most of the fall for the suspension to soak up; the slope has already taken its share.
    s.vy = Math.tan(base) * vhFwd - Math.min(into, 7.5) * Math.cos(base);
    this.supportValid = false;
    this.load = clamp(1 + into / 3.2, 1, 5);
    const spike = clamp(into / 11, 0, 1);
    s.frontCompression = Math.max(s.frontCompression, spike);
    s.rearCompression = Math.max(s.rearCompression, spike);
    s.flipAccumulator = 0;

    if (single === 'rear' || (!single && pitchErr > 0.07)) {
      this.mode = 'rear';
      this.pitchVel = Math.min(this.pitchVel, 0);
      s.y = hR + Math.sin(s.pitch) * halfWB;
    } else if (single === 'front' || (!single && pitchErr < -0.07)) {
      this.mode = 'front';
      this.pitchVel = Math.max(this.pitchVel, 0);
      s.y = hF - Math.sin(s.pitch) * halfWB;
    } else {
      this.mode = 'both';
      this.pitchVel = 0;
      s.pitch = base;
      s.y = (hF + hR) * 0.5;
    }
    s.pivotMode = this.mode === 'rear' ? 'rear' : this.mode === 'front' ? 'front' : 'center';
    this.ext = s.y;

    if (!real) {
      // A wheel clipped something straight after take-off: no landing to judge, but no spin either.
      s.spinAngle = 0;
      this.spinDir = 0;
      this.spinVel = 0;
      // A whip or tabletop carries on if the bike lifts off again at once (timed from the first lift-off).
      this.styleCarry += airTime;
      this.styleBrush = 0.2;
      return;
    }

    // ---- how did that go? ---------------------------------------------------------------------
    const tune = this.tune;
    const rise = this.airMaxY - this.airStartY;
    // (Only off an edge: a jump taken too slowly also barely rises, and casing it is not a drop.)
    const braced = tune.landDropEase > 0 && !this.airFromHop && !this.airFromLip ? 1 + tune.landDropEase * (1 - smooth(0.2, 0.6, rise)) : 1;
    const hardLimit = (tune.landHardBase + stab * tune.landHardStab) * braced;
    // `into` is what the slope did not take: next to nothing on a downslope that matches the flight
    // path, the whole fall on a flat deck or run-out, more than that into a face. Too much ends the
    // run. Short or long? Short of the landing, the ground ahead still falls away (the downslope
    // the bike did not reach); long, it does not.
    if (into > hardLimit) {
      const hA = world.sampleGround(s.x + fx * 2.5, s.z + fz * 2.5, s.y + 0.6).height;
      const hB = world.sampleGround(s.x + fx * 5.5, s.z + fz * 5.5, s.y + 0.6).height;
      const short = base > 0.3 || Math.atan2(hB - hA, 3) < base - 0.14;
      this.triggerCrash(short ? 'Cased it' : 'Landed too flat');
      return;
    }
    // Coming down on a face that rises ahead (the front of a landing, a step-up) is coming up short,
    // however the bike then goes down: tell the rider it was too slow.
    const onFace = base > 0.3;
    if (pitchErr < -(tune.landNoseDown + stab * 0.16) && into > 2.6) {
      this.triggerCrash(onFace ? 'Cased it' : 'Over the bars');
      return;
    }
    if (pitchErr > tune.landNoseUp + stab * 0.16 && into > 2.6) {
      this.triggerCrash(onFace ? 'Cased it' : 'Looped out');
      return;
    }
    // A spin that is not finished lands as sideways as it still is.
    const spinLeft = Math.abs(wrapPi(s.spinAngle));
    s.whipAngle = clamp(s.whipAngle + wrapPi(s.spinAngle), -1.65, 1.65);
    s.spinAngle = 0;
    this.spinDir = 0;
    this.spinVel = 0;
    this.whipVel = 0;
    // A whip or tabletop not brought back by touchdown: how far off the line of travel the wheels
    // still point, judged against the rider level's tolerance.
    const sideways = Style.styleSideways(s.whipAngle, s.tabletopAmount) + spinLeft * 0.4 + Math.abs(this.slip) / Math.max(4, along);
    // (It takes a real hit, real speed across the tyres or a bike still laid flat to throw the rider: a soft touch at walking pace does not.)
    const across = Math.abs(along) * Math.sin(Math.min(Math.PI / 2, Math.abs(s.whipAngle)));
    if (sideways > tune.landSideways && (into > 2.5 || across > 3.5 || s.tabletopAmount > 0.45)) {
      this.triggerCrash('Landed sideways');
      return;
    }
    // Short of a crash, wheels that land off line bite, scrub speed and kick the bike round.
    if (Math.abs(s.whipAngle) > 0.2) {
      const bite = Math.sin(Math.min(1.2, Math.abs(s.whipAngle)));
      s.speed *= 1 - 0.3 * bite * bite;
      this.yawRate += s.whipAngle * 0.6;
    }
    if (s.barspinActive || s.noHandAmount > 0.4) {
      this.triggerCrash('Hands not on the bars');
      return;
    }

    const isDrop = dropH > 1.2 && this.airMaxY - this.airStartY < 0.45 && !this.airFromHop;
    const absErr = Math.abs(pitchErr);
    // What the landing cost. Matching the downslope is free: all of the bike's speed carries on
    // down it. The harder the bike meets the ground, the more of its speed the hit takes (a cased
    // jump, a landing gone long onto the flat), and near the limit it is heavy: a bigger share of
    // speed gone and the bike knocked off line.
    const soft = tune.landSoft * hardLimit;
    if (into > soft) s.speed = Math.max(0, s.speed - tune.landScrub * (into - soft));
    const heavy = tune.landHeavyFrom < 1 ? clamp((into / hardLimit - tune.landHeavyFrom) / (1 - tune.landHeavyFrom), 0, 1) : 0;
    if (heavy > 0) s.speed *= 1 - tune.landHeavyLoss * heavy;
    if (heavy > 0) {
      // A landing that cost speed beyond the soft part (cased, or long to the flat) is not a clean
      // one: it does not bank the combo. Near the limit it knocks the bike off line as well.
      if (heavy > 0.3) this.yawRate += (this.knockRandom() - 0.5) * 1.2 * heavy;
      this.cb.onLanding('sketchy', into, peak, airTime, isDrop, heavy);
    } else if (absErr < 0.24 && sideways < 0.3 && into <= soft) {
      this.cb.onLanding('stomped', into, peak, airTime, isDrop, heavy);
    } else if (absErr < 0.5 && sideways < 0.5) {
      this.cb.onLanding('clean', into, peak, airTime, isDrop, heavy);
    } else {
      s.speed *= 0.8;
      this.yawRate += (this.knockRandom() - 0.5) * 1.2;
      this.cb.onLanding('sketchy', into, peak, airTime, isDrop, heavy);
    }
  }

  // ===========================================================================================
  private collideObstacles(world: WorldData): void {
    const s = this.state;
    const obs = world.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const ob = obs[i];
      const dx = s.x - ob.x;
      if (dx > 6 || dx < -6) continue;
      const dz = s.z - ob.z;
      if (dz > 6 || dz < -6) continue;
      if (s.y > ob.maxY || s.y + 1.5 < ob.minY) continue;
      const minDist = ob.radius + 0.36;
      const d2 = dx * dx + dz * dz;
      if (d2 >= minDist * minDist) continue;
      const dist = Math.sqrt(d2) || 0.01;
      const nx = dx / dist;
      const nz = dz / dist;
      const impact = -(s.vx * nx + s.vz * nz);
      if (impact > this.tune.obstacleCrash) {
        this.triggerCrash(`Hit ${ob.label}`);
        return;
      }
      s.x = ob.x + nx * minDist;
      s.z = ob.z + nz * minDist;
      if (impact > 0) {
        s.speed *= 0.6;
        this.slip *= 0.4;
      }
    }
  }

  private stepCrashed(dt: number, world: WorldData): void {
    const s = this.state;
    s.crashTimer += dt;
    const g = world.sampleGround(s.x, s.z, s.y + 0.6);
    s.vy -= GRAVITY * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.y += s.vy * dt;
    if (s.y <= g.height) {
      s.y = g.height;
      if (s.vy < 0) s.vy = 0;
      const k = Math.pow(0.08, dt);
      s.vx *= k;
      s.vz *= k;
    }
    s.speed = Math.hypot(s.vx, s.vz);
    s.pedalCadence = 0;
    s.sliding = 0;
    s.skidding = false;
    s.mudSplashIntensity = 0;
    s.balance = 0;
  }

  /**
   * Whips and tabletops are judged by how far they went (the peak of this air) and only count when
   * the bike was brought back and landed clean. Called just before the landing is reported, so the
   * trick joins the combo that landing banks.
   */
  private bankStyle(quality: 'stomped' | 'clean' | 'sketchy'): void {
    const peak = Math.abs(this.whipPeak);
    const table = this.tabletopPeak;
    this.whipPeak = 0;
    this.tabletopPeak = 0;
    if (quality === 'sketchy') return;
    // (Judged at touchdown: the whip angle still left is how far the bike was brought back.)
    const pts = Style.whipPoints(peak, this.state.whipAngle);
    if (pts > 0) this.cb.onTrick('WHIP', pts, '#38bdf8');
    if (pts > 0 && peak >= Style.WHIP_SCORE_BIG) this.cb.onTrick('90° WHIP', 300, '#fbbf24');
    if (Style.tabletopScores(table, this.state.tabletopAmount)) this.cb.onTrick('TABLETOP', 350, '#a3e635');
  }

  /**
   * Seconds until this flight touches down: the path ahead is followed to where it meets the
   * ground, which is the landing the bike will really reach (not the table deck under the wheels,
   * and not a guess that a landing lying close under the path would fool).
   */
  private timeToGround(world: WorldData): number {
    const s = this.state;
    const drag = airDragOf(this.spec);
    const STEP = 0.05;
    const FAR = 3.2;
    const NEAR = 0.1; // a wheel reaches the ground a little before the point under the rider does
    let x = s.x;
    let y = s.y;
    let z = s.z;
    let vx = s.vx;
    let vy = s.vy;
    let vz = s.vz;
    let gap = Math.max(NEAR + 0.01, y - s.groundHeightBelow);
    for (let t = STEP; t < FAR; t += STEP) {
      // The same integration as the flight itself, in coarser steps.
      vy -= GRAVITY * STEP;
      const k = 1 / (1 + drag * Math.hypot(vx, vy, vz) * STEP);
      vx *= k;
      vy *= k;
      vz *= k;
      x += vx * STEP;
      y += vy * STEP;
      z += vz * STEP;
      const next = y - world.sampleGround(x, z, y + 0.5).height;
      if (next <= NEAR) return t - STEP + (STEP * (gap - NEAR)) / Math.max(1e-6, gap - next);
      gap = next;
    }
    return FAR;
  }

  /**
   * Topped out on a face: if the bike flew on from here (wheels at full extension, the chassis's
   * vertical speed, gravity), would the ground meet the leading wheel on it again within
   * CATCH_HORIZON? A ramp that keeps rising ahead does; the top of a lip, a crest or an edge do not.
   * (The leading wheel: the front with both wheels down or in a stoppie, the rear once the front has
   * gone over the top of the lip.)
   */
  private rampCatches(world: WorldData, fwdX: number, fwdZ: number, halfWB: number): boolean {
    const s = this.state;
    const side = this.mode === 'rear' ? -1 : 1;
    const off = side * Math.sin(s.pitch) * halfWB;
    for (let t = 0.025; t <= CATCH_HORIZON + 1e-6; t += 0.025) {
      const wheel = this.ext + off + s.vy * t - 0.5 * GRAVITY * t * t;
      const x = s.x + s.vx * t + side * fwdX * halfWB;
      const z = s.z + s.vz * t + side * fwdZ * halfWB;
      if (world.sampleGround(x, z, wheel + 0.45).height >= wheel - 0.005) return true;
    }
    return false;
  }

  private awardSpin(): void {
    const n = this.spinsThisAir;
    this.cb.onTrick(n >= 3 ? '1080' : n === 2 ? '720' : '360', 450 + n * 250, '#22d3ee');
  }

  public triggerCrash(reason: string): void {
    const s = this.state;
    if (s.crashed) return;
    if (!s.grounded) {
      // Bring the reference point back to the wheels so the wreck lies on the ground.
      s.y += comHeight(this.spec) * (1 - Math.cos(s.pitch));
    } else {
      // Carry the bike's momentum into the tumble.
      const vh = s.speed * Math.cos(this.travel);
      s.vx = Math.sin(s.yaw) * vh;
      s.vz = Math.cos(s.yaw) * vh;
    }
    s.crashed = true;
    s.crashReason = reason;
    s.crashTimer = 0;
    s.barspinActive = false;
    s.barspinAngle = 0;
    s.spinAngle = 0;
    s.noHandAmount = 0;
    this.spinDir = 0;
    this.spinVel = 0;
    s.manualActive = false;
    s.stoppieActive = false;
    s.manualTime = 0;
    s.stoppieTime = 0;
    s.grounded = true;
    s.pivotMode = 'center';
    s.pitch = wrapPi(s.pitch) * 0.2;
    this.mode = 'both';
    this.cb.onCrash(reason);
  }
}

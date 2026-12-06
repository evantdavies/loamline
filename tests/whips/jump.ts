// A synthetic jump for whip tests: a flat run-in, a curved lip, and a landing laid just under the
// path the bike actually flies, closing on it so the wheels meet the ground after exactly the air
// time asked for. The landing is built from a recorded hands-off flight, so the air time holds
// whatever gravity, drag or take-off handling the physics has, and the touchdown is always a soft
// one onto a matching slope: what is left to judge is the whip.
//
// Nothing here depends on a trail: the ground is a function of z only (the bike rides along +z).
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { BikePhysics } from '../../src/physics/BikePhysics';
import type { Difficulty } from '../../src/physics/Difficulty';
import type { BikePhysicsState, GroundInfo, InputState } from '../../src/types';
import type { WorldData } from '../../src/world/ZoneStructures';

export const BLANK = {
  throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0, pumpHeld: false,
  barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false, checkpointPressed: false,
  restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0,
} as unknown as InputState;

const RUN_IN = 60; // metres of flat before the lip starts
const LIP_LEN = 5; // metres of curved face (its slope grows linearly from 0 to the lip angle)
const CLOSING = 2.6; // m/s at which the landing rises to meet the flight path

/** The landing: heights at increasing z beyond the lip (linear between them, a straight slope after the last). */
interface Landing {
  z: number[];
  y: number[];
  slope: number;
}

/**
 * One jump: the lip's angle at the top (radians), the length of its curved face (a short one is a
 * kicker the rear wheel brushes on the way off) and the landing beyond it (none = a free flight,
 * for recording the path).
 */
interface Shape {
  lip: number;
  lipLen: number;
  /** Fall of the run-in (a slope: 0.1 = 10 % downhill into the lip). */
  grade: number;
  /** Lip face built of flat facets this long (m), as the trail mesh builds it; 0 = smooth. */
  facet: number;
  /** Metres of straight ramp at the lip angle after the curved transition (0 = the curve runs to the lip). */
  ramp: number;
  landing: Landing | null;
}

function faceHeight(u: number, shape: Shape): number {
  return -shape.grade * u + ((shape.lip + shape.grade) * u * u) / (2 * shape.lipLen);
}

function height(z: number, shape: Shape): number {
  const g = shape.grade;
  if (z <= RUN_IN) return -g * (z - RUN_IN);
  const u = z - RUN_IN;
  // The face turns the run-in's slope up to the lip angle at a steady rate.
  if (u > shape.lipLen && u <= shape.lipLen + shape.ramp) return faceHeight(shape.lipLen, shape) + shape.lip * (u - shape.lipLen);
  if (u <= shape.lipLen) {
    if (shape.facet <= 0) return faceHeight(u, shape);
    const n = Math.max(1, Math.round(shape.lipLen / shape.facet));
    const k = Math.min(n - 1, Math.floor((u / shape.lipLen) * n));
    const u0 = (k / n) * shape.lipLen;
    const u1 = ((k + 1) / n) * shape.lipLen;
    const h0 = faceHeight(u0, shape);
    return h0 + ((faceHeight(u1, shape) - h0) * (u - u0)) / (u1 - u0);
  }
  const landing = shape.landing;
  if (!landing) return -500;
  const lz = landing.z;
  const ly = landing.y;
  const n = lz.length;
  if (z <= lz[0]) return ly[0];
  if (z >= lz[n - 1]) return ly[n - 1] + landing.slope * (z - lz[n - 1]);
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (lz[mid] <= z) lo = mid;
    else hi = mid;
  }
  return ly[lo] + ((ly[hi] - ly[lo]) * (z - lz[lo])) / Math.max(1e-6, lz[hi] - lz[lo]);
}

/** The ground the physics rides: only `sampleGround`, `obstacles` and `bounds` are ever read. */
function worldOf(landing: Shape): WorldData {
  return {
    // (The physics looks for sized jump lips on the trail; this one has none.)
    trail: { feats: [] },
    obstacles: [],
    bounds: { minX: -1e4, maxX: 1e4, minZ: -1e4, maxZ: 1e5 },
    sampleGround(_x: number, z: number): GroundInfo {
      const e = 0.05;
      const dz = (height(z + e, landing) - height(z - e, landing)) / (2 * e);
      const inv = 1 / Math.sqrt(1 + dz * dz);
      return { height: height(z, landing), nx: 0, ny: inv, nz: -dz * inv, surface: 'dirt', grip: 1, drag: 0.012, onTrail: true, trailS: z, trailLat: 0, trailOff: 0, onStructure: false };
    },
  } as unknown as WorldData;
}

export interface Sample {
  /** Seconds since the wheels first left the lip. */
  t: number;
  /** The physics' own air time (it starts again if a wheel brushes the lip on the way off). */
  airTime: number;
  whip: number;
  roll: number;
  tabletop: number;
  /** 360 spin angle (rad) and the bars' turn (rad). */
  spin: number;
  steer: number;
  z: number;
  y: number;
}

export interface Flight {
  airTime: number;
  samples: Sample[];
  /** Angle at the largest |whip| and when it happened. */
  peak: number;
  peakAt: number;
  /** Whip angle and tabletop on the last step in the air. */
  endWhip: number;
  endTabletop: number;
  crash: string | null;
  landing: 'stomped' | 'clean' | 'sketchy' | null;
  tricks: string[];
  /** Tricks reported while still in the air. */
  tricksInAir: string[];
  /** Full state at take-off, a third, the peak, two thirds and touchdown (for posing). */
  keyStates: BikePhysicsState[];
}

export interface Jump {
  world: WorldData;
  speed: number;
  /** Where the lip's face ends (z). */
  lipEnd: number;
  /** Air time of a hands-off flight over it. */
  airTime: number;
}

/**
 * The rider's hands as a function of time since take-off (negative = still on the run-in): lean
 * (the whip: arrow keys, right stick), steer (the bars: A / D, left stick), pump (Shift, LB) and
 * tabletop.
 */
export type Control = (t: number, airTime: number) => { lean?: number; steer?: number; pump?: boolean; tabletop?: boolean };

function run(world: WorldData, speed: number, lipEnd: number, level: Difficulty, control: Control, expectAir: number, preLean: number, maxAir: number): Flight {
  const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  const out: Flight = { airTime: 0, samples: [], peak: 0, peakAt: 0, endWhip: 0, endTabletop: 0, crash: null, landing: null, tricks: [], tricksInAir: [], keyStates: [] };
  let airborne = false;
  const p: BikePhysics = new BikePhysics(spec, {
    onHop() {}, onPumpBoost() {}, onManualComplete() {}, onStoppieComplete() {},
    onTrick(name) {
      out.tricks.push(name);
      // (A whip is banked inside the touchdown itself, with the wheels already down.)
      if (!p.state.grounded) out.tricksInAir.push(name);
    },
    onLanding(q) {
      out.landing = q;
    },
    onCrash(reason) {
      out.crash = reason;
    },
  });
  p.setDifficulty(level);
  p.reset(0, world.sampleGround(0, RUN_IN - 12).height + 0.02, RUN_IN - 12, 0, speed);
  const dt = 1 / 60;
  const all: BikePhysicsState[] = [];
  let t = 0; // seconds since the wheels first left the lip
  let down = 0; // seconds on the ground since then
  for (let i = 0; i < 60 * 30; i++) {
    const s = p.state;
    if (s.crashed) break;
    // Seconds until the top of the lip, for a lean pressed just before take-off.
    const toLip = (lipEnd - s.z) / Math.max(1, s.speed);
    const c = airborne ? control(t, expectAir) : toLip < preLean ? control(-toLip, expectAir) : {};
    p.step(dt, { ...BLANK, lean: c.lean ?? 0, steer: c.steer ?? 0, pumpHeld: !!c.pump, tabletopHeld: !!c.tabletop }, world);
    const now = p.state;
    if (!now.grounded && !now.crashed) {
      airborne = true;
      down = 0;
    } else if (airborne) {
      // A rear wheel brushing the lip on the way off is still the same flight; anything longer
      // (or a crash) is the landing.
      down += dt;
      if (now.crashed || down > 0.07 || t > 0.3) {
        out.airTime = t;
        break;
      }
    }
    if (!airborne) continue;
    t += dt;
    out.samples.push({ t, airTime: now.airTime, whip: now.whipAngle, roll: now.roll, tabletop: now.tabletopAmount, spin: now.spinAngle, steer: now.steerAngle, z: now.z, y: now.y });
    all.push({ ...now });
    if (Math.abs(now.whipAngle) > Math.abs(out.peak)) {
      out.peak = now.whipAngle;
      out.peakAt = t;
    }
    out.endWhip = now.whipAngle;
    out.endTabletop = now.tabletopAmount;
    if (t >= maxAir) {
      out.airTime = t;
      break;
    }
  }
  if (all.length) {
    const at = (f: number): BikePhysicsState => all[Math.min(all.length - 1, Math.max(0, Math.round(f * (all.length - 1))))];
    const peakIdx = all.reduce((best, s, i) => (Math.abs(s.whipAngle) > Math.abs(all[best].whipAngle) ? i : best), 0);
    out.keyStates = [at(0), at(1 / 3), all[peakIdx], at(2 / 3), at(1)];
  }
  return out;
}

const jumps = new Map<string, Jump>();

/**
 * A jump that gives `air` seconds between the lip and the landing. By default it is bigger and
 * faster for longer flights, so the path is never too steep to land on; `shape` can ask for a
 * given run-in speed, lip angle (rad) and length of lip face (m) instead.
 */
export function jumpFor(
  air: number,
  shape: { speed?: number; lip?: number; lipLen?: number; grade?: number; facet?: number; ramp?: number } = {}
): Jump {
  const speed = shape.speed ?? 6 + 6 * air;
  const lip = shape.lip ?? Math.min(0.5, 0.2 + 0.25 * air);
  const lipLen = shape.lipLen ?? LIP_LEN;
  const grade = shape.grade ?? 0;
  const facet = shape.facet ?? 0;
  const ramp = shape.ramp ?? 0;
  const key = `${air}/${speed}/${lip}/${lipLen}/${grade}/${facet}/${ramp}`;
  const known = jumps.get(key);
  if (known) return known;
  const lipEnd = RUN_IN + lipLen + ramp;
  const free = run(worldOf({ lip, lipLen, grade, facet, ramp, landing: null }), speed, lipEnd, 'expert', () => ({}), air, 0, air + 0.5);
  // The landing lies under the recorded path and closes on it at a steady rate. The wheels reach
  // it a touch before the point under the rider does, so the meeting time is trimmed until the
  // air time comes out as asked.
  let meet = air;
  let jump: Jump | null = null;
  for (let pass = 0; pass < 5; pass++) {
    const path = free.samples.filter((s) => s.z > lipEnd + 0.3 && s.t <= meet);
    if (path.length < 4) throw new Error(`no flight to build a ${air} s jump from (run-in speed ${speed} m/s)`);
    const a = path[path.length - 3];
    const b = path[path.length - 1];
    const landing: Landing = { z: path.map((s) => s.z), y: path.map((s) => s.y - CLOSING * (meet - s.t)), slope: (b.y - a.y) / Math.max(1e-6, b.z - a.z) };
    const world = worldOf({ lip, lipLen, grade, facet, ramp, landing });
    jump = { world, speed, lipEnd, airTime: run(world, speed, lipEnd, 'expert', () => ({}), air, 0, 30).airTime };
    if (Math.abs(jump.airTime - air) < 0.02) break;
    meet += air - jump.airTime;
  }
  jumps.set(key, jump!);
  return jump!;
}

/**
 * Fly a jump. `control` is asked every step with the time since take-off (and, from `preLean`
 * seconds before the lip, with a negative time: a lean pressed on the run-in).
 */
export function fly(jump: Jump, level: Difficulty, control: Control = () => ({}), preLean = 0): Flight {
  return run(jump.world, jump.speed, jump.lipEnd, level, control, jump.airTime, preLean, 30);
}

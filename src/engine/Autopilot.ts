/**
 * The game's autopilot: rides a trail with the reference rider's steering and its `judged` speed
 * policy (tools/sim/rider.ts, which the trail kit sizes every piece with), one step at a time.
 *
 * Used by `GameEngine.debugSim` (the browser test scripts) and `tests/ghost/sim.ts`, so both ride
 * the rebuilt trails the way the trails were designed to be ridden:
 *  - steering follows the line: it aims a little way ahead and feeds the bend forward as the yaw
 *    rate it needs (it does not cut tight corners), riding halfway up a berm's wall;
 *  - speed comes from the hill. Pedalling only up to `pedalTo` (and only where the target allows);
 *    brakes to each lip's `designSpeed` (the middle of its sweet spot), to what the tyres hold
 *    round each corner (`cornerG` of sideways grip plus the banking), and into each technical piece
 *    (chute, rock garden, roots, off-camber) to the speed it was built for, as trailcheck's `clean`
 *    rider does; planning with `brakePlan`;
 *  - logs are hopped with just the pop they need;
 *  - through rough pieces (rocks, roots) it threads the clean line (`Trail.lineGuide`), looking
 *    closer ahead there, unless told to go straight (`line: 'straight'`).
 *
 * Keep this in step with `rideTrail` in tools/sim/rider.ts (the trailcheck tool's rider). Pure: no
 * DOM, no three.js scene objects.
 */
import { GRAVITY, tyreMu } from '../physics/BikePhysics';
import { RIDE_TUNING, type Difficulty } from '../physics/Difficulty';
import type { BikePhysicsState, BikeSpec, InputState } from '../types';
import type { LanePref, Trail, TrailFeature } from '../world/Trail';
import type { WorldData } from '../world/ZoneStructures';

/** The parts of a world the autopilot reads. A full `WorldData` satisfies it. */
export type AutopilotWorld = Pick<WorldData, 'trail' | 'sampleGround'> & Partial<Pick<WorldData, 'structures' | 'hopLogs'>>;

export interface AutopilotOptions {
  /** Pedal while slower than this (m/s) and slower than the target. Default 9 (past spin-out). */
  pedalTo?: number;
  /** Which lane of a split. Default 'safe'. */
  lane?: LanePref;
  /** Sideways grip (g) the rider carries on flat ground. Default 0.55. */
  cornerG?: number;
  /** Braking (m/s^2) the rider plans with. Default 4. */
  brakePlan?: number;
  /** Share of the half-width up a berm's wall the rider aims for. Default 0.5. */
  bermLine?: number;
  /** Add this to every lip target (m/s). Default 0. */
  jumpBias?: number;
  /** Line through rough pieces: the clean line round the rocks (default), or straight down the middle. */
  line?: 'clean' | 'straight';
}

interface Lip {
  s: number;
  designSpeed?: number;
}

interface WorldCache {
  lips: Lip[];
  corner: Float64Array;
  /** Speed limit from technical pieces: their design speed on the way in, the top of their window inside. */
  tech: Float64Array;
  logs: { s: number; height: number }[];
}

const cache = new WeakMap<object, WorldCache>();
const wrap = (a: number): number => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};

/** Every launch lip on a trail (dirt jumps and timber kickers), in trail order. */
function findLips(world: AutopilotWorld): Lip[] {
  const trail = world.trail;
  const lips: Lip[] = [];
  for (const f of trail.feats as (TrailFeature & { designSpeed?: number })[]) {
    if (f.lipAt === undefined) continue;
    lips.push({ s: f.s0 + f.lipAt, designSpeed: f.designSpeed });
  }
  for (const st of world.structures ?? []) {
    if (st.kind !== 'kicker') continue;
    const m = trail.locate(st.x, st.z, 20);
    if (m) lips.push({ s: m.s + st.length / 2 });
  }
  return lips.sort((a, b) => a.s - b.s);
}

/** Speed (m/s) held round each trail point for `cornerG` of grip plus the banking; Infinity on straights. */
function cornerSpeeds(world: AutopilotWorld, cornerG: number, bermLine: number): Float64Array {
  const trail = world.trail;
  const out = new Float64Array(trail.pts.length).fill(Infinity);
  for (let i = 0; i < trail.pts.length; i++) {
    const p = trail.pts[i];
    const k = Math.abs(p.curv);
    if (k < 1 / 150) continue;
    const e = 0.5;
    const at = Math.abs(p.berm) > 0.25 ? Math.sign(p.berm) * p.halfW * bermLine * Math.min(1, (Math.abs(p.berm) - 0.25) / 0.6) : 0;
    const hl = world.sampleGround(p.x + p.rx * (at - e), p.z + p.rz * (at - e), 1e6).height;
    const hr = world.sampleGround(p.x + p.rx * (at + e), p.z + p.rz * (at + e), 1e6).height;
    const bank = Math.atan(((hr - hl) / (2 * e)) * Math.sign(p.curv));
    const b = Math.max(-0.25, Math.min(0.9, bank));
    const a = (GRAVITY * (cornerG + Math.tan(b))) / Math.max(0.2, 1 - cornerG * Math.tan(b));
    out[i] = Math.sqrt(Math.max(1.5, a) / k);
  }
  return out;
}

/** Per-point speed limit from technical pieces (tools/trailcheck/lib.ts `techLimits`, without the corners). */
function techSpeeds(trail: Trail): Float64Array {
  const out = new Float64Array(trail.pts.length).fill(Infinity);
  for (const f of trail.feats as (TrailFeature & { designSpeed?: number; speedWindow?: [number, number] })[]) {
    if (f.lipAt !== undefined || f.designSpeed === undefined || f.style === 'pump' || f.lane !== undefined) continue;
    const i0 = Math.max(0, Math.floor(f.s0 / trail.ds));
    const i1 = Math.min(out.length - 1, Math.ceil((f.s0 + f.len) / trail.ds));
    for (let i = i0; i <= i1; i++) out[i] = Math.min(out[i], i <= i0 + 1 ? f.designSpeed : (f.speedWindow?.[1] ?? f.designSpeed));
  }
  return out;
}

function worldCache(world: AutopilotWorld, cornerG: number, bermLine: number): WorldCache {
  let c = cache.get(world.trail);
  if (!c) {
    const logs: WorldCache['logs'] = [];
    for (const lg of world.hopLogs ?? []) {
      const m = world.trail.locate(lg.x, lg.z, 12);
      if (m) logs.push({ s: m.s, height: lg.height ?? 0.3 });
    }
    c = { lips: findLips(world), corner: cornerSpeeds(world, cornerG, bermLine), tech: techSpeeds(world.trail), logs };
    cache.set(world.trail, c);
  }
  return c;
}

export interface AutopilotInput {
  steer: number;
  lean: number;
  throttle: number;
  brake: number;
  hopHeld: boolean;
  hopJustReleased: boolean;
  hopCharge: number;
  /** The speed the rider is aiming for right now (Infinity when unconstrained). */
  target: number;
}

export class Autopilot {
  private hop = 0;

  public reset(): void {
    this.hop = 0;
  }

  /** The controls for one step of `dt` seconds. */
  public step(world: AutopilotWorld, s: BikePhysicsState, spec: BikeSpec, level: Difficulty, dt: number, o: AutopilotOptions = {}): AutopilotInput {
    const trail: Trail = world.trail;
    const lane = o.lane ?? 'safe';
    const bermLine = o.bermLine ?? 0.5;
    const cornerG = o.cornerG ?? 0.55;
    const brakePlan = o.brakePlan ?? 4;
    const tuning = RIDE_TUNING[level] ?? RIDE_TUNING.expert;
    const c = worldCache(world, cornerG, bermLine);
    const curS = Math.max(0, s.trailS);

    // ---- steering: follow the line (tools/sim/rider.ts) ----
    const vAbs = Math.abs(s.speed);
    const rl = (o.line ?? 'clean') === 'clean' && trail.lineGuide ? trail.lineGuide(curS, lane) : null;
    const near = rl ? rl.near : 0;
    // Narrow singletrack: look a little closer, and judge the line by the look point's real bearing.
    const here = trail.poseAt(curS, 0);
    const narrow = 1 - Math.min(1, Math.max(0, (here.halfW - 1.15) / 0.45));
    const look0 = 6 + vAbs * 0.55;
    const lookL = narrow > 0 ? look0 + (4.5 + vAbs * 0.42 - look0) * narrow : look0;
    const sAhead = curS + lookL * (1 - near) + (2.6 + vAbs * 0.32) * near;
    const upAt = (q: number): number => {
      const pa = trail.pts[Math.max(0, Math.min(trail.pts.length - 1, Math.round(q / trail.ds)))];
      return pa && Math.abs(pa.berm) > 0.25 ? Math.sign(pa.berm) * pa.halfW * bermLine * Math.min(1, (Math.abs(pa.berm) - 0.25) / 0.6) : 0;
    };
    const up = upAt(sAhead);
    // Pick the lane as a split comes into view, the way a rider does, instead of riding the centreline
    // until the corridor opens under the look-ahead point (at speed that is onto the island's nose).
    let laneLat = trail.laneAim(sAhead, lane, sAhead - curS);
    if (laneLat === 0) {
      for (const sp of trail.splits) {
        const until = sp.s0 - sAhead;
        if (until > 0 && until < 6 + vAbs * 0.8) {
          const want = trail.laneLat(sp.s0 + 10, lane);
          const edge = Math.max(0, trail.poseAt(sAhead, 0).halfW - 0.9);
          laneLat = Math.sign(want) * Math.min(Math.abs(want), edge) * (1 - until / (6 + vAbs * 0.8));
          break;
        }
      }
    }
    const look = trail.poseAt(sAhead, laneLat + up + (rl ? rl.lat(sAhead) : 0));
    const bendLine = rl ? rl.heading(sAhead) - rl.heading(curS) : 0;
    let err = wrap(Math.atan2(look.x - s.x, look.z - s.z) - s.yaw) - wrap(look.yaw - here.yaw + bendLine) / 2;
    if (narrow > 0) {
      // The centreline's real chord to the look point (half the bend is right only for one round arc).
      const lc = trail.poseAt(sAhead, 0);
      const chord = wrap(Math.atan2(lc.x - here.x, lc.z - here.z) - here.yaw);
      err += (wrap(Math.atan2(look.x - s.x, look.z - s.z) - s.yaw) - chord - bendLine / 2 - err) * narrow;
    }
    const dk = Math.max(2, vAbs * 0.5);
    const curv = wrap(trail.poseAt(curS + dk, 0).yaw - here.yaw) / dk + (rl ? rl.curv(curS + dk / 2) : 0);
    const damp = 1 / (1 + Math.max(0, vAbs - 5.5) * 0.03);
    let feed = 0;
    if (s.grounded && Math.abs(curv) > 1e-4) {
      const g = world.sampleGround(s.x, s.z, s.y + 0.5);
      const bankDot = g.nx * -Math.cos(s.yaw) + g.nz * Math.sin(s.yaw);
      const bankSin = Math.max(-0.5, Math.min(0.75, -bankDot * Math.sign(curv)));
      const bankTan = bankSin / Math.sqrt(1 - bankSin * bankSin);
      const mu = g.grip * tyreMu(spec) * tuning.gripScale;
      const aLim = Math.max(1.2, (GRAVITY * (mu + bankTan)) / Math.max(0.45, 1 - mu * bankTan));
      const yawWant = Math.abs(vAbs * curv);
      const share = Math.max(yawWant / (1.78 * spec.agility * Math.min(1, Math.max(0.5, vAbs) / 2.6)), (vAbs * yawWant) / aLim);
      feed = Math.sign(curv) * Math.min(1, 0.9 * share);
    }
    const turnWant = feed + err * 2.6 * 0.68 * damp;
    const barsOnly = Math.abs(turnWant) <= 0.35 * 0.68 * damp;
    const steer = Math.max(-1, Math.min(1, barsOnly ? turnWant / (0.68 * damp) : turnWant / (0.68 * damp + 0.44)));
    const lean = s.grounded && !barsOnly ? steer : 0;

    // ---- speed: the `judged` policy ----
    let target = Infinity;
    for (const L of c.lips) {
      const d = L.s - curS;
      if (d < -1 || d > 90 || !L.designSpeed) continue;
      const v = L.designSpeed + (o.jumpBias ?? 0);
      target = Math.min(target, Math.sqrt(v * v + 2 * brakePlan * Math.max(0, d - 2)));
    }
    const i0 = Math.max(0, Math.floor(curS / trail.ds));
    const i1 = Math.min(c.corner.length - 1, i0 + Math.ceil(70 / trail.ds));
    for (let i = i0; i <= i1; i++) {
      const vc = Math.min(c.corner[i], c.tech[i]);
      if (vc === Infinity) continue;
      const d = i * trail.ds - curS;
      target = Math.min(target, Math.sqrt(vc * vc + 2 * brakePlan * Math.max(0, d - 2)));
    }
    // Rough pieces in a split lane (the main-line ones are in `tech`): only the lane being ridden.
    for (const rp of trail.roughs ?? []) {
      if (rp.lane === undefined || !trail.inLane(rp, lane)) continue;
      const f = trail.feats[rp.feature];
      const d = rp.s0 - curS;
      if (d > 70 || d < -rp.len || f.designSpeed === undefined) continue;
      const vr = d > 0 ? f.designSpeed : (f.speedWindow?.[1] ?? f.designSpeed);
      target = Math.min(target, Math.sqrt(vr * vr + 2 * brakePlan * Math.max(0, d - 2)));
    }
    const pedalTo = o.pedalTo ?? 9;
    let throttle = s.speed < Math.min(target, pedalTo) - 0.4 ? 1 : 0;
    let brake = 0;
    const over = s.speed - target;
    if (over > 0.15) brake = Math.min(1, 0.25 + over * 0.35);
    if (brake > 0) throttle = 0;

    // ---- logs: only as big a hop as the log needs ----
    let hopHeld = false;
    let hopJustReleased = false;
    let hopCharge = 0;
    for (const lg of c.logs) {
      const tHit = (lg.s - curS) / Math.max(1, s.speed);
      if (tHit > 0.22 && tHit < 0.75) {
        const need = Math.sqrt(2 * GRAVITY * (lg.height + 0.25)) / Math.max(1, spec.hopPower);
        const want = Math.max(0.05, Math.min(1, (need - 0.283) / 0.239));
        this.hop = Math.min(want, this.hop + 2.6 * dt);
        hopHeld = true;
        hopCharge = this.hop;
      } else if (tHit <= 0.22 && tHit > 0.08 && this.hop > 0) {
        hopJustReleased = true;
        hopCharge = this.hop;
        this.hop = 0;
      }
    }
    return { steer, lean, throttle, brake, hopHeld, hopJustReleased, hopCharge, target };
  }
}

/**
 * Reference rider: an autopilot that rides a trail in Node (no DOM, no rendering) and reports what
 * happened. Used by the physics tests, the numbers in PHYSICS-STATUS.md and the trail-sizing tool.
 *
 *   const r = rideTrail(world, spec, 'expert', 'coast');
 *   r.airs      // every time the bike left the ground: lip speed, where it came down, how it landed
 *   r.samples   // per-step trail distance, speed, grounded
 *
 * Policies (how the rider uses the pedals and brakes; steering is the same for all three):
 *   coast   pedals for the first 3 seconds, then nothing: no pedalling, no brakes. The hill does the rest.
 *   pedal   throttle held the whole way down.
 *   judged  off the brakes where it can be, braking to a target speed before lips and corners.
 *
 * Through rough pieces (rocks, roots) the rider takes the clean line (`Trail.cleanLineAt`), looking
 * closer ahead so it can thread it; flat out (`pedal`) blasts straight down the middle instead.
 *
 * Bundle with esbuild (`--bundle --platform=node`), see `tools/sim/run.mjs`.
 */
import { BikePhysics, GRAVITY, tyreMu } from '../../src/physics/BikePhysics';
import { RIDE_TUNING, type Difficulty } from '../../src/physics/Difficulty';
import type { BikeSpec, InputState } from '../../src/types';
import type { LanePref, Trail, TrailFeature } from '../../src/world/Trail';
import type { WorldData } from '../../src/world/ZoneStructures';

export type RidePolicy = 'coast' | 'pedal' | 'judged';

/** The parts of a world the rider and the physics need. A full `WorldData` satisfies it. */
export type SimWorld = Pick<WorldData, 'trail' | 'sampleGround' | 'obstacles' | 'bounds' | 'spawn'> &
  Partial<Pick<WorldData, 'structures' | 'hopLogs' | 'checkpoints' | 'wind' | 'waterY'>>;

export interface RideOptions {
  policy: RidePolicy;
  /** Seconds of pedalling out of the gate for `coast`. Default 3. */
  coastPedal?: number;
  /**
   * `judged`: speed (m/s) to hold at a lip whose feature has no `designSpeed`. 0 (default) = no
   * target, the lip is taken at whatever the hill gives.
   */
  jumpSpeed?: number;
  /** `judged`: add this to every lip target (m/s), to probe the sweet spot either side. Default 0. */
  jumpBias?: number;
  /** `judged`: sideways acceleration (in g) the rider will carry on flat ground. Default 0.55. */
  cornerG?: number;
  /** `judged`: braking (m/s^2) the rider plans with. Default 4. */
  brakePlan?: number;
  /** `judged`: never ride faster than this (m/s). Default: no cap. */
  speedCap?: number;
  /** Hold pump on downslopes steeper than the trail (backsides of rollers and landings). Default false. */
  pump?: boolean;
  /** Ride this many metres to the side of the line. Default 0. */
  lat?: number;
  /** How far up a berm the rider aims, as a share of the half-width (0 = hold the centreline). Default 0.5. */
  bermLine?: number;
  /** Which lane of a split. Default 'safe'. */
  lane?: LanePref;
  /**
   * Line through rough pieces: the clean line round the rocks (`Trail.cleanLineAt`), or straight down
   * the middle into them. Default 'clean', except `pedal` (flat out), which goes straight.
   */
  line?: 'clean' | 'straight';
  /** Start here (trail distance, m) at `startSpeed` instead of from the spawn. */
  fromS?: number;
  startSpeed?: number;
  /** Stop here (trail distance, m). Default: the last checkpoint, or the end of the trail less 6 m. */
  toS?: number;
  /** Give up after this many simulated seconds. Default 600. */
  maxTime?: number;
  /** Simulation step (s). Default 1/60, the game's step. */
  dt?: number;
  /** Keep every n-th step in `samples`. Default 1 (all). 0 keeps none. */
  sampleEvery?: number;
  /** After a crash: put the rider back this far on (m) at this speed (m/s), costing `respawnCost` seconds. false = stop at the first crash. */
  respawn?: false | { ahead?: number; speed?: number; cost?: number };
  /** Hop the logs on the trail. Default true. */
  hopLogs?: boolean;
  /** Last word on the controls: change the input the autopilot chose for this step. */
  tweak?: (input: InputState, ctx: RideContext) => void;
}

export interface RideContext {
  t: number;
  /** Trail distance (m). */
  s: number;
  state: BikePhysics['state'];
  /** Speed the `judged` policy is aiming for right now (Infinity when unconstrained). */
  target: number;
}

export interface RideSample {
  t: number;
  /** Trail distance (m). */
  s: number;
  /** Speed along the ground (or horizontal speed in the air), m/s. */
  speed: number;
  grounded: boolean;
  /** Height of the bike (m). */
  y: number;
  /** Sideways offset from the centreline (m, + = rider's right). */
  lat: number;
  /** 0..1 how hard the tyres are sliding. */
  sliding: number;
  brake: number;
  throttle: number;
}

export interface AirSpan {
  /** Trail distance where the wheels left the ground, and the speed there (along the ground, m/s). */
  takeoffS: number;
  takeoffSpeed: number;
  /** Flight-path angle at take-off (radians above horizontal) and its components (m/s). */
  takeoffAngle: number;
  takeoffVh: number;
  takeoffVy: number;
  fromHop: boolean;
  /** Trail distance where it touched down (or crashed). */
  landS: number;
  /** Horizontal distance flown (m) and height lost from take-off to touchdown (m, + = landed lower). */
  distance: number;
  drop: number;
  airTime: number;
  /** Greatest height above the ground underneath (m). */
  peak: number;
  /** Speed along the ground just after touchdown (m/s). */
  landSpeed: number;
  /** Slope of the ground where it landed (radians, - = downhill). */
  landSlope: number;
  /** Speed into the ground on touchdown (m/s) as the physics judged it; NaN if the landing was not judged. */
  into: number;
  /** How the physics rated it. 'none': too short an air to judge. */
  quality: 'stomped' | 'clean' | 'sketchy' | 'crash' | 'none';
  /** 0..1 heavy-landing severity reported by the physics (0 = cost nothing). */
  heavy: number;
  /** Crash reason when `quality` is 'crash'. */
  crash?: string;
}

/** A wheel meeting a rock or root edge (`PhysicsCallbacks.onEdge`). */
export interface EdgeHit {
  t: number;
  /** Trail distance of the bike when it happened. */
  s: number;
  wheel: 'front' | 'rear';
  kind: 'rock' | 'root';
  /** Height of the edge (m) and the speed it cost (m/s). */
  height: number;
  loss: number;
}

export interface CrashEvent {
  t: number;
  s: number;
  speed: number;
  reason: string;
  airborne: boolean;
}

export interface RideResult {
  finished: boolean;
  /** Seconds from the start to the finish (includes respawn costs). */
  time: number;
  /** Trail distance reached. */
  s: number;
  samples: RideSample[];
  /** Every time the bike left the ground for longer than a wheel skip (0.12 s). */
  airs: AirSpan[];
  crashes: CrashEvent[];
  /** The airs whose landing cost speed (heavy > 0). */
  heavyLandings: AirSpan[];
  maxSpeed: number;
  /** Distance over time, crashes included. */
  avgSpeed: number;
  bumps: number;
  pumpBoosts: number;
  /** Every rock and root edge a wheel met. */
  edges: EdgeHit[];
}

export const BLANK_INPUT: InputState = {
  throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0, pumpHeld: false,
  barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false, checkpointPressed: false,
  restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0,
} as unknown as InputState;

/** A launch lip on the trail. */
export interface Lip {
  /** Trail distance of the lip. */
  s: number;
  /** Speed the piece was built for (m/s at the lip), when it says. */
  designSpeed?: number;
  speedWindow?: [number, number];
  label: string;
  /** Lane features only: lateral offset of the lane. */
  lat?: number;
}

type SizedFeature = TrailFeature & { designSpeed?: number; speedWindow?: [number, number] };

/** Every launch lip on a trail (dirt jumps and timber kickers), in trail order. */
export function findLips(world: SimWorld): Lip[] {
  const trail = world.trail;
  const lips: Lip[] = [];
  for (const f of trail.feats as SizedFeature[]) {
    if (f.lipAt === undefined) continue;
    lips.push({ s: f.s0 + f.lipAt, designSpeed: f.designSpeed, speedWindow: f.speedWindow, label: f.label, lat: f.lat });
  }
  for (const st of world.structures ?? []) {
    if (st.kind !== 'kicker') continue;
    const m = trail.locate(st.x, st.z, 20);
    if (m) lips.push({ s: m.s + st.length / 2, label: 'Kicker' });
  }
  return lips.sort((a, b) => a.s - b.s);
}

/**
 * Speed (m/s) a rider can carry at each trail point without sliding, for a sideways budget of
 * `cornerG` g on flat ground plus whatever the banking gives. Infinity on the straights.
 */
export function cornerSpeeds(world: SimWorld, cornerG: number, lat = 0, bermLine = 0.5): Float64Array {
  const trail = world.trail;
  const G = 9.81;
  const out = new Float64Array(trail.pts.length).fill(Infinity);
  for (let i = 0; i < trail.pts.length; i++) {
    const p = trail.pts[i];
    const k = Math.abs(p.curv);
    if (k < 1 / 150) continue;
    // Banking where the rider actually is: height across the tread, 0.5 m either side.
    const e = 0.5;
    const at = lat + (Math.abs(p.berm) > 0.25 ? Math.sign(p.berm) * p.halfW * bermLine * Math.min(1, (Math.abs(p.berm) - 0.25) / 0.6) : 0);
    const hl = world.sampleGround(p.x + p.rx * (at - e), p.z + p.rz * (at - e), 1e6).height;
    const hr = world.sampleGround(p.x + p.rx * (at + e), p.z + p.rz * (at + e), 1e6).height;
    // curv > 0 turns left: the outside is the rider's right, so a berm rises to the right.
    const bank = Math.atan(((hr - hl) / (2 * e)) * Math.sign(p.curv));
    const b = Math.max(-0.25, Math.min(0.9, bank));
    const mu = cornerG;
    const a = (G * (mu + Math.tan(b))) / Math.max(0.2, 1 - mu * Math.tan(b));
    out[i] = Math.sqrt(Math.max(1.5, a) / k);
  }
  return out;
}

const wrap = (a: number): number => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};

/**
 * Ride `world` on a bike at a rider level with one of the policies (or a full options object).
 * Deterministic for a given world, bike, level and options, except where the physics itself rolls
 * a die (a sketchy landing's kick).
 */
export function rideTrail(world: SimWorld, spec: BikeSpec, level: Difficulty, policy: RidePolicy | RideOptions): RideResult {
  const o: RideOptions = typeof policy === 'string' ? { policy } : policy;
  const w = world as WorldData;
  const trail: Trail = world.trail;
  const dt = o.dt ?? 1 / 60;
  const lat = o.lat ?? 0;
  const lane: LanePref = o.lane ?? 'safe';
  const maxTime = o.maxTime ?? 600;
  const coastPedal = o.coastPedal ?? 3;
  const brakePlan = o.brakePlan ?? 4;
  const bermLine = o.bermLine ?? 0.5;
  const cps = world.checkpoints ?? [];
  const finishS = o.toS ?? (cps.length ? cps[cps.length - 1].s + 2 : trail.length - 6);
  const clean = (o.line ?? (o.policy === 'pedal' ? 'straight' : 'clean')) === 'clean';
  const every = o.sampleEvery ?? 1;
  const respawn = o.respawn === false ? null : { ahead: 14, speed: 6, cost: 3, ...(o.respawn ?? {}) };

  const lips = findLips(world);
  const tuning = RIDE_TUNING[level] ?? RIDE_TUNING.expert;
  const corner = o.policy === 'judged' ? cornerSpeeds(world, o.cornerG ?? 0.55, lat, o.bermLine ?? 0.5) : null;

  const res: RideResult = {
    finished: false, time: 0, s: 0, samples: [], airs: [], crashes: [], heavyLandings: [], maxSpeed: 0, avgSpeed: 0, bumps: 0, pumpBoosts: 0, edges: [],
  };

  let landed: { quality: 'stomped' | 'clean' | 'sketchy'; into: number; heavy: number } | null = null;
  let crashedNow: string | null = null;
  let hopped = false;
  const p = new BikePhysics(spec, {
    onHop() {
      hopped = true;
    },
    onPumpBoost() {
      res.pumpBoosts++;
    },
    onTrick() {},
    onManualComplete() {},
    onStoppieComplete() {},
    onBump() {
      res.bumps++;
    },
    onEdge(e) {
      res.edges.push({ t, s: p.state.trailS, ...e });
    },
    onLanding(q, into, _h, _t, _drop, heavy) {
      landed = { quality: q, into, heavy: heavy ?? 0 };
    },
    onCrash(reason) {
      crashedNow = reason;
    },
  });
  p.setDifficulty(level);

  const place = (s: number, speed: number): void => {
    const pose = trail.poseAt(s, trail.laneAim(s, lane, 0) + lat);
    p.reset(pose.x, world.sampleGround(pose.x, pose.z, 1e6).height + 0.02, pose.z, pose.yaw, speed);
  };
  let startS = 0;
  if (o.fromS !== undefined) {
    place(o.fromS, o.startSpeed ?? 0);
    startS = o.fromS;
  } else {
    p.reset(world.spawn.x, world.spawn.y, world.spawn.z, world.spawn.yaw, o.startSpeed ?? 0);
    const m = trail.locate(world.spawn.x, world.spawn.z, 20);
    startS = m ? m.s : 0;
  }

  let t = 0;
  let step = 0;
  let lastS = startS;
  let hop = 0;
  let air: (AirSpan & { x: number; y: number; z: number; t0: number }) | null = null;
  let wasGrounded = true;
  let prevSpeed = o.startSpeed ?? 0;

  const closeAir = (s: BikePhysics['state'], crash: string | null): void => {
    if (!air) return;
    const a = air;
    air = null;
    a.airTime = t - a.t0;
    if (a.airTime < 0.12 && !crash) return;
    a.landS = s.trailS >= 0 ? s.trailS : lastS;
    a.distance = Math.hypot(s.x - a.x, s.z - a.z);
    a.drop = a.y - s.y;
    a.landSpeed = s.speed;
    a.landSlope = s.groundPitch;
    if (crash) {
      a.quality = 'crash';
      a.crash = crash;
    } else if (landed) {
      const l = landed as { quality: 'stomped' | 'clean' | 'sketchy'; into: number; heavy: number };
      a.quality = l.quality;
      a.into = l.into;
      a.heavy = l.heavy;
    }
    const { x: _x, y: _y, z: _z, t0: _t0, ...span } = a;
    res.airs.push(span);
    if (span.heavy > 0) res.heavyLandings.push(span);
  };

  while (t < maxTime) {
    const s = p.state;
    if (s.crashed) {
      if (!respawn) break;
      if (s.crashTimer > 1) {
        const rs = Math.min(finishS + 3, trail.splitSafeS ? trail.splitSafeS(lastS + respawn.ahead) : lastS + respawn.ahead);
        place(rs, respawn.speed);
        lastS = rs;
        t += respawn.cost;
        wasGrounded = true;
        prevSpeed = respawn.speed;
      } else {
        p.step(dt, BLANK_INPUT, w);
        t += dt;
      }
      continue;
    }
    const curS = s.trailS >= 0 ? s.trailS : lastS;
    lastS = curS;
    if (curS >= finishS) {
      res.finished = true;
      break;
    }

    // ---- steering: follow the line ----
    // Aim at a point on the line a little way ahead. On a bend that point sits off the nose by half
    // the bend between here and there even with the bike exactly on the line, so that share is not
    // an error; the bend itself is fed forward as the yaw rate it takes (speed times curvature).
    // (Steering at the raw bearing made a long look-ahead cut every tight corner to the inside.)
    const vAbs = Math.abs(s.speed);
    const s0 = Math.max(0, curS);
    // Through a rough piece the rider threads the clean line: it looks closer ahead to follow it.
    const rl = clean && trail.lineGuide ? trail.lineGuide(s0, lane) : null;
    const near = rl ? rl.near : 0;
    // On narrow singletrack the rider looks a little closer, and judges the line against where the
    // look point really lies from the line here (half the bend is only right for one round arc: into a
    // hairpin it pulled the rider wide by most of a narrow tread).
    const here = trail.poseAt(s0, 0);
    const narrow = 1 - Math.min(1, Math.max(0, (here.halfW - 1.15) / 0.45));
    const look0 = 6 + vAbs * 0.55;
    const lookL = narrow > 0 ? look0 + (4.5 + vAbs * 0.42 - look0) * narrow : look0;
    const sAhead = s0 + lookL * (1 - near) + (2.6 + vAbs * 0.32) * near;
    // In a berm a rider goes up the wall, where the banking is: aim outside the centreline there.
    const upAt = (q: number): number => {
      const pa = trail.pts[Math.max(0, Math.min(trail.pts.length - 1, Math.round(q / trail.ds)))];
      return Math.abs(pa.berm) > 0.25 ? Math.sign(pa.berm) * pa.halfW * bermLine * Math.min(1, (Math.abs(pa.berm) - 0.25) / 0.6) : 0;
    };
    const up = upAt(sAhead);
    const look = trail.poseAt(sAhead, trail.laneAim(sAhead, lane, sAhead - curS) + lat + up + (rl ? rl.lat(sAhead) : 0));
    const bendLine = rl ? rl.heading(sAhead) - rl.heading(s0) : 0;
    let err = wrap(Math.atan2(look.x - s.x, look.z - s.z) - s.yaw) - wrap(look.yaw - here.yaw + bendLine) / 2;
    if (narrow > 0) {
      // The centreline's real chord to the look point (half the bend is right only for one round arc).
      const lc = trail.poseAt(sAhead, 0);
      const chord = wrap(Math.atan2(lc.x - here.x, lc.z - here.z) - here.yaw);
      err += (wrap(Math.atan2(look.x - s.x, look.z - s.z) - s.yaw) - chord - bendLine / 2 - err) * narrow;
    }
    // Curvature over the next half second of trail, and the bars-and-body input that asks the
    // physics for that yaw rate (the inverse of the steering in BikePhysics.stepGround).
    const dk = Math.max(2, vAbs * 0.5);
    const curv = wrap(trail.poseAt(s0 + dk, 0).yaw - here.yaw) / dk + (rl ? rl.curv(s0 + dk / 2) : 0);
    const damp = 1 / (1 + Math.max(0, vAbs - 5.5) * 0.03);
    let feed = 0;
    if (s.grounded && Math.abs(curv) > 1e-4) {
      // The physics turns the bike at whichever is less: a yaw rate set by the bars (slow riding),
      // or a share of the sideways grip (anything faster). Grip here: these tyres on this ground at
      // this level, plus the banking under the wheels on the side the bend goes.
      const g = world.sampleGround(s.x, s.z, s.y + 0.5);
      const bankDot = g.nx * -Math.cos(s.yaw) + g.nz * Math.sin(s.yaw);
      const bankSin = Math.max(-0.5, Math.min(0.75, -bankDot * Math.sign(curv)));
      const bankTan = bankSin / Math.sqrt(1 - bankSin * bankSin);
      const mu = g.grip * tyreMu(spec) * tuning.gripScale;
      const aLim = Math.max(1.2, (GRAVITY * (mu + bankTan)) / Math.max(0.45, 1 - mu * bankTan));
      const yawWant = Math.abs(vAbs * curv);
      const share = Math.max(yawWant / (1.78 * spec.agility * Math.min(1, Math.max(0.5, vAbs) / 2.6)), (vAbs * yawWant) / aLim);
      // Past the grip there is nothing to be had by asking for more than the last tenth of the controls.
      feed = Math.sign(curv) * Math.min(1, 0.9 * share);
    }
    const turnWant = feed + err * 2.6 * 0.68 * damp;
    // Bars alone for gentle bends; past that the rider leans the bike too, as the old autopilot did.
    const barsOnly = Math.abs(turnWant) <= 0.35 * 0.68 * damp;
    const steer = Math.max(-1, Math.min(1, barsOnly ? turnWant / (0.68 * damp) : turnWant / (0.68 * damp + 0.44)));
    const leanIn = s.grounded && !barsOnly ? steer : 0;

    // ---- speed ----
    let target = o.speedCap ?? Infinity;
    if (o.policy === 'judged') {
      for (const L of lips) {
        const d = L.s - curS;
        if (d < -1 || d > 90) continue;
        const want = L.designSpeed ?? (o.jumpSpeed && o.jumpSpeed > 0 ? o.jumpSpeed : 0);
        if (want <= 0) continue;
        const v = want + (o.jumpBias ?? 0);
        target = Math.min(target, Math.sqrt(v * v + 2 * brakePlan * Math.max(0, d - 2)));
      }
      // Rough pieces (rocks, roots): into them at the speed they were built for, the clean line's speed.
      for (const rp of trail.roughs ?? []) {
        const f = trail.feats[rp.feature] as SizedFeature;
        const d = rp.s0 - curS;
        if (d > 70 || d < -rp.len || f.designSpeed === undefined || !trail.inLane(rp, lane)) continue;
        const vr = d > 0 ? f.designSpeed : (f.speedWindow?.[1] ?? f.designSpeed);
        target = Math.min(target, Math.sqrt(vr * vr + 2 * brakePlan * Math.max(0, d - 2)));
      }
      if (corner) {
        const i0 = Math.max(0, Math.floor(curS / trail.ds));
        const i1 = Math.min(corner.length - 1, i0 + Math.ceil(70 / trail.ds));
        for (let i = i0; i <= i1; i++) {
          const vc = corner[i];
          if (vc === Infinity) continue;
          const d = i * trail.ds - curS;
          target = Math.min(target, Math.sqrt(vc * vc + 2 * brakePlan * Math.max(0, d - 2)));
        }
      }
    }
    let throttle = 0;
    let brake = 0;
    if (o.policy === 'pedal') throttle = 1;
    else if (o.policy === 'coast') throttle = t < coastPedal ? 1 : 0;
    else throttle = s.speed < target - 0.4 ? 1 : 0;
    if (o.policy === 'judged' || o.speedCap !== undefined) {
      const over = s.speed - target;
      if (over > 0.15) brake = Math.min(1, 0.25 + over * 0.35);
      if (brake > 0) throttle = 0;
    }

    const inp: InputState = { ...BLANK_INPUT, steer, lean: leanIn, throttle, brake };
    if (o.pump && s.grounded && s.speed > 3) {
      // Push where the ground falls away faster than the trail's own grade.
      const i = Math.max(0, Math.min(trail.pts.length - 1, Math.round(curS / trail.ds)));
      inp.pumpHeld = Math.tan(s.groundPitch) < trail.pts[i].grade - 0.05;
    }
    if (o.hopLogs !== false) {
      for (const lg of world.hopLogs ?? []) {
        const m = trail.locate(lg.x, lg.z, 12);
        if (!m) continue;
        const tHit = (m.s - curS) / Math.max(1, s.speed);
        if (tHit > 0.22 && tHit < 0.75) {
          // Only as big a hop as the log needs (its height and a quarter of a metre to spare): a full
          // pop over a small log flies a metre high and lands flat. Pop = hopPower x (0.283 + 0.239 x charge).
          const need = Math.sqrt(2 * GRAVITY * ((lg.height ?? 0.3) + 0.25)) / Math.max(1, spec.hopPower);
          const want = Math.max(0.05, Math.min(1, (need - 0.283) / 0.239));
          hop = Math.min(want, hop + 2.6 * dt);
          inp.hopHeld = true;
          inp.hopCharge = hop;
        } else if (tHit <= 0.22 && tHit > 0.08 && hop > 0) {
          inp.hopJustReleased = true;
          inp.hopCharge = hop;
          hop = 0;
        }
      }
    }
    o.tweak?.(inp, { t, s: curS, state: s, target });

    landed = null;
    crashedNow = null;
    hopped = false;
    const before = { x: s.x, y: s.y, z: s.z, speed: s.speed };
    p.step(dt, inp, w);
    t += dt;
    step++;
    const n = p.state;

    if (wasGrounded && !n.grounded && !n.crashed) {
      const vh = Math.hypot(n.vx, n.vz);
      air = {
        takeoffS: curS, takeoffSpeed: Math.hypot(vh, n.vy), takeoffAngle: Math.atan2(n.vy, Math.max(0.01, vh)), takeoffVh: vh, takeoffVy: n.vy,
        fromHop: hopped, landS: curS, distance: 0, drop: 0, airTime: 0, peak: 0, landSpeed: 0, landSlope: 0, into: NaN, quality: 'none', heavy: 0,
        x: before.x, y: before.y, z: before.z, t0: t - dt,
      };
    }
    if (air && !n.grounded) air.peak = Math.max(air.peak, n.airPeakHeight);
    if (crashedNow) {
      res.crashes.push({ t, s: curS, speed: prevSpeed, reason: crashedNow, airborne: !wasGrounded });
      closeAir(n, crashedNow);
    } else if (!wasGrounded && n.grounded) {
      closeAir(n, null);
    }
    wasGrounded = n.grounded && !n.crashed;
    prevSpeed = n.speed;
    if (n.speed > res.maxSpeed) res.maxSpeed = n.speed;
    if (every > 0 && step % every === 0) {
      const g = n.trailS >= 0 ? n.trailS : lastS;
      const loc = trail.locate(n.x, n.z, 20);
      res.samples.push({ t, s: g, speed: n.speed, grounded: n.grounded, y: n.y, lat: loc ? loc.lat : NaN, sliding: n.sliding, brake, throttle });
    }
  }
  res.time = t;
  res.s = lastS;
  res.avgSpeed = t > 0 ? (lastS - startS) / t : 0;
  return res;
}

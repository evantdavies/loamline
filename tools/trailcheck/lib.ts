/**
 * trailcheck: measure a trail against the real physics with the reference rider (tools/sim/rider.ts).
 *
 *   jumps    lip speed of each reference ride, where it came down relative to the knuckle and the end
 *            of the landing, and the lip-speed window that lands on the landing (found by sweeping the
 *            entry speed over that one jump)
 *   corners  entry speed of each reference ride against the speed the corner holds (found by riding
 *            the corner faster and faster until the bike leaves the tread or crashes)
 *   profile  length, drop, grades, speed by distance, time
 *
 * Nothing here knows a speed: every number is measured from whatever physics is in the tree.
 */
import type { Difficulty } from '../../src/physics/Difficulty';
import type { BikeSpec } from '../../src/types';
import type { RoughPiece, Trail, TrailCorner, TrailFeature } from '../../src/world/Trail';
import { cornerSpeeds, rideTrail, type AirSpan, type RideOptions, type RideResult, type SimWorld } from '../sim/rider';

export type Verdict = 'rolled' | 'short' | 'sweet' | 'long' | 'crash';

export interface LandingZone {
  lipS: number;
  /** Start of the landing slope (trail distance). */
  knuckleS: number;
  /** End of the straight landing slope. */
  landEndS: number;
  /** True when the piece recorded these itself; false when they were read off its shape. */
  designed: boolean;
}

/** Height of the trail surface on a lane's line at trail distance s. */
export function surfaceY(world: SimWorld, s: number, lat = 0): number {
  const p = world.trail.poseAt(s, lat);
  return world.sampleGround(p.x, p.z, 1e6).height;
}

/** Where a jump's landing slope starts and ends. Older pieces do not say, so read it off their shape. */
export function landingZone(world: SimWorld, f: TrailFeature): LandingZone {
  const lipS = f.s0 + (f.lipAt ?? 0);
  if (f.knuckleAt !== undefined && f.landEndAt !== undefined) {
    return { lipS, knuckleS: f.s0 + f.knuckleAt, landEndS: f.s0 + f.landEndAt, designed: true };
  }
  const lat = f.lat ?? 0;
  const trail = world.trail;
  const step = 0.2;
  const gradeAt = (s: number): number => trail.pts[Math.max(0, Math.min(trail.pts.length - 1, Math.round(s / trail.ds)))].grade;
  // The landing is the longest stretch past the lip that falls clearly faster than the trail does.
  let best: [number, number] | null = null;
  let run: [number, number] | null = null;
  for (let s = lipS + 0.8; s < f.s0 + f.len + 3; s += step) {
    const slope = (surfaceY(world, s + step, lat) - surfaceY(world, s, lat)) / step;
    if (slope < gradeAt(s) - 0.14 && slope > -2.5) {
      run = run ? [run[0], s + step] : [s, s + step];
      if (!best || run[1] - run[0] > best[1] - best[0]) best = run;
    } else run = null;
  }
  if (!best) return { lipS, knuckleS: lipS + 0.4, landEndS: lipS + 0.4, designed: false };
  return { lipS, knuckleS: best[0], landEndS: best[1], designed: false };
}

export function classify(z: LandingZone, air: AirSpan | null): Verdict {
  if (!air) return 'rolled';
  if (air.quality === 'crash') return 'crash';
  if (air.landS < z.knuckleS - 0.3) return 'short';
  if (air.landS > z.landEndS + 0.3) return 'long';
  return 'sweet';
}

/** The air that left from this lip in a ride, if the bike left the ground there. */
export function airAt(r: RideResult, z: LandingZone): AirSpan | null {
  let best: AirSpan | null = null;
  for (const a of r.airs) {
    if (a.fromHop) continue;
    if (a.takeoffS < z.lipS - 3 || a.takeoffS > z.lipS + 1.5) continue;
    if (!best || a.distance > best.distance) best = a;
  }
  return best;
}

export interface SweepPoint {
  startSpeed: number;
  lipSpeed: number;
  verdict: Verdict;
  /** Touchdown relative to the knuckle (m, + = past it) and to the end of the landing (m, + = past it). */
  pastKnuckle: number;
  pastEnd: number;
  flight: number;
  airTime: number;
  quality: AirSpan['quality'] | 'none';
  into: number;
}

export interface JumpReport {
  index: number;
  feature: TrailFeature;
  zone: LandingZone;
  sweep: SweepPoint[];
  /** Lip speeds (m/s) that land between the knuckle and the end of the landing without a crash. */
  window: [number, number] | null;
  /** Lowest lip speed at which the bike leaves the ground at all. */
  flies: number | null;
}

const laneOf = (trail: Trail, f: TrailFeature): RideOptions['lane'] => (f.lane === undefined ? 'safe' : f.lane < 0 ? 'left' : 'right');

/** Speed of a ride at trail distance s (first sample at or past it). */
export function speedAt(r: RideResult, s: number): number {
  for (const q of r.samples) if (q.s >= s) return q.speed;
  return NaN;
}

/**
 * Speed along the ground as the bike reaches a lip: the last sample with the wheels down before it.
 * (The first airborne sample reports horizontal speed, which is lower on a steep lip.)
 */
export function lipSpeedOf(r: RideResult, lipS: number): number {
  let v = NaN;
  for (const q of r.samples) {
    if (q.s > lipS + 0.4) break;
    if (q.grounded && q.s > lipS - 5) v = q.speed;
  }
  return Number.isFinite(v) ? v : speedAt(r, lipS);
}

/**
 * The rolling reference ride: no pedalling after the gate and no brakes, except where the trail
 * demands them. It brakes for corners (to the speed the corner holds with `cornerG` of side grip
 * plus its banking) and for technical pieces (to the speed they were built for), and never for a
 * jump. This is the speed jumps and berms are sized for.
 */
export function rollingOpts(world: SimWorld, o: { cornerG?: number; brakePlan?: number; lane?: RideOptions['lane'] } = {}): RideOptions {
  const trail = world.trail;
  const a = o.brakePlan ?? 4;
  const limit = techLimits(world, o.cornerG ?? 0.5, o.lane);
  return {
    policy: 'coast',
    lane: o.lane,
    tweak: (inp, ctx) => {
      const i0 = Math.max(0, Math.floor(ctx.s / trail.ds));
      const i1 = Math.min(limit.length - 1, i0 + Math.ceil(70 / trail.ds));
      let target = Infinity;
      for (let i = i0; i <= i1; i++) {
        const vc = limit[i];
        if (vc === Infinity) continue;
        const d = i * trail.ds - ctx.s;
        target = Math.min(target, Math.sqrt(vc * vc + 2 * a * Math.max(0, d - 2)));
      }
      const over = ctx.state.speed - target;
      if (over > 0.15 && ctx.state.grounded) {
        inp.brake = Math.min(1, 0.25 + over * 0.35);
        inp.throttle = 0;
      }
    },
  };
}

/**
 * Per-metre speed limit from corners and technical pieces (Infinity where there is none). With a lane,
 * a technical piece in the other lane of a split does not count.
 */
export function techLimits(world: SimWorld, cornerG: number, lane?: RideOptions['lane']): Float64Array {
  const trail = world.trail;
  const limit = cornerSpeeds(world, cornerG);
  // A berm built for a speed is meant to be railed at rolling speed: the rolling rider does not
  // brake for it. (If it cannot hold that speed, the corner report says so.)
  for (const c of trail.corners) {
    if (c.kind !== 'berm' || c.designSpeed === undefined) continue;
    const i0 = Math.max(0, Math.floor((c.s0 - 6) / trail.ds));
    const i1 = Math.min(limit.length - 1, Math.ceil((c.s1 + 6) / trail.ds));
    for (let i = i0; i <= i1; i++) limit[i] = Infinity;
  }
  for (const f of trail.feats) {
    if (f.lipAt !== undefined || f.designSpeed === undefined || f.style === 'pump') continue;
    if (lane !== undefined && trail.inLane && !trail.inLane(f, lane)) continue;
    const i0 = Math.max(0, Math.floor(f.s0 / trail.ds));
    const i1 = Math.min(limit.length - 1, Math.ceil((f.s0 + f.len) / trail.ds));
    // Enter at the design speed; inside, anything up to the top of its window.
    for (let i = i0; i <= i1; i++) limit[i] = Math.min(limit[i], i <= i0 + 1 ? f.designSpeed : (f.speedWindow?.[1] ?? f.designSpeed));
  }
  return limit;
}

/**
 * Sweep the entry speed over one jump: start 30 m before the lip at each speed, coast through, and
 * record the lip speed and where the bike came down.
 */
export function sweepJump(world: SimWorld, spec: BikeSpec, level: Difficulty, f: TrailFeature, index: number, opts: { step?: number; max?: number } = {}): JumpReport {
  const trail = world.trail;
  const zone = landingZone(world, f);
  const lane = laneOf(trail, f);
  const split = f.split !== undefined ? trail.splits[f.split] : null;
  // Start on a plain bit of trail: not inside the opening of a split (the lanes are not apart yet).
  let fromS = Math.max(3, zone.lipS - 30);
  if (split) fromS = Math.max(fromS, Math.min(zone.lipS - 6, split.coreStart - 2));
  const toS = Math.min(trail.length - 2, f.s0 + f.len + 14);
  const sweep: SweepPoint[] = [];
  const step = opts.step ?? 0.5;
  for (let u = 2; u <= (opts.max ?? 21) + 1e-6; u += step) {
    const r = rideTrail(world, spec, level, { policy: 'coast', coastPedal: 0, fromS, startSpeed: u, toS, respawn: false, lane, sampleEvery: 1, hopLogs: false, maxTime: 30 });
    const air = airAt(r, zone);
    const lipSpeed = lipSpeedOf(r, zone.lipS);
    if (!(lipSpeed > 0)) continue; // stalled before the lip
    const crashedElsewhere = !air && r.crashes.length > 0;
    sweep.push({
      startSpeed: u,
      lipSpeed,
      verdict: crashedElsewhere ? 'crash' : classify(zone, air),
      pastKnuckle: air ? air.landS - zone.knuckleS : NaN,
      pastEnd: air ? air.landS - zone.landEndS : NaN,
      flight: air ? air.distance : 0,
      airTime: air ? air.airTime : 0,
      quality: air ? air.quality : 'none',
      into: air ? air.into : NaN,
    });
  }
  // The sweet spot: the longest run of consecutive 'sweet' points.
  let window: [number, number] | null = null;
  let run: [number, number] | null = null;
  for (const p of sweep) {
    if (p.verdict === 'sweet') {
      run = run ? [run[0], p.lipSpeed] : [p.lipSpeed, p.lipSpeed];
      if (!window || run[1] - run[0] >= window[1] - window[0]) window = run;
    } else run = null;
  }
  const first = sweep.find((p) => p.verdict !== 'rolled');
  return { index, feature: f, zone, sweep, window, flies: first ? first.lipSpeed : null };
}

export interface CornerReport {
  index: number;
  corner: TrailCorner;
  /** Highest entry speed (m/s at the start of the corner) that stays on the tread without crashing. */
  holds: number;
  /** True when even the fastest speed tried held (the corner is not the limit). */
  open: boolean;
}

/** Ride one corner at an entry speed. True if the bike stays on the tread, upright. */
function cornerHolds(world: SimWorld, spec: BikeSpec, level: Difficulty, c: TrailCorner, startSpeed: number): { ok: boolean; entry: number } {
  const trail = world.trail;
  const fromS = Math.max(3, c.s0 - 22);
  const toS = Math.min(trail.length - 2, c.s1 + 8);
  let worst = 0;
  const r = rideTrail(world, spec, level, {
    policy: 'coast',
    coastPedal: 0,
    fromS,
    startSpeed,
    toS,
    respawn: false,
    hopLogs: false,
    maxTime: 40,
    sampleEvery: 0,
    // Hold the entry speed up to the corner, so the number means "arrived at the corner doing this".
    tweak: (inp, ctx) => {
      if (ctx.s < c.s0) {
        inp.throttle = ctx.state.speed < startSpeed - 0.2 ? 1 : 0;
        inp.brake = ctx.state.speed > startSpeed + 0.2 ? 0.6 : 0;
      } else if (ctx.state.grounded) {
        const loc = trail.locate(ctx.state.x, ctx.state.z, 20);
        if (loc) {
          const over = Math.abs(loc.lat - trail.laneLat(loc.s, 'safe')) - trail.halfWidthAt(loc);
          if (over > worst) worst = over;
        }
      }
    },
  });
  return { ok: r.crashes.length === 0 && r.s >= toS - 1 && worst < 0.35, entry: startSpeed };
}

export function measureCorner(world: SimWorld, spec: BikeSpec, level: Difficulty, c: TrailCorner, index: number): CornerReport {
  const top = 24;
  let lo = 2;
  let hi = top;
  if (cornerHolds(world, spec, level, c, top).ok) return { index, corner: c, holds: top, open: true };
  // Coarse upward scan, then bisect: holding is not perfectly monotonic near the limit.
  for (let u = 4; u < top; u += 2) {
    if (cornerHolds(world, spec, level, c, u).ok) lo = u;
    else {
      hi = u;
      break;
    }
  }
  for (let i = 0; i < 4; i++) {
    const mid = (lo + hi) / 2;
    if (cornerHolds(world, spec, level, c, mid).ok) lo = mid;
    else hi = mid;
  }
  return { index, corner: c, holds: lo, open: false };
}

export interface Profile {
  length: number;
  /** Height lost from the start gate to the finish. */
  drop: number;
  meanGrade: number;
  /** Steepest average grade over any 5 m and any 20 m of the ridden surface. */
  steepest5: number;
  steepest20: number;
  /** Share of the trail's length in each band of surface grade (downhill positive). */
  bands: { label: string; share: number }[];
  /** Mean surface grade by `bin` metres. */
  byDistance: { s: number; grade: number }[];
}

export function trailProfile(world: SimWorld, toS: number, bin = 50): Profile {
  const n = Math.floor(toS);
  const y: number[] = [];
  for (let s = 0; s <= n; s++) y.push(surfaceY(world, s));
  const drop = y[0] - y[n];
  const over = (w: number): number => {
    let m = 0;
    for (let s = 0; s + w <= n; s++) m = Math.min(m, (y[s + w] - y[s]) / w);
    return m;
  };
  const edges: [string, number, number][] = [
    ['climb/flat (> -3 %)', -0.03, 9],
    ['3-8 %', -0.08, -0.03],
    ['8-15 %', -0.15, -0.08],
    ['15-25 %', -0.25, -0.15],
    ['25-40 %', -0.4, -0.25],
    ['40 % +', -9, -0.4],
  ];
  const counts = edges.map(() => 0);
  for (let s = 0; s + 2 <= n; s++) {
    const g = (y[s + 2] - y[s]) / 2;
    const k = edges.findIndex((e) => g >= e[1] && g < e[2]);
    if (k >= 0) counts[k]++;
  }
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  const byDistance: Profile['byDistance'] = [];
  for (let s = 0; s < n; s += bin) {
    const e = Math.min(n, s + bin);
    byDistance.push({ s, grade: (y[e] - y[s]) / (e - s) });
  }
  return {
    length: toS,
    drop,
    meanGrade: -drop / n,
    steepest5: over(5),
    steepest20: over(20),
    bands: edges.map((e, i) => ({ label: e[0], share: counts[i] / total })),
    byDistance,
  };
}

export interface SpeedStats {
  min: number;
  mean: number;
  max: number;
  byDistance: { s: number; speed: number }[];
}

/** Speed of a ride between two trail distances (the start ramp and the finish apron are left out). */
export function speedStats(r: RideResult, fromS: number, toS: number, bin = 50): SpeedStats {
  let min = Infinity;
  let max = 0;
  let sum = 0;
  let cnt = 0;
  const bins = new Map<number, [number, number]>();
  for (const q of r.samples) {
    const k = Math.floor(q.s / bin);
    const b = bins.get(k) ?? [0, 0];
    b[0] += q.speed;
    b[1]++;
    bins.set(k, b);
    if (q.s < fromS || q.s > toS) continue;
    if (q.speed < min) min = q.speed;
    if (q.speed > max) max = q.speed;
    sum += q.speed;
    cnt++;
  }
  return {
    min: cnt ? min : 0,
    mean: cnt ? sum / cnt : 0,
    max,
    byDistance: [...bins.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ s: k * bin, speed: v[0] / v[1] })),
  };
}

/** Triangles in a built world, by the three terrain meshes, the rocks and roots on the tread, and everything else. */
export function triangleCount(world: { group?: unknown; terrain?: unknown }): { terrain: number; ribbon: number; far: number; detail: number; scenery: number; total: number } {
  type Geo = { index: { count: number } | null; attributes: { position?: { count: number } } };
  type Obj = { geometry?: Geo; children?: Obj[]; count?: number; isInstancedMesh?: boolean; name?: string };
  const tris = (o: Obj | undefined): number => {
    if (!o || !o.geometry) return 0;
    const g = o.geometry;
    const n = g.index ? g.index.count / 3 : (g.attributes.position?.count ?? 0) / 3;
    return n * (o.isInstancedMesh ? (o.count ?? 1) : 1);
  };
  const t = (world.terrain ?? {}) as { mesh?: Obj; ribbon?: Obj; farMesh?: Obj };
  let total = 0;
  let detail = 0;
  const walk = (o: Obj | undefined): void => {
    if (!o) return;
    total += tris(o);
    if (o.name === 'trail-detail') detail += tris(o);
    for (const c of o.children ?? []) walk(c);
  };
  walk(world.group as Obj | undefined);
  const terrain = tris(t.mesh);
  const ribbon = tris(t.ribbon);
  const far = tris(t.farMesh);
  return { terrain, ribbon, far, detail, scenery: total - terrain - ribbon - far - detail, total };
}

/** How a ride went through one rough piece (`techRocks`, `techRoots`). */
export interface RoughReport {
  vin: number;
  vout: number;
  /** Rock and root edges met inside the piece, the tallest of them (m), and the speed they cost (m/s). */
  hits: number;
  tallest: number;
  lost: number;
  /** Share of the piece ridden within 0.3 m of the clean line, and within 0.3 m of the middle. */
  onClean: number;
  onStraight: number;
  crash?: string;
}

export function roughReport(world: SimWorld, r: RideResult, p: RoughPiece): RoughReport {
  const trail = world.trail;
  const s1 = p.s0 + p.len;
  let n = 0;
  let clean = 0;
  let straight = 0;
  const lane = p.lane === undefined ? 0 : trail.laneLat((p.s0 + s1) / 2, p.lane < 0 ? 'left' : 'right');
  for (const q of r.samples) {
    if (q.s < p.s0 || q.s > s1 || !Number.isFinite(q.lat)) continue;
    n++;
    const rel = q.lat - lane;
    if (Math.abs(rel - p.clean(q.s - p.s0)) < 0.3) clean++;
    if (Math.abs(rel - p.straight) < 0.3) straight++;
  }
  const edges = r.edges.filter((e) => e.s >= p.s0 - 1 && e.s <= s1 + 1);
  const crash = r.crashes.find((c) => c.s >= p.s0 - 1 && c.s <= s1 + 1);
  return {
    vin: speedAt(r, p.s0),
    vout: speedAt(r, s1),
    hits: edges.length,
    tallest: edges.reduce((m, e) => Math.max(m, e.height), 0),
    lost: edges.reduce((m, e) => m + e.loss, 0),
    onClean: n ? clean / n : NaN,
    onStraight: n ? straight / n : NaN,
    crash: crash?.reason,
  };
}

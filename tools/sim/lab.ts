/**
 * Experiments on synthetic ground: one grade, one corner, one jump. Each rides the real physics
 * with the reference rider and returns a number. Used by `measure.ts` (the tables in the physics
 * status notes) and by the physics tests.
 */
import { airDragOf, coastSpeed, GRAVITY } from '../../src/physics/BikePhysics';
import type { Difficulty } from '../../src/physics/Difficulty';
import type { BikeSpec } from '../../src/types';
import { Trail, TrailBuilder } from '../../src/world/Trail';
import { rideTrail, type AirSpan, type SimWorld } from './rider';
import { simWorld, straightTrail } from './world';

/** Speed at the end of a long straight, coasting. */
export function terminal(spec: BikeSpec, grade: number, level: Difficulty = 'expert', surface?: string): number {
  const len = 1500;
  const w = simWorld(straightTrail(grade, len, surface ? { surface: { surface: surface as never } } : {}));
  const r = rideTrail(w, spec, level, { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: Math.max(4, coastSpeed(spec, grade) * 0.9), toS: len - 20, sampleEvery: 30, maxTime: 400 });
  return r.finished ? r.samples[r.samples.length - 1].speed : 0;
}

/** Distance (m) and time (s) to stop from v0 on a straight of this grade. */
export function stopping(spec: BikeSpec, grade: number, v0: number, lever: number, pitch: number, level: Difficulty = 'expert', surface?: string): { dist: number; time: number; crash: string } {
  const w = simWorld(straightTrail(grade, 260, surface ? { surface: { surface: surface as never } } : {}));
  let s0 = -1;
  let t0 = 0;
  let dist = NaN;
  let time = NaN;
  const r = rideTrail(w, spec, level, {
    policy: 'coast', coastPedal: 0, fromS: 20, startSpeed: v0, toS: 250, respawn: false, sampleEvery: 0, maxTime: 40,
    tweak(inp, c) {
      // Roll 0.3 s to settle on the suspension, then brake.
      if (c.t < 0.3) return;
      if (s0 < 0) {
        s0 = c.s;
        t0 = c.t;
      }
      inp.brake = lever;
      inp.pitch = pitch;
      if (c.state.speed < 0.3 && Number.isNaN(dist)) {
        dist = c.s - s0;
        time = c.t - t0;
      }
    },
  });
  return { dist, time, crash: r.crashes[0]?.reason ?? '' };
}

/**
 * Fastest speed (m/s, at the start of the turn) the reference rider carries round a 135-degree
 * corner of this radius cleanly: on the tread, tyres not sliding, no crash.
 */
export function cornerLimit(spec: BikeSpec, radius: number, berm: number | 'auto', level: Difficulty = 'expert', grade = -0.08): number {
  const t = new TrailBuilder({ y: 60, heading: 0, width: 5 });
  t.seg(60, { grade });
  const arc = Math.PI * radius * 0.75; // 135 degrees
  t.seg(arc, { turn: 135, berm, grade });
  t.seg(40, { grade });
  const w = simWorld(t.build());
  let best = 0;
  for (let v = 4; v <= 20; v += 0.5) {
    const r = rideTrail(w, spec, level, { policy: 'coast', coastPedal: 0, fromS: 48, startSpeed: v, toS: 60 + arc + 20, respawn: false, sampleEvery: 1, maxTime: 60 });
    const inTurn = r.samples.filter((x) => x.s > 58 && x.s < 62 + arc);
    // A left turn: the outside (where a berm stands) is the rider's right, lat > 0.
    const out = inTurn.reduce((m, x) => Math.max(m, x.lat), 0);
    const cut = inTurn.reduce((m, x) => Math.max(m, -x.lat), 0);
    const slid = inTurn.reduce((m, x) => Math.max(m, x.sliding), 0);
    if (r.finished && r.crashes.length === 0 && out < 2.6 && cut < 2.4 && slid < 0.5) best = v;
    else if (v > best + 1.5) break;
  }
  return best;
}

/** Ballistic flight with the bike's air drag: distance flown when it comes back down to `drop` metres below the lip. */
export function flight(spec: BikeSpec, lipSpeed: number, lipDeg: number, drop = 0): { dist: number; time: number; peak: number } {
  const k = airDragOf(spec);
  const a = (lipDeg * Math.PI) / 180;
  let vx = lipSpeed * Math.cos(a);
  let vy = lipSpeed * Math.sin(a);
  let x = 0;
  let y = 0;
  let t = 0;
  let peak = 0;
  const dt = 1 / 600;
  while (t < 10) {
    const sp = Math.hypot(vx, vy);
    vx -= k * sp * vx * dt;
    vy -= (GRAVITY + k * sp * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    t += dt;
    if (y > peak) peak = y;
    if (vy < 0 && y <= -drop) break;
  }
  return { dist: x, time: t, peak };
}

/** Greatest sideways acceleration (m/s^2) the bike reaches on a wide flat pad, steering hard from v0. */
export function lateralPeak(spec: BikeSpec, v0: number, steer: number, lean: number, level: Difficulty = 'expert', surface = 'dirt'): { a: number; slide: number; crash: string; lost: number } {
  const w = simWorld(straightTrail(0, 200, { width: 90, surface: { surface: surface as never } }));
  let a = 0;
  let slide = 0;
  let vEnd = v0;
  const r = rideTrail(w, spec, level, {
    policy: 'coast', coastPedal: 0, fromS: 30, startSpeed: v0, toS: 190, respawn: false, sampleEvery: 0, maxTime: 2.2,
    tweak(inp, c) {
      inp.steer = c.t < 0.3 ? 0 : steer;
      inp.lean = c.t < 0.3 ? 0 : lean;
      if (c.t > 0.5) {
        a = Math.max(a, Math.abs(c.state.yawVel * c.state.speed));
        slide = Math.max(slide, c.state.sliding);
      }
      vEnd = c.state.speed;
    },
  });
  return { a, slide, crash: r.crashes[0]?.reason ?? '', lost: v0 - vEnd };
}

/** One pass over a jump at a chosen approach speed. */
export interface JumpPass {
  /** Speed (m/s) the rider was placed at, `runIn` metres before the lip. */
  entry: number;
  /** The air off the lip (null if the bike rolled it). */
  air: AirSpan | null;
  /** Metres past the lip where it touched down. */
  landedAt: number;
  /** Speed (m/s) 10 m past the end of the feature (NaN after a crash). */
  after: number;
  crash: string;
}

/**
 * Ride the first jump on `trail` (the first feature with a lip) once per entry speed. The rider is
 * placed `runIn` metres before the lip at that speed and coasts: no pedals, no brakes.
 */
export function jumpSweep(world: SimWorld, spec: BikeSpec, level: Difficulty, entries: number[], runIn = 14): JumpPass[] {
  const trail: Trail = world.trail;
  const f = trail.feats.find((x) => x.lipAt !== undefined);
  if (!f) throw new Error('jumpSweep: the trail has no jump');
  const lipS = f.s0 + (f.lipAt ?? 0);
  const end = f.s0 + f.len;
  return entries.map((entry) => {
    const r = rideTrail(world, spec, level, { policy: 'coast', coastPedal: 0, fromS: lipS - runIn, startSpeed: entry, toS: end + 30, respawn: false });
    const air = r.airs.find((a) => a.takeoffS > lipS - 3 && (a.airTime > 0.2 || a.quality === 'crash')) ?? null;
    return {
      entry,
      air,
      landedAt: air ? air.landS - lipS : NaN,
      after: r.crashes.length ? NaN : (r.samples.find((x) => x.s > end + 10)?.speed ?? NaN),
      crash: r.crashes[0]?.reason ?? '',
    };
  });
}

/** A straight run-in, one table jump, a straight run-out: the standard test jump. */
export function tableTrail(opts: { h?: number; lip?: number; deck?: number; land?: number; grade?: number } = {}): Trail {
  const grade = opts.grade ?? -0.1;
  const t = new TrailBuilder({ y: 80, heading: 0, width: 5 });
  t.seg(60, { grade });
  t.table(opts.h ?? 1.6, { lip: opts.lip ?? 25, deck: opts.deck ?? 7, land: opts.land ?? 28, grade });
  t.seg(80, { grade });
  return t.build();
}

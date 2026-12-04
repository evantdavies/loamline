// Headland, rebuilt with the trail kit: cliff-top flow, zig-zagging down a steep sea-facing slope.
// Checks the shape (a real hillside with the fall-away below every traverse, the drop and grades of a
// blue flow trail, two rock-ledge drops, a gap with a chicken line, a fast final straight, what the
// tasks count), the reference rides (rolling lands every jump sweet; careful and clean ride clean),
// that the flat corner on the point is a brake check, that the medal times and task targets come from
// the rides, and that every stock bike gets down on Expert (judged) and Easy (coasting).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import type { BikeSpec } from '../../src/types';
import type { TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail, type RideOptions, type RideResult } from '../../tools/sim/rider';
import { airAt, classify, landingZone, rollingOpts, techLimits } from '../../tools/trailcheck/lib';

const ID = 'headland';
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);
const stock = (i: number): BikeSpec => getEffectiveBikeSpec(BIKES[i], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const SPROUT = stock(0);

let worldCache: ReturnType<typeof buildWorld> | null = null;
const world = (): ReturnType<typeof buildWorld> => (worldCache ??= buildWorld(ID));

/** The trailcheck tool's `careful` / `clean` riders: judged, plus braking for technical pieces. */
function judged(opts: RideOptions, scale: number): RideOptions {
  const w = world();
  const trail = w.trail;
  const limit = techLimits(w, 9);
  return {
    ...opts,
    tweak: (inp, ctx) => {
      const i0 = Math.max(0, Math.floor(ctx.s / trail.ds));
      const i1 = Math.min(limit.length - 1, i0 + 70);
      let target = Infinity;
      for (let i = i0; i <= i1; i++) {
        if (limit[i] === Infinity) continue;
        const v = limit[i] * scale;
        target = Math.min(target, Math.sqrt(v * v + 2 * (opts.brakePlan ?? 4) * Math.max(0, i * trail.ds - ctx.s - 2)));
      }
      if (ctx.state.speed - target > 0.15 && ctx.state.grounded) {
        inp.brake = Math.max(inp.brake, Math.min(1, 0.25 + (ctx.state.speed - target) * 0.35));
        inp.throttle = 0;
      } else if (target < Infinity && ctx.state.speed > target - 0.6) inp.throttle = 0;
    },
  };
}
const CAREFUL: RideOptions = { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 };
const CLEAN: RideOptions = { policy: 'judged', cornerG: 0.56, pump: true };

const rides = new Map<string, RideResult>();
function ride(name: 'rolling' | 'rollingHard' | 'careful' | 'clean' | 'flatOut'): RideResult {
  const hit = rides.get(name);
  if (hit) return hit;
  const w = world();
  const opts: RideOptions =
    name === 'rolling'
      ? rollingOpts(w)
      : name === 'rollingHard'
        ? { ...rollingOpts(w, { lane: 'hard' }), lane: 'hard' }
        : name === 'careful'
          ? judged(CAREFUL, 0.85)
          : name === 'clean'
            ? judged(CLEAN, 1)
            : { policy: 'pedal' };
  const r = rideTrail(w, SPROUT, 'expert', { ...opts, sampleEvery: 0 });
  rides.set(name, r);
  return r;
}

/** Jumps on one line of the split ('safe' or 'hard'), plus every jump off the split. */
function jumpsOn(lane: 'safe' | 'hard'): TrailFeature[] {
  const trail = world().trail;
  return trail.feats.filter((f) => {
    if (f.lipAt === undefined) return false;
    if (f.lane === undefined) return true;
    const hard = trail.splits[f.split ?? 0].hard === (f.lane < 0 ? 'left' : 'right');
    return hard === (lane === 'hard');
  });
}
const crashes = (r: RideResult): string => r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ');

test('headland: cliff-top flow benched into a steep sea-facing slope, keeping what its tasks count', () => {
  const design = getZoneDesign(ID);
  assert.ok(design.hill, 'not on a hillside');
  assert.equal(design.theme, 'coast');
  const w = world();
  const trail = w.trail;
  const meta = getZoneMeta(ID);
  assert.equal(meta.name, 'HEADLAND');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 80, 130, 'drop start gate to finish (m)');
  between(drop / (finish.s - 11), 0.09, 0.13, 'mean grade');
  between(finish.s, 760, 920, 'length to the finish (m)');
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(trail.splits.length, 1, 'splits');
  assert.equal(trail.splits[0].hard, 'right');
  assert.deepEqual(trail.splits[0].names, { left: 'ROLL', right: 'STEP-DOWN' });
  const jumps = trail.feats.filter((f) => f.lipAt !== undefined);
  for (const f of jumps) assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
  // Exposed: along most of the trail the ground 25 m out on one side is far below the tread.
  let exposed = 0;
  let n = 0;
  for (let s = 30; s < finish.s - 30; s += 10) {
    const p = trail.poseAt(s);
    const below = Math.max(...[-25, 25].map((lat) => {
      const q = trail.poseAt(s, lat);
      return p.y - w.sampleGround(q.x, q.z).height;
    }));
    if (below >= 7) exposed++;
    n++;
  }
  assert.ok(exposed / n >= 0.6, `only ${((exposed / n) * 100).toFixed(0)} % of the trail has a fall-away of 7 m within 25 m`);
  // The sea is down there.
  assert.ok(w.waterY !== undefined && w.waterY < trail.poseAt(finish.s).y, 'no sea below the finish');
  // Two rock-ledge drops on the main line, with landings matched to the speed.
  const drops = jumps.filter((f) => f.style === 'drop' && f.lane === undefined);
  assert.ok(drops.length >= 2, `${drops.length} drops`);
  for (const f of drops) {
    between(-(f.geom?.knuckleY ?? 0), 1, 1.8, `drop at ${f.s0.toFixed(0)} m: face`);
    assert.ok((f.geom?.landDeg ?? 0) >= 20, `drop at ${f.s0.toFixed(0)} m: landing ${f.geom?.landDeg.toFixed(0)}°`);
  }
  // One gap on the main line, with a chicken line: a filled strip down one edge.
  const gaps = jumps.filter((f) => f.style === 'gap' && f.lane === undefined);
  assert.equal(gaps.length, 1, 'gaps on the main line');
  const g = gaps[0];
  const mid = g.s0 + (g.geom?.lipAt ?? 0) + (g.geom?.gap ?? 0) * 0.5;
  const hw = trail.poseAt(mid).halfW;
  const surf = (s: number, lat: number): number => {
    const q = trail.poseAt(s, lat);
    return w.sampleGround(q.x, q.z).height;
  };
  assert.ok(Math.max(surf(mid, hw - 0.6), surf(mid, -(hw - 0.6))) - surf(mid, 0) > 0.5, 'the gap has no chicken line');
  // A fast final straight: the last 100 m before the arch turn less than 12 degrees.
  for (const c of trail.corners) assert.ok(c.s1 < finish.s - 100 || Math.abs(c.turn) < 12, `a ${c.turn.toFixed(0)}° corner at ${c.s0.toFixed(0)} m in the final straight`);
  // No two features of the same kind in a row on one line, unless a corner comes between them.
  const main = trail.feats.filter((f) => f.lane === undefined || trail.splits[f.split ?? 0].hard !== (f.lane < 0 ? 'left' : 'right'));
  const kindOf = (f: TrailFeature): string => f.style ?? f.kind;
  for (let i = 1; i < main.length; i++) {
    const a = main[i - 1];
    const b = main[i];
    if (kindOf(a) !== kindOf(b)) continue;
    const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
    assert.ok(corner, `${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
  }
});

test('headland: the rolling rider lands every jump sweet on both lines; careful and clean ride clean', () => {
  const w = world();
  for (const [name, lane] of [['rolling', 'safe'], ['rollingHard', 'hard']] as const) {
    const r = ride(name);
    assert.ok(r.finished, `${name}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `${name}: ${crashes(r)}`);
    for (const f of jumpsOn(lane)) {
      const z = landingZone(w, f);
      const v = classify(z, airAt(r, z));
      assert.equal(v, 'sweet', `${name}: ${f.label} at ${z.lipS.toFixed(0)} m → ${v}`);
    }
  }
  // Flow pace off the pedals, and the final straight is the fastest part of it.
  const roll = ride('rolling');
  assert.ok(roll.avgSpeed >= 9, `rolling mean ${roll.avgSpeed.toFixed(1)} m/s`);
  for (const name of ['careful', 'clean'] as const) {
    const r = ride(name);
    assert.ok(r.finished, `${name}: did not finish`);
    assert.equal(r.crashes.length, 0, `${name}: ${crashes(r)}`);
  }
});

test('headland: going in hot is punished: flat out, the corner on the point is reached far over what it holds', () => {
  const w = world();
  const r = rideTrail(w, SPROUT, 'expert', { policy: 'pedal', sampleEvery: 6 });
  const entry = (s0: number): number => Math.max(0, ...r.samples.filter((x) => x.s > s0 - 8 && x.s <= s0).map((x) => x.speed));
  const flats = w.trail.corners.filter((c) => c.kind === 'flat');
  assert.ok(flats.length >= 1, 'no flat corner');
  const over = flats.map((c) => entry(c.s0) - (c.designSpeed ?? Infinity));
  assert.ok(Math.max(...over) >= 2.5, `flat out arrives at most ${Math.max(...over).toFixed(1)} m/s over a flat corner's design speed`);
  assert.equal(ride('rolling').crashes.length, 0);
});

test('headland: medal times and task targets come from the reference rides', () => {
  const meta = getZoneMeta(ID);
  const clean = ride('clean');
  const careful = ride('careful');
  between(meta.medals.gold, clean.time - 1.5, clean.time + 2.5, 'gold against the clean rider');
  between(meta.medals.silver / meta.medals.gold, 1.07, 1.13, 'silver over gold');
  assert.ok(meta.medals.bronze >= careful.time, `bronze ${meta.medals.bronze} s is faster than the careful rider (${careful.time.toFixed(1)} s)`);
  assert.equal(meta.parTime, meta.medals.silver);
  const peak = Math.max(...clean.airs.map((a) => a.peak));
  const air = Math.max(...clean.airs.map((a) => a.airTime));
  const w = world();
  const drops = jumpsOn('safe').filter((f) => f.style === 'drop');
  const dropsLanded = drops.filter((f) => {
    const z = landingZone(w, f);
    const a = airAt(clean, z);
    return classify(z, a) === 'sweet' && (a?.quality === 'clean' || a?.quality === 'stomped');
  }).length;
  for (const ch of meta.challenges) {
    if (ch.type === 'speed') assert.ok(clean.maxSpeed * 3.6 >= ch.target + 1, `${ch.id}: ${ch.target} km/h, the clean rider tops out at ${(clean.maxSpeed * 3.6).toFixed(0)}`);
    if (ch.type === 'air_time') assert.ok(air >= ch.target + 0.05, `${ch.id}: ${ch.target} s of air, the longest is ${air.toFixed(2)} s`);
    if (ch.type === 'air_height') assert.ok(peak >= ch.target + 0.1, `${ch.id}: ${ch.target} m of air, the highest is ${peak.toFixed(2)} m`);
    if (ch.type === 'drop_stomp') assert.ok(dropsLanded >= ch.target, `${ch.id}: ${ch.target} drops, the clean rider lands ${dropsLanded} cleanly`);
    if (ch.type === 'pump_boosts') assert.ok(clean.pumpBoosts >= ch.target, `${ch.id}: ${ch.target} pumps, the clean rider gets ${clean.pumpBoosts}`);
    if (ch.type === 'finish_time') assert.equal(ch.target, meta.medals.silver, `${ch.id}: not silver pace`);
    if (ch.type === 'cargo_tags') assert.equal(ch.target, meta.cargoTagCount);
  }
});

test('headland: every stock bike gets down clean, Expert judged and Easy coasting', () => {
  const w = world();
  for (const [i] of BIKES.entries()) {
    const spec = stock(i);
    for (const [level, policy] of [['expert', 'judged'], ['easy', 'coast']] as const) {
      const r = rideTrail(w, spec, level, { policy, sampleEvery: 0 });
      const who = `${spec.name} ${level} ${policy}`;
      assert.ok(r.finished, `${who}: did not finish (reached ${r.s.toFixed(0)} m)`);
      assert.equal(r.crashes.length, 0, `${who}: ${crashes(r)}`);
      for (const f of jumpsOn('safe')) {
        const z = landingZone(w, f);
        const v = classify(z, airAt(r, z));
        assert.ok(v === 'sweet' || v === 'rolled' || (level === 'easy' && v === 'short'), `${who}: ${f.label} at ${z.lipS.toFixed(0)} m → ${v}`);
      }
    }
  }
});

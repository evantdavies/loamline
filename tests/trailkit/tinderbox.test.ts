// Tinderbox, rebuilt with the trail kit: fast flow down an autumn hillside, the fastest trail in the
// game. Checks the shape (a real hillside, the drop and grades of a fast flow trail, what the tasks
// count), the reference rides (rolling lands every jump sweet; careful and clean ride clean), that the
// flat corners really are brake checks, that the medal times and task targets come from the rides,
// and that every stock bike gets down on Expert (judged) and Easy (coasting).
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

const ID = 'tinderbox';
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

test('tinderbox: a fast flow trail benched into a real hillside, keeping what its tasks count', () => {
  const design = getZoneDesign(ID);
  assert.ok(design.hill, 'not on a hillside');
  assert.equal(design.theme, 'autumn');
  const trail = design.build();
  const meta = getZoneMeta(ID);
  assert.equal(meta.name, 'TINDERBOX');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 90, 140, 'drop start gate to finish (m)');
  between(drop / (finish.s - 11), 0.1, 0.15, 'mean grade');
  between(finish.s, 720, 900, 'length to the finish (m)');
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(trail.splits.length, 1, 'splits');
  assert.equal(trail.splits[0].hard, 'right');
  assert.deepEqual(trail.splits[0].names, { left: 'TABLE', right: 'GAP' });
  // Every jump is speed-designed, and they are sized for real trail speed.
  const jumps = trail.feats.filter((f) => f.lipAt !== undefined);
  assert.ok(jumps.length >= 6, `${jumps.length} jumps`);
  for (const f of jumps) assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
  const burn = jumps.filter((f) => f.style === 'tabletop' && f.lane === undefined).map((f) => f.designSpeed ?? 0);
  assert.ok(Math.max(...burn) >= 10.5, `fastest table built for ${Math.max(...burn).toFixed(1)} m/s`);
  for (const f of jumps.filter((x) => x.style === 'tabletop' || x.style === 'gap')) {
    between(f.geom?.lipDeg ?? 0, 11, 16, `${f.label} at ${f.s0.toFixed(0)} m: lip angle (fast tables have flat lips)`);
    between(f.geom?.gap ?? 0, 5.5, 12, `${f.label} at ${f.s0.toFixed(0)} m: lip to knuckle`);
  }
  const big = jumps.find((f) => f.style === 'stepdown');
  assert.ok(big?.geom, 'no step-down');
  assert.ok(-big.geom.knuckleY >= 2.5, `the big step-down's knuckle is only ${(-big.geom.knuckleY).toFixed(1)} m below its lip`);
  // Brake checks: unbanked corners built for less than the speed the trail arrives at them with.
  const flats = trail.corners.filter((c) => c.kind === 'flat');
  assert.ok(flats.length >= 2, `${flats.length} flat corners`);
  for (const c of flats) between(c.bank, -2, 2, `flat corner at ${c.s0.toFixed(0)} m: bank`);
  assert.ok(trail.corners.filter((c) => c.kind === 'berm').length >= 7, 'berms');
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

test('tinderbox: the rolling rider lands every jump sweet on both lines; careful and clean ride clean', () => {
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
  // The fastest trail in the game: rolling, off the pedals, it carries 10+ m/s and passes 13.5 m/s.
  const roll = ride('rolling');
  assert.ok(roll.avgSpeed >= 10, `rolling mean ${roll.avgSpeed.toFixed(1)} m/s`);
  assert.ok(roll.maxSpeed >= 13.5, `rolling top speed ${roll.maxSpeed.toFixed(1)} m/s`);
  for (const name of ['careful', 'clean'] as const) {
    const r = ride(name);
    assert.ok(r.finished, `${name}: did not finish`);
    assert.equal(r.crashes.length, 0, `${name}: ${crashes(r)}`);
  }
});

test('tinderbox: going in hot is punished: flat out, a flat corner is reached far over what it was built for', () => {
  const w = world();
  // The rider who never brakes, sampled every 6 steps (0.1 s).
  const r = rideTrail(w, SPROUT, 'expert', { policy: 'pedal', sampleEvery: 6 });
  const entry = (s0: number): number => Math.max(0, ...r.samples.filter((x) => x.s > s0 - 8 && x.s <= s0).map((x) => x.speed));
  const flats = w.trail.corners.filter((c) => c.kind === 'flat');
  const over = flats.map((c) => entry(c.s0) - (c.designSpeed ?? Infinity));
  assert.ok(Math.max(...over) >= 3.5, `flat out arrives at most ${Math.max(...over).toFixed(1)} m/s over a flat corner's design speed`);
  // ...while the rolling rider, braking for it, gets round every one of them.
  const roll = ride('rolling');
  assert.equal(roll.crashes.length, 0);
});

test('tinderbox: medal times and task targets come from the reference rides', () => {
  const meta = getZoneMeta(ID);
  const clean = ride('clean');
  const careful = ride('careful');
  between(meta.medals.gold, clean.time - 1.5, clean.time + 2.5, 'gold against the clean rider');
  between(meta.medals.silver / meta.medals.gold, 1.07, 1.13, 'silver over gold');
  assert.ok(meta.medals.bronze >= careful.time, `bronze ${meta.medals.bronze} s is faster than the careful rider (${careful.time.toFixed(1)} s)`);
  assert.equal(meta.parTime, meta.medals.silver);
  const peak = Math.max(...clean.airs.map((a) => a.peak));
  const air = Math.max(...clean.airs.map((a) => a.airTime));
  const landed = clean.airs.filter((a) => a.quality === 'clean' || a.quality === 'stomped').length;
  for (const ch of meta.challenges) {
    if (ch.type === 'speed') assert.ok(clean.maxSpeed * 3.6 >= ch.target + 1, `${ch.id}: ${ch.target} km/h, the clean rider tops out at ${(clean.maxSpeed * 3.6).toFixed(0)}`);
    if (ch.type === 'air_time') assert.ok(air >= ch.target + 0.05, `${ch.id}: ${ch.target} s of air, the longest is ${air.toFixed(2)} s`);
    if (ch.type === 'air_height') assert.ok(peak >= ch.target + 0.1, `${ch.id}: ${ch.target} m of air, the highest is ${peak.toFixed(2)} m`);
    if (ch.type === 'clean_landings') assert.ok(landed >= ch.target, `${ch.id}: ${ch.target} clean landings, the clean rider lands ${landed}`);
    if (ch.type === 'pump_boosts') assert.ok(clean.pumpBoosts >= ch.target, `${ch.id}: ${ch.target} pumps, the clean rider gets ${clean.pumpBoosts}`);
    if (ch.type === 'finish_time') assert.equal(ch.target, meta.medals.silver, `${ch.id}: not silver pace`);
    if (ch.type === 'cargo_tags') assert.equal(ch.target, meta.cargoTagCount);
  }
  // The boardwalk is long enough for the timber task.
  const wood = meta.challenges.find((c) => c.type === 'wood_ride');
  const bridge = world().trail.markers.find((m) => m.kind === 'bridge');
  if (wood) assert.ok(bridge && bridge.data.len >= wood.target + 4, `${wood.id}: ${wood.target} m of timber, the bridge is ${bridge?.data.len} m`);
});

test('tinderbox: every stock bike gets down clean, Expert judged and Easy coasting', () => {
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

// Night Shift: the black jump park, rebuilt with the trail kit on a hillside. Checks what the trail
// is (the biggest jumps in the game: 10-14 m tables and gaps, a step-up, a big step-down, a rhythm
// section, gaps only in the hard lane with a rollable twin beside each, 12-18 % run-ins, black
// windows), then rides it: the rolling rider down both lanes lands every jump sweet, the slowest and
// fastest stock bikes ride it clean on Expert (judging the lips) and on Easy (coasting), flat out
// does not get away with it, and the medal times and task targets in src/data/zones.ts are what the
// reference riders actually do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import type { BikeSpec } from '../../src/types';
import type { TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail, type RideOptions, type RideResult } from '../../tools/sim/rider';
import { airAt, classify, landingZone, rollingOpts } from '../../tools/trailcheck/lib';

const ID = 'night_shift';
const stock = (i: number): BikeSpec => getEffectiveBikeSpec(BIKES[i], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);
const world = buildWorld(ID);
const trail = world.trail;
const meta = getZoneMeta(ID);
const jumps = trail.feats.filter((f) => f.lipAt !== undefined);
const isHard = (f: TrailFeature): boolean => f.lane !== undefined && trail.splits[f.split ?? 0].hard === (f.lane < 0 ? 'left' : 'right');
const onLine = (f: TrailFeature, lane: 'safe' | 'hard'): boolean => f.lane === undefined || isHard(f) === (lane === 'hard');
const kindOf = (f: TrailFeature): string => f.style ?? f.kind;
/** Lip to knuckle, m: the deck of a table, the gap of a double. */
const deck = (f: TrailFeature): number => f.geom?.gap ?? 0;

function verdicts(r: RideResult, lane: 'safe' | 'hard'): string[] {
  return jumps.filter((f) => onLine(f, lane)).map((f) => {
    const z = landingZone(world, f);
    return `${kindOf(f)}@${z.lipS.toFixed(0)}:${classify(z, airAt(r, z))}`;
  });
}
const crashes = (r: RideResult): string => r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ');

test('night_shift is a black jump park on a hillside with the biggest jumps in the game', () => {
  assert.ok(getZoneDesign(ID).hill, 'not on a hillside');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 80, 200, 'drop start gate to finish (m)');
  between(drop / (finish.s - 11), 0.11, 0.16, 'mean grade');
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(trail.splits.length, 1, 'splits');
  const sp = trail.splits[0];
  assert.equal(sp.hard, 'right');
  assert.deepEqual(sp.names, { left: 'TABLE', right: 'DARK SIDE' });

  for (const f of jumps) {
    assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
    // Black: 1.5-2.5 m/s designed on the gaps; 2-2.5 on the tables, which measures about 3 m/s at the
    // lip (trailcheck --sweep).
    const w = f.speedWindow[1] - f.speedWindow[0];
    if (f.kind === 'double') between(w, 1.5, 2.5, `${kindOf(f)} at ${f.s0.toFixed(0)} m: window`);
    else between(w, 2, 3, `${kindOf(f)} at ${f.s0.toFixed(0)} m: window`);
  }
  const kinds = jumps.map(kindOf);
  for (const k of ['tabletop', 'rhythm', 'stepup', 'stepdown', 'gap']) assert.ok(kinds.includes(k), `no ${k}`);
  // The biggest jumps in the game: the big tables and the gap are 10-14 m lip to knuckle.
  const big = jumps.filter((f) => (kindOf(f) === 'tabletop' && f.lane === undefined) || kindOf(f) === 'gap');
  assert.ok(big.length >= 3);
  for (const f of big) between(deck(f), 10, 14.5, `${kindOf(f)} at ${f.s0.toFixed(0)} m: lip to knuckle`);
  // A big step-down: at least 2 m below the lip line.
  assert.ok(jumps.some((f) => kindOf(f) === 'stepdown' && f.lane === undefined && (f.geom?.knuckleY ?? 0) < -2), 'no big step-down');
  // Gaps only in the hard lane, each with a rollable twin of the same size beside it in the safe lane.
  for (const f of jumps.filter((x) => x.kind === 'double')) {
    assert.ok(isHard(f), `gap at ${f.s0.toFixed(0)} m is not in the hard lane`);
    const twin = jumps.find((x) => x.lane !== undefined && !isHard(x) && x.kind === 'table' && Math.abs(x.s0 + (x.lipAt ?? 0) - f.s0 - (f.lipAt ?? 0)) < 2);
    assert.ok(twin, `gap at ${f.s0.toFixed(0)} m has no rollable twin in the safe lane`);
    between(deck(twin) / deck(f), 0.85, 1.05, `twin of the gap at ${f.s0.toFixed(0)} m: size`);
  }
  // No two features of the same kind in a row on one line, except the rhythm section.
  for (const lane of ['safe', 'hard'] as const) {
    const line = trail.feats.filter((f) => onLine(f, lane));
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1];
      const b = line[i];
      if (kindOf(a) !== kindOf(b) || kindOf(b) === 'rhythm') continue;
      const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
      assert.ok(corner, `${lane}: ${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
    }
  }
});

test('night_shift: the rolling rider lands every jump sweet down both lanes; flat out does not get away with it', () => {
  for (const lane of ['safe', 'hard'] as const) {
    const r = rideTrail(world, stock(0), 'expert', { ...rollingOpts(world, { lane }), lane, sampleEvery: 0 });
    assert.ok(r.finished, `${lane}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `${lane}: ${crashes(r)}`);
    const v = verdicts(r, lane);
    assert.ok(v.every((x) => x.endsWith(':sweet')), `${lane}: ${v.join('  ')}`);
    between(r.avgSpeed, 10, 14, `${lane}: mean rolling speed (m/s)`);
  }
  // Throttle held, never braking: it goes long somewhere, crashes, or slides out of a corner.
  const flat = rideTrail(world, stock(0), 'expert', { policy: 'pedal', sampleEvery: 1 });
  const long = verdicts(flat, 'safe').some((x) => x.endsWith(':long'));
  const slid = flat.samples.some((sm) => sm.sliding > 0.5);
  assert.ok(long || slid || flat.crashes.length > 0, `flat out rode it like the rolling rider: ${verdicts(flat, 'safe').join('  ')}`);
});

test('night_shift rides clean on the slowest and fastest bikes: Expert judging the lips, Easy coasting', () => {
  for (const i of [2, 4]) {
    for (const [level, policy] of [['expert', 'judged'], ['easy', 'coast']] as const) {
      for (const lane of ['safe', 'hard'] as const) {
        const r = rideTrail(world, stock(i), level, { policy, lane, sampleEvery: 0 });
        const who = `${stock(i).name} ${level} ${policy} ${lane}`;
        assert.ok(r.finished, `${who}: did not finish (reached ${r.s.toFixed(0)} m)`);
        assert.equal(r.crashes.length, 0, `${who}: ${crashes(r)}`);
        const v = verdicts(r, lane);
        assert.ok(v.every((x) => x.endsWith(':sweet') || x.endsWith(':rolled') || (level === 'easy' && x.endsWith(':short'))), `${who}: ${v.join('  ')}`);
      }
    }
  }
});

test('night_shift medal times and task targets match the reference riders', () => {
  const sprout = stock(0);
  const clean: RideOptions = { policy: 'judged', cornerG: 0.56, pump: true, sampleEvery: 0 };
  const careful: RideOptions = { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3, sampleEvery: 0 };
  const gold = rideTrail(world, sprout, 'expert', clean);
  const bronze = rideTrail(world, sprout, 'expert', careful);
  const hard = rideTrail(world, sprout, 'expert', { ...clean, lane: 'hard' });
  const rolling = rideTrail(world, sprout, 'expert', { ...rollingOpts(world, { lane: 'hard' }), lane: 'hard', sampleEvery: 0 });
  for (const r of [gold, bronze, hard]) assert.ok(r.finished && r.crashes.length === 0, crashes(r));
  const airs = [...hard.airs, ...rolling.airs];
  const m = meta.medals;
  assert.ok(m.gold < m.silver && m.silver < m.bronze, 'medal order');
  between(gold.time / m.gold, 0.95, 1.02, `gold ${m.gold} s against the clean rider's ${gold.time.toFixed(1)} s`);
  between(m.silver / m.gold, 1.07, 1.11, 'silver against gold');
  between(bronze.time / m.bronze, 0.92, 1.0, `bronze ${m.bronze} s against the careful rider's ${bronze.time.toFixed(1)} s`);
  assert.equal(meta.parTime, m.silver, 'par is silver');
  for (const ch of meta.challenges) {
    if (ch.type === 'finish_time') assert.equal(ch.target, m.silver, `${ch.id}: "silver pace" is not the silver time`);
    if (ch.type === 'cargo_tags') assert.equal(ch.target, meta.cargoTagCount, `${ch.id}`);
    if (ch.type === 'air_time') assert.ok(Math.max(...airs.map((a) => a.airTime)) >= ch.target, `${ch.id}: nobody stays up ${ch.target} s`);
    if (ch.type === 'air_height') assert.ok(Math.max(...airs.map((a) => a.peak)) >= ch.target, `${ch.id}: nobody gets ${ch.target} m up`);
    // A 360 needs about 0.75 s of air on the slowest-turning bike, a backflip about 0.9 s: every
    // spin in one run needs its own jump.
    if (ch.type === 'spin') assert.ok(gold.airs.filter((a) => a.airTime >= 0.75).length >= ch.target, `${ch.id}: fewer than ${ch.target} jumps long enough to spin`);
    if (ch.type === 'backflip') assert.ok(gold.airs.some((a) => a.airTime >= 0.95), `${ch.id}: no jump long enough to flip`);
  }
});

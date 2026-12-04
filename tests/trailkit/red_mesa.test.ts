// Red Mesa: the blue desert jump line, rebuilt with the trail kit on a hillside. Checks what the
// trail is (medium tables, a step-down, a hip, a gap with a way round, big berms, 10-12 %), then
// rides it: the rolling rider down both lanes lands every jump sweet, the slowest and fastest stock
// bikes ride it clean on Expert (judging the lips) and on Easy (coasting), and the medal times and
// task targets in src/data/zones.ts are what the reference riders actually do.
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

const ID = 'red_mesa';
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

/** What happened at every jump on the line a ride took. */
function verdicts(r: RideResult, lane: 'safe' | 'hard'): string[] {
  return jumps.filter((f) => onLine(f, lane)).map((f) => {
    const z = landingZone(world, f);
    return `${kindOf(f)}@${z.lipS.toFixed(0)}:${classify(z, airAt(r, z))}`;
  });
}
const crashes = (r: RideResult): string => r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ');

test('red_mesa is a blue jump line on a hillside: medium tables, a step-down, a hip off a berm, a gap with a way round', () => {
  assert.ok(getZoneDesign(ID).hill, 'not on a hillside');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 80, 200, 'drop start gate to finish (m)');
  between(drop / (finish.s - 11), 0.1, 0.125, 'mean grade');
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(trail.splits.length, 1, 'splits');
  const sp = trail.splits[0];
  assert.equal(sp.hard, 'left');
  assert.deepEqual(sp.names, { left: 'GAP LINE', right: 'ROLLERS' });

  for (const f of jumps) {
    assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
    // Blue: designed 2.2-3 m/s wide, which measures about 3 m/s at the lip (trailcheck --sweep).
    between(f.speedWindow[1] - f.speedWindow[0], 2, 3.1, `${kindOf(f)} at ${f.s0.toFixed(0)} m: window`);
  }
  // Medium tables, 6-9 m lip to knuckle (the gap and the step-down too); the hip a little smaller.
  for (const f of jumps) between(deck(f), kindOf(f) === 'hip' ? 5.5 : 6, 9, `${kindOf(f)} at ${f.s0.toFixed(0)} m: lip to knuckle`);
  const kinds = jumps.map(kindOf);
  for (const k of ['tabletop', 'rhythm', 'stepdown', 'hip', 'gap']) assert.ok(kinds.includes(k), `no ${k}`);
  assert.equal(jumps.filter((f) => kindOf(f) === 'rhythm').length, 3, 'the Rimrock Bench is three tables');
  // The gap is in the hard lane only: the way round is the rollers.
  for (const f of jumps.filter((x) => x.kind === 'double')) assert.ok(isHard(f), `gap at ${f.s0.toFixed(0)} m is not in the hard lane`);
  assert.ok(trail.feats.some((f) => f.lane !== undefined && !isHard(f) && kindOf(f) === 'pump'), 'no rollers in the safe lane');
  // The hip comes straight out of a berm.
  const hip = jumps.find((f) => kindOf(f) === 'hip') as TrailFeature;
  assert.ok(trail.corners.some((c) => c.kind === 'berm' && c.s1 <= hip.s0 && hip.s0 - c.s1 < 12), 'the hip is not off a berm');
  // Big berms link the traverses.
  assert.ok(trail.corners.filter((c) => c.kind === 'berm' && c.radius >= 12).length >= 5, 'not enough big berms');
  // No two features of the same kind in a row on one line, except the rhythm section.
  const main = trail.feats.filter((f) => !isHard(f));
  for (let i = 1; i < main.length; i++) {
    const a = main[i - 1];
    const b = main[i];
    if (kindOf(a) !== kindOf(b) || kindOf(b) === 'rhythm') continue;
    const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
    assert.ok(corner, `${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
  }
});

test('red_mesa: the rolling rider lands every jump sweet, down both lanes', () => {
  for (const lane of ['safe', 'hard'] as const) {
    const r = rideTrail(world, stock(0), 'expert', { ...rollingOpts(world, { lane }), lane, sampleEvery: 0 });
    assert.ok(r.finished, `${lane}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `${lane}: ${crashes(r)}`);
    const v = verdicts(r, lane);
    assert.ok(v.every((x) => x.endsWith(':sweet')), `${lane}: ${v.join('  ')}`);
    between(r.avgSpeed, 9, 12.5, `${lane}: mean rolling speed (m/s)`);
  }
});

test('red_mesa rides clean on the slowest and fastest bikes: Expert judging the lips, Easy coasting', () => {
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

test('red_mesa medal times and task targets match the reference riders', () => {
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
    if (ch.type === 'clean_landings') assert.ok(gold.airs.filter((a) => a.quality === 'clean').length >= ch.target, `${ch.id}: the clean rider lands fewer than ${ch.target} clean`);
  }
});

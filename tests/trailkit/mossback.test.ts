// Mossback: technical singletrack in old-growth forest, built with the trail kit on a hillside.
// Checks the character (drop, grades, a narrow tread, tight flat corners and switchbacks, roots,
// rocks, chutes, a rock roll, small drops), what the tasks count (bells, drops, timber, mud), and
// a handful of real rides through the reference rider: every stock bike on Expert (judged) and on
// Easy (coasting), the rolling rider the trail was fitted for, and a flat-out rider who should not
// get away with it. Measured, never hard-coded: medal times and task targets are read from
// `src/data/zones.ts` and checked against what the rides actually do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import type { BikeSpec } from '../../src/types';
import type { TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail, type RideResult } from '../../tools/sim/rider';
import { airAt, classify, landingZone, rollingOpts } from '../../tools/trailcheck/lib';

const ID = 'mossback';
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);
const stock = (b: (typeof BIKES)[number]): BikeSpec => getEffectiveBikeSpec(b, { fork: 1, shock: 1, tires: 1, brakes: 1 });
const SPROUT = stock(BIKES[0]);
const world = buildWorld(ID);
const trail = world.trail;
const meta = getZoneMeta(ID);
const target = (type: string): number => {
  const ch = meta.challenges.find((c) => c.type === type);
  assert.ok(ch, `${ID}: no ${type} task`);
  return ch.target;
};

/** What a ride would score: clean landings, drops, timber and mud ridden, top speed. */
function tally(r: RideResult): { clean: number; drops: number; wood: number; mud: number; kmh: number } {
  let wood = 0;
  let mud = 0;
  for (let i = 1; i < r.samples.length; i++) {
    const x = r.samples[i];
    if (!x.grounded) continue;
    const p = trail.poseAt(x.s, x.lat);
    const surface = world.sampleGround(p.x, p.z, x.y + 0.3).surface;
    const ds = Math.abs(x.s - r.samples[i - 1].s);
    if (surface === 'wood') wood += ds;
    if (surface === 'mud') mud += ds;
  }
  const good = r.airs.filter((a) => a.quality === 'clean' || a.quality === 'stomped');
  // The game counts a drop when the bike falls more than 1.2 m off an edge it did not hop from.
  const drops = good.filter((a) => a.drop > 1.2 && !a.fromHop).length;
  return { clean: good.length, drops, wood, mud, kmh: r.maxSpeed * 3.6 };
}

test('mossback is technical singletrack benched into a hillside', () => {
  const design = getZoneDesign(ID);
  assert.ok(design.hill, 'not on a hillside');
  assert.equal(design.theme, 'forest');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 90, 140, 'drop start gate to finish (m)');
  between(drop / finish.s, 0.12, 0.2, 'mean grade');
  between(finish.s, 650, 800, 'length (m)');
  // Kept from the old layout: two checkpoints, one split with its lane names, five bells.
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(meta.cargoTagCount, 5);
  assert.equal(trail.splits.length, 1, 'splits');
  assert.deepEqual(trail.splits[0].names, { left: 'BOG', right: 'SKINNY' });
  assert.equal(trail.splits[0].hard, 'right');
  // Singletrack: the tread is under three metres wide for most of the trail.
  const widths = trail.pts.slice(0, Math.floor(finish.s / trail.ds)).map((p) => p.halfW * 2).sort((a, b) => a - b);
  between(widths[Math.floor(widths.length / 2)], 2.6, 3.0, 'median tread width (m)');
  // The technical kit, more than once each where it matters.
  const count = (style: string): number => trail.feats.filter((f) => (f.style ?? f.kind) === style && f.lane === undefined).length;
  assert.ok(count('lattice') >= 3, `root lattices: ${count('lattice')}`);
  assert.ok(count('garden') >= 2, `rock gardens: ${count('garden')}`);
  assert.ok(count('chute') >= 2, `chutes: ${count('chute')}`);
  assert.ok(count('camber') >= 2, `off-camber traverses: ${count('camber')}`);
  assert.equal(count('slab'), 1, 'rock roll');
  assert.equal(count('drop'), 2, 'drops');
  for (const f of trail.feats.filter((x) => x.lipAt !== undefined)) {
    assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
  }
  // Tight flat corners and switchbacks, nothing banked except the run-out to the arch.
  const tight = trail.corners.filter((c) => c.kind === 'flat' && c.radius < 7 && c.s1 < finish.s);
  const hairpins = trail.corners.filter((c) => c.kind === 'switchback');
  assert.ok(tight.length >= 4, `tight flat corners: ${tight.length}`);
  assert.equal(hairpins.length, 2, 'switchbacks');
  // No two features of the same kind in a row, except across a corner.
  const main = trail.feats.filter((f) => f.lane === undefined || trail.splits[f.split ?? 0].hard !== (f.lane < 0 ? 'left' : 'right'));
  const kindOf = (f: TrailFeature): string => f.style ?? f.kind;
  for (let i = 1; i < main.length; i++) {
    const a = main[i - 1];
    const b = main[i];
    if (kindOf(a) !== kindOf(b) || b.kind === 'log') continue;
    const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
    assert.ok(corner, `${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
  }
});

test('mossback: the rolling rider lands every drop in the sweet spot; flat out does not get down clean', () => {
  for (const lane of ['safe', 'hard'] as const) {
    const r = rideTrail(world, SPROUT, 'expert', { ...rollingOpts(world, { lane }), lane, sampleEvery: 0 });
    assert.ok(r.finished, `rolling ${lane}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `rolling ${lane}: ${r.crashes.map((c) => `${c.reason} at ${c.s.toFixed(0)} m`).join('; ')}`);
    assert.equal(r.heavyLandings.length, 0, `rolling ${lane}: heavy landings`);
    for (const f of trail.feats.filter((x) => x.lipAt !== undefined)) {
      const z = landingZone(world, f);
      assert.equal(classify(z, airAt(r, z)), 'sweet', `rolling ${lane}: ${f.label} at ${z.lipS.toFixed(0)} m`);
    }
    // Slow and deliberate: rolling speeds stay technical.
    between(r.avgSpeed, 5, 8.5, `rolling ${lane}: mean speed (m/s)`);
  }
  // Throttle held, never a brake: the tight corners throw it off.
  const flat = rideTrail(world, SPROUT, 'expert', { policy: 'pedal', sampleEvery: 0 });
  assert.ok(flat.crashes.length >= 2, `flat out crashed ${flat.crashes.length} times`);
});

test('mossback rides clean on every stock bike: Expert judged and Easy coasting', () => {
  for (const bike of BIKES) {
    const spec = stock(bike);
    for (const [level, policy] of [['expert', 'judged'], ['easy', 'coast']] as const) {
      const r = rideTrail(world, spec, level, { policy, sampleEvery: 0 });
      const who = `${spec.name} ${level} ${policy}`;
      assert.ok(r.finished, `${who}: did not finish (reached ${r.s.toFixed(0)} m)`);
      assert.equal(r.crashes.length, 0, `${who}: ${r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ')}`);
      for (const f of trail.feats.filter((x) => x.lipAt !== undefined && x.lane === undefined)) {
        const z = landingZone(world, f);
        const v = classify(z, airAt(r, z));
        assert.ok(v === 'sweet' || v === 'rolled' || (level === 'easy' && v === 'short'), `${who}: ${f.label} at ${z.lipS.toFixed(0)} m → ${v}`);
      }
    }
  }
});

test('mossback: medal times and task targets are reachable', () => {
  const safe = rideTrail(world, SPROUT, 'expert', { ...rollingOpts(world, { lane: 'safe' }), lane: 'safe', sampleEvery: 1 });
  const hard = rideTrail(world, SPROUT, 'expert', { policy: 'judged', lane: 'hard', sampleEvery: 1 });
  const fast = rideTrail(world, stock(BIKES[4]), 'expert', { policy: 'judged', sampleEvery: 1 });
  const a = tally(safe);
  const b = tally(hard);
  const c = tally(fast);
  // Medals: the judged rider makes gold, the rolling rider (off the brakes, no pedalling) does not.
  assert.ok(meta.medals.gold < meta.medals.silver && meta.medals.silver < meta.medals.bronze, 'medal order');
  assert.ok(hard.time < meta.medals.gold, `judged rider ${hard.time.toFixed(1)} s against gold ${meta.medals.gold} s`);
  assert.ok(safe.time > meta.medals.gold && safe.time < meta.medals.bronze, `rolling rider ${safe.time.toFixed(1)} s against ${meta.medals.gold}..${meta.medals.bronze} s`);
  assert.equal(target('finish_time'), meta.medals.silver, 'silver-pace task');
  assert.equal(meta.parTime, meta.medals.silver, 'par time');
  // Task targets against what the rides did.
  assert.ok(a.drops >= target('drop_stomp'), `drops landed ${a.drops}`);
  assert.ok(a.clean >= target('clean_landings'), `clean landings ${a.clean}`);
  assert.ok(a.mud >= target('mud_traverse'), `mud on the bog line ${a.mud.toFixed(1)} m`);
  assert.ok(b.wood >= target('wood_ride'), `timber on the skinny line ${b.wood.toFixed(1)} m`);
  assert.ok(Math.max(b.kmh, c.kmh) >= target('speed'), `top speed ${Math.max(b.kmh, c.kmh).toFixed(1)} km/h`);
  assert.ok(b.kmh >= target('speed'), `top speed on the first bike ${b.kmh.toFixed(1)} km/h`);
});

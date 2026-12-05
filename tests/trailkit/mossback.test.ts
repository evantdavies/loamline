// Mossback: technical singletrack in old-growth forest, built with the trail kit on a hillside.
// Checks the character (drop, grades, a tread under two metres benched into the hill, solid roots and
// rocks on the line with a clean line through each, braking bumps and rutted hairpins, tight flat
// corners and switchbacks, chutes, a rock roll, small drops), what the tasks count (bells, drops,
// timber, mud), and a handful of real rides through the reference rider: every stock bike on Expert
// (judged) and on Easy (coasting), the rolling rider the trail was fitted for, and a flat-out rider who
// should not get away with it. Measured, never hard-coded: medal times and task targets are read from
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
import { airAt, classify, landingZone, rollingOpts, roughReport } from '../../tools/trailcheck/lib';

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
  // Singletrack: a worn line under two metres wide for most of the trail, wider only where a piece needs
  // the room (drops, log hops, the rock roll, hairpins, the split). Not counting the start gate, the
  // split, or the run-out to the arch.
  const main = trail.pts.filter((p) => p.s > 12 && p.s < finish.s - 30 && !trail.splits.some((sp) => p.s > sp.s0 - 2 && p.s < sp.end + 2));
  const widths = main.map((p) => p.halfW * 2).sort((a, b) => a - b);
  between(widths[Math.floor(widths.length / 2)], 1.6, 2.0, 'median tread width (m)');
  between(widths[Math.floor(widths.length * 0.9)], 1.8, 2.6, 'tread width, 90th percentile (m)');
  assert.ok(widths[widths.length - 1] <= 3.05, `widest tread ${widths[widths.length - 1].toFixed(2)} m`);
  // Benched into the hill: a narrow verge, the bank rising beside the tread on the traverses.
  const benched = main.filter((p) => p.bench > 0.9).length / main.length;
  assert.ok(benched > 0.85, `benched ${(benched * 100).toFixed(0)} % of the way`);
  let banks = 0;
  let traverses = 0;
  for (const p of main) {
    if (Math.abs(p.sideSlope) < 0.3 || p.bench < 0.9 || Math.round(p.s) % 4 !== 0) continue;
    traverses++;
    const up = Math.sign(p.sideSlope);
    const q = trail.poseAt(p.s, up * (p.halfW + 1.2));
    if (world.terrain.heightAt(q.x, q.z) - p.y > 0.5) banks++;
  }
  assert.ok(traverses > 40 && banks / traverses > 0.8, `a cut bank above ${banks} of ${traverses} traverse samples`);
  // Rocks and roots on the line: two rock gardens, four sections of roots, each with a clean line that
  // leaves the straight one.
  const roughs = trail.roughs.filter((r) => r.lane === undefined);
  assert.equal(roughs.filter((r) => r.kind === 'rocks').length, 2, 'rock gardens');
  assert.equal(roughs.filter((r) => r.kind === 'roots').length, 4, 'root sections');
  for (const r of roughs) {
    let away = 0;
    for (let d = 1; d < r.len - 1; d += 0.5) away = Math.max(away, Math.abs(r.clean(d) - r.straight));
    assert.ok(away > 0.4, `${r.kind} at ${r.s0.toFixed(0)} m: the clean line never leaves the straight one`);
  }
  const detail = trail.detail;
  assert.ok(detail, 'no rocks or roots on the tread');
  assert.ok(detail.rocks.length >= 100 && detail.rocks.filter((r) => r.h >= 0.15).length >= 10, `${detail.rocks.length} rocks`);
  // The Root Stair is a web: roots from the bank running down the trail, crossed by roots from below.
  const stair = roughs.filter((r) => r.kind === 'roots').sort((a, b) => b.len - a.len)[0];
  const dirs = new Map<number, number>();
  for (const e of detail.roots) {
    const a = trail.locate(e.ax, e.az, 4);
    const b = trail.locate(e.bx, e.bz, 4);
    if (!a || !b || a.s < stair.s0 - 1 || a.s > stair.s0 + stair.len + 1) continue;
    dirs.set(e.root, (dirs.get(e.root) ?? 0) + (b.lat - a.lat) * Math.sign(b.s - a.s || 1));
  }
  const down = [...dirs.values()].filter((v) => v > 0.2).length;
  const across = [...dirs.values()].filter((v) => v < -0.2).length;
  assert.ok(down >= 8 && across >= 4, `Root Stair: ${down} roots one way, ${across} the other`);
  // Worn in: braking bumps into every tight corner and hairpin, a rut through each hairpin.
  const tightCorners = trail.corners.filter((c) => (c.kind === 'flat' && c.radius < 7) || c.kind === 'switchback');
  for (const c of tightCorners) {
    const bumps = trail.pts.filter((p) => p.s > c.s0 - 14 && p.s < c.s0 + 2 && p.bumps > 0.02).length;
    assert.ok(bumps > 0, `no braking bumps into the ${c.kind} corner at ${c.s0.toFixed(0)} m`);
  }
  for (const c of trail.corners.filter((k) => k.kind === 'switchback')) {
    assert.ok(trail.pts.some((p) => p.s > c.s0 && p.s < c.s1 && p.rut > 0.02), `no rut through the hairpin at ${c.s0.toFixed(0)} m`);
  }
  // The rest of the technical kit, more than once each where it matters.
  const count = (style: string): number => trail.feats.filter((f) => (f.style ?? f.kind) === style && f.lane === undefined).length;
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
  const run = trail.feats.filter((f) => f.lane === undefined || trail.splits[f.split ?? 0].hard !== (f.lane < 0 ? 'left' : 'right'));
  const kindOf = (f: TrailFeature): string => f.style ?? f.kind;
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1];
    const b = run[i];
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

test('mossback: line choice through the roots and rocks, the clean line or the straight one', () => {
  const roughs = trail.roughs.filter((r) => r.lane === undefined);
  // The riders take the clean line and meet nothing bigger than the odd root or pebble.
  for (const level of ['expert', 'easy'] as const) {
    const r = rideTrail(world, SPROUT, level, { policy: 'judged', sampleEvery: 1 });
    for (const rp of roughs) {
      const q = roughReport(world, r, rp);
      const who = `judged ${level}, ${rp.kind} at ${rp.s0.toFixed(0)} m`;
      assert.ok(!q.crash, `${who}: ${q.crash}`);
      assert.ok(q.onClean >= 0.75, `${who}: on the clean line ${(q.onClean * 100).toFixed(0)} % of the way`);
      assert.ok(q.tallest < 0.09, `${who}: met a ${(q.tallest * 100).toFixed(0)} cm edge`);
    }
  }
  // Straight down the middle is the rough line: the blocks in every rock garden, and more of the roots,
  // for more speed lost, than the clean line at the same pace.
  const straight = rideTrail(world, SPROUT, 'expert', { policy: 'judged', line: 'straight', sampleEvery: 1 });
  const clean = rideTrail(world, SPROUT, 'expert', { policy: 'judged', sampleEvery: 1 });
  for (const rp of roughs) {
    const q = roughReport(world, straight, rp);
    const c = roughReport(world, clean, rp);
    const who = `straight line, ${rp.kind} at ${rp.s0.toFixed(0)} m`;
    assert.ok(q.crash || q.lost > c.lost * 1.5, `${who}: lost ${q.lost.toFixed(2)} m/s against ${c.lost.toFixed(2)} on the clean line`);
    if (rp.kind === 'rocks') assert.ok(q.crash || q.tallest >= 0.15, `${who}: nothing bigger than ${(q.tallest * 100).toFixed(0)} cm`);
    else assert.ok(q.crash || q.hits > c.hits, `${who}: ${q.hits} roots met against ${c.hits} on the clean line`);
  }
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

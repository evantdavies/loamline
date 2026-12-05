// Whiteout: a steep technical descent through a snowbound forest, built with the trail kit on a
// hillside. Checks the character (drop, 15-25 % grades with 40-70 % chutes and a rock roll, drops
// including one off a timber deck, switchbacks, slick surfaces, benches), the singletrack (a packed
// line under 2.5 m wide benched into the slope, frozen rock gardens and fir roots on the line with a
// clean line through each, braking bumps into every tight corner and ruts through them), what the
// tasks count (bells, drops, timber, slush, air), and a handful of real rides through the reference
// rider: every stock bike on Expert (judged) and on Easy (coasting), the rolling rider the trail was
// fitted for, and a flat-out rider who should not get away with it. Measured, never hard-coded:
// medal times and task targets are read from `src/data/zonesExtra.ts` and checked against what the
// rides actually do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import type { BikeSpec } from '../../src/types';
import type { TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail, type RideResult } from '../../tools/sim/rider';
import { airAt, classify, landingZone, rollingOpts, roughReport, surfaceY } from '../../tools/trailcheck/lib';

const ID = 'whiteout';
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

test('whiteout is a steep technical descent benched into a snowbound hillside', () => {
  const design = getZoneDesign(ID);
  assert.ok(design.hill, 'not on a hillside');
  assert.equal(design.theme, 'winter');
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 110, 200, 'drop start gate to finish (m)');
  between(drop / finish.s, 0.15, 0.25, 'mean grade');
  between(finish.s, 700, 880, 'length (m)');
  // Steep for real: a good share of the trail at 15 % or more, and faces of 40 % and steeper.
  let steep = 0;
  let face = 0;
  for (let s = 12; s < finish.s - 1; s += 1) {
    const g = surfaceY(world, s) - surfaceY(world, s + 1);
    if (g >= 0.15) steep++;
    face = Math.max(face, (surfaceY(world, s) - surfaceY(world, s + 5)) / 5);
  }
  between(steep / finish.s, 0.35, 0.8, 'share of the length at 15 % or steeper');
  assert.ok(face >= 0.5, `steepest 5 m only ${(face * 100).toFixed(0)} %`);
  // Kept from the old layout: two checkpoints, one split with its lane names, five bells.
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, 'checkpoints');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(meta.cargoTagCount, 5);
  assert.equal(trail.splits.length, 1, 'splits');
  assert.deepEqual(trail.splits[0].names, { left: 'BERM', right: 'ICE GARDEN' });
  assert.equal(trail.splits[0].hard, 'right');
  const count = (style: string): number => trail.feats.filter((f) => (f.style ?? f.kind) === style && f.lane === undefined).length;
  assert.ok(count('chute') >= 2, `chutes: ${count('chute')}`);
  assert.ok(count('slab') >= 1, `rock rolls: ${count('slab')}`);
  assert.equal(count('drop'), 3, 'drops');
  assert.ok(count('mud') >= 1, 'slush');
  const chutes = trail.feats.filter((f) => f.kind === 'chute');
  const glazed = (f: TrailFeature): boolean => {
    const p = trail.poseAt(f.s0 + f.len / 2);
    return world.sampleGround(p.x, p.z, 1e4).surface === 'rock';
  };
  assert.ok(chutes.some(glazed), 'no ice-glazed (rock) chute');
  for (const f of trail.feats.filter((x) => x.lipAt !== undefined)) {
    assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
  }
  // The Sawpit Deck: a timber deck that ends at the lip of a drop, standing clear of it.
  const drops = trail.feats.filter((f) => f.style === 'drop' && f.lane === undefined);
  const decked = drops.filter((f) => {
    const lip = f.s0 + (f.lipAt ?? 0);
    return world.structures.some((st) => st.kind === 'bridge' && st.rampOut === 0 && Math.abs(trail.locate(st.x, st.z)!.s + st.length / 2 - lip) < 0.6);
  });
  assert.equal(decked.length, 1, 'drops off a timber deck');
  {
    const lip = decked[0].s0 + (decked[0].lipAt ?? 0);
    const p = trail.poseAt(lip - 0.4);
    const g = world.sampleGround(p.x, p.z, 1e4);
    assert.equal(g.surface, 'wood', 'the deck runs out to the lip');
    between(g.height - world.terrain.heightAt(p.x, p.z), 0.3, 1.0, 'deck height above the lip (m)');
  }
  assert.ok(trail.corners.filter((c) => c.kind === 'switchback').length >= 2, 'switchbacks');
  assert.ok(trail.corners.filter((c) => c.kind === 'flat' && c.radius < 7).length >= 3, 'tight flat corners');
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

test('whiteout is snowbound singletrack: a narrow benched line, frozen rocks and roots on it, bumps into every tight corner', () => {
  const finish = trail.markers.find((m) => m.kind === 'finish')!.s;
  // Tread 1.5-2.5 m wherever the trail is not a drop, a chute or rock roll, a split, a bridge, a corner or
  // the gate and finish apron.
  const bridges = trail.markers.filter((m) => m.kind === 'bridge');
  // The technical trail ends at the last jump: from there it opens out into the finish field.
  const runOut = Math.max(...trail.feats.filter((f) => f.lipAt !== undefined).map((f) => f.s0));
  const wide = (s: number): boolean =>
    s < 34 ||
    s > Math.min(runOut, finish) ||
    trail.splits.some((sp) => s > sp.s0 - 6 && s < sp.end + 2) ||
    bridges.some((b) => Math.abs(s - b.s) < (b.data.len ?? 20) / 2 + 3) ||
    trail.feats.some((f) => (f.lipAt !== undefined || f.style === 'slab' || f.style === 'chute') && s > f.s0 - 3 && s < f.s0 + f.len + 3) ||
    trail.corners.some((c) => s > c.s0 - 3 && s < c.s1 + 3);
  const tread = trail.pts.filter((p) => !wide(p.s)).map((p) => p.halfW * 2);
  assert.ok(tread.length > 300, `${tread.length} m of plain singletrack`);
  for (const w of tread) between(w, 1.45, 2.55, 'singletrack tread width (m)');
  const sorted = [...tread].sort((a, b) => a - b);
  between(sorted[Math.floor(sorted.length / 2)], 1.6, 2.1, 'median tread width (m)');
  // The drops and the pitches keep the room they need, and no more.
  for (const f of trail.feats.filter((x) => x.lane === undefined && (x.lipAt !== undefined || x.style === 'chute' || x.style === 'slab'))) {
    between(trail.poseAt(f.s0 + f.len / 2).halfW * 2, 2.1, 3.1, `${f.label} at ${f.s0.toFixed(0)} m: width (m)`);
  }
  // Benched into the slope for most of its length, with a real cut bank above the traverses.
  assert.ok(trail.pts.filter((p) => p.bench > 0.5).length > trail.pts.length * 0.7, 'benched');
  assert.ok(trail.pts.filter((p) => Math.abs(p.sideSlope) >= 0.3).length > trail.pts.length * 0.3, 'traverses cut into a steeper slope');
  // Frozen rock gardens and fir roots, each with its own clean line; real blocks on the straight lines.
  const det = trail.detail;
  assert.ok(det, 'no rocks or roots');
  const rocks = trail.roughs.filter((r) => r.kind === 'rocks');
  const roots = trail.roughs.filter((r) => r.kind === 'roots');
  assert.ok(rocks.length >= 4 && roots.length >= 2, `${rocks.length} rock sections, ${roots.length} root sections`);
  for (const rp of trail.roughs) {
    const f = trail.feats[rp.feature];
    assert.ok(f.rough !== undefined && f.designSpeed !== undefined, 'a rough piece says what it was built for');
    assert.notEqual(trail.cleanLineAt(rp.s0 + rp.len / 2, rp.lane === undefined ? 'safe' : rp.lane < 0 ? 'left' : 'right'), null, 'clean line');
  }
  assert.ok(det.rocks.filter((r) => r.h >= 0.2).length >= 10, 'big blocks on the straight lines');
  assert.ok(det.roots.length > 0, 'roots');
  // The Ice Garden is the hard lane of the split: its rocks are in that lane only.
  const sp = trail.splits[0];
  const garden = rocks.find((r) => r.lane !== undefined);
  assert.ok(garden && garden.lane === (sp.hard === 'right' ? 1 : -1), 'the Ice Garden is in the hard lane');
  for (const r of det.rocks.filter((q) => q.s > sp.coreStart && q.s < sp.coreEnd)) assert.ok(r.lat * garden.lane > 0.5, `a rock at lat ${r.lat.toFixed(2)} outside the Ice Garden`);
  // Braking bumps on the run-in to every switchback and tight flat corner, and ruts through them.
  const tight = trail.corners.filter((c) => c.kind === 'switchback' || (c.kind === 'flat' && c.radius < 7));
  assert.ok(tight.length >= 5, `${tight.length} tight corners`);
  for (const c of tight) {
    let bumps = 0;
    for (let s = c.s0 - 14; s < c.s0 + 1; s++) bumps = Math.max(bumps, trail.bumpsAt(s));
    assert.ok(bumps >= 0.04, `braking bumps before the corner at ${c.s0.toFixed(0)} m`);
    assert.ok(trail.pts.slice(Math.round(c.s0 / trail.ds), Math.round(c.s1 / trail.ds)).some((p) => p.rut > 0.02), `a rut through the corner at ${c.s0.toFixed(0)} m`);
  }
});

test('whiteout: the riders thread the clean lines through rocks and roots, either lane; flat out runs into the rocks', () => {
  for (const [level, policy, lane] of [['expert', 'judged', 'safe'], ['expert', 'judged', 'hard'], ['easy', 'coast', 'safe'], ['easy', 'coast', 'hard']] as const) {
    const r = rideTrail(world, SPROUT, level, { policy, lane, sampleEvery: 1 });
    const who = `${policy} ${level} ${lane}`;
    assert.ok(r.finished && r.crashes.length === 0, `${who}: ${r.crashes.map((c) => `${c.reason} at ${c.s.toFixed(0)} m`).join(', ')}`);
    for (const rp of trail.roughs) {
      if (!trail.inLane(rp, lane)) continue;
      const q = roughReport(world, r, rp);
      assert.ok(q.onClean >= 0.7, `${who}: ${(q.onClean * 100).toFixed(0)} % on the clean line at ${rp.s0.toFixed(0)} m`);
      assert.ok(q.tallest < 0.1, `${who}: a ${(q.tallest * 100).toFixed(0)} cm edge at ${rp.s0.toFixed(0)} m`);
    }
  }
  // Flat out, straight down the middle of every garden: the frozen blocks throw it off or knock it about.
  const flat = rideTrail(world, SPROUT, 'expert', { policy: 'pedal', sampleEvery: 1 });
  const inRough = (s: number): boolean => trail.roughs.some((rp) => rp.lane === undefined && s >= rp.s0 - 1 && s <= rp.s0 + rp.len + 1);
  const roughCrashes = flat.crashes.filter((c) => inRough(c.s)).length;
  const big = flat.edges.filter((e) => e.height >= 0.15).length;
  assert.ok(roughCrashes + big >= 3, `flat out: ${roughCrashes} crashes in the rocks and roots, ${big} big hits`);
});

test('whiteout: the rolling rider lands every jump and drop in the sweet spot; flat out does not get down clean', () => {
  for (const lane of ['safe', 'hard'] as const) {
    const r = rideTrail(world, SPROUT, 'expert', { ...rollingOpts(world, { lane }), lane, sampleEvery: 0 });
    assert.ok(r.finished, `rolling ${lane}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `rolling ${lane}: ${r.crashes.map((c) => `${c.reason} at ${c.s.toFixed(0)} m`).join('; ')}`);
    assert.equal(r.heavyLandings.length, 0, `rolling ${lane}: heavy landings`);
    for (const f of trail.feats.filter((x) => x.lipAt !== undefined)) {
      const z = landingZone(world, f);
      assert.equal(classify(z, airAt(r, z)), 'sweet', `rolling ${lane}: ${f.label} at ${z.lipS.toFixed(0)} m`);
    }
    // Technical speeds, on the brakes before the steep parts.
    between(r.avgSpeed, 5, 9, `rolling ${lane}: mean speed (m/s)`);
  }
  // Throttle held, never a brake: the switchbacks and tight corners throw it off.
  const flat = rideTrail(world, SPROUT, 'expert', { policy: 'pedal', sampleEvery: 0 });
  assert.ok(flat.crashes.length >= 2, `flat out crashed ${flat.crashes.length} times`);
});

test('whiteout rides clean on every stock bike: Expert judged and Easy coasting', () => {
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

test('whiteout: medal times and task targets are reachable', () => {
  const safe = rideTrail(world, SPROUT, 'expert', { ...rollingOpts(world, { lane: 'safe' }), lane: 'safe', sampleEvery: 1 });
  const judged = rideTrail(world, SPROUT, 'expert', { policy: 'judged', lane: 'safe', sampleEvery: 0 });
  const hard = rideTrail(world, SPROUT, 'expert', { policy: 'judged', lane: 'hard', sampleEvery: 1 });
  const fast = rideTrail(world, stock(BIKES[4]), 'expert', { policy: 'judged', sampleEvery: 1 });
  const a = tally(safe);
  const b = tally(hard);
  const c = tally(fast);
  // Medals: the judged rider makes gold, the rolling rider (off the brakes, no pedalling) does not.
  assert.ok(meta.medals.gold < meta.medals.silver && meta.medals.silver < meta.medals.bronze, 'medal order');
  assert.ok(judged.time < meta.medals.gold, `judged rider ${judged.time.toFixed(1)} s against gold ${meta.medals.gold} s`);
  assert.ok(safe.time > meta.medals.gold && safe.time < meta.medals.bronze, `rolling rider ${safe.time.toFixed(1)} s against ${meta.medals.gold}..${meta.medals.bronze} s`);
  // The Ice Garden is slower than the way round (the rocks need a slower line); its bonus pays for that.
  assert.ok(hard.time > judged.time && hard.time < meta.medals.silver, `judged through the Ice Garden ${hard.time.toFixed(1)} s against ${judged.time.toFixed(1)} s round it, silver ${meta.medals.silver} s`);
  assert.ok(trail.splits[0].bonus >= 300, 'the Ice Garden pays a bonus');
  assert.equal(target('finish_time'), meta.medals.silver, 'silver-pace task');
  assert.equal(meta.parTime, meta.medals.silver, 'par time');
  // Task targets against what the rides did (all of them on either lane).
  assert.ok(a.drops >= target('drop_stomp'), `drops landed ${a.drops}`);
  assert.ok(a.clean >= target('clean_landings'), `clean landings ${a.clean}`);
  assert.ok(a.mud >= target('mud_traverse'), `slush ${a.mud.toFixed(1)} m`);
  assert.ok(a.wood >= target('wood_ride') && b.wood >= target('wood_ride'), `timber ${a.wood.toFixed(1)} / ${b.wood.toFixed(1)} m`);
  assert.ok(b.kmh >= target('speed') && c.kmh >= target('speed'), `top speed ${b.kmh.toFixed(1)} / ${c.kmh.toFixed(1)} km/h`);
  const peak = Math.max(...safe.airs.map((x) => x.peak));
  const air = Math.max(...safe.airs.map((x) => x.airTime));
  assert.ok(peak >= target('air_height'), `highest air ${peak.toFixed(2)} m`);
  assert.ok(air >= target('air_time'), `longest air ${air.toFixed(2)} s`);
  const log = trail.markers.find((m) => m.kind === 'log');
  assert.ok(log && safe.airs.some((x) => x.takeoffS < log.s && x.landS > log.s + 0.3 && x.quality !== 'crash'), 'the log is hopped');
});

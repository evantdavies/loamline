// First Light, the finale: a ridge-line descent built from the trail kit on a real hillside, the
// longest and hardest trail in the game. Checks the shape of the trail (drop, grades, the pieces it is
// made of), that below the ridge it is narrow alpine singletrack (benched, rock on the line, a clean
// line through every rough piece, braking bumps and ruts into the hairpins), that the rolling rider
// lands every jump in its sweet spot (both lines through the splits), that every stock bike rides it
// clean on Expert (judged) and on Easy (coasting), that the reference riders thread the clean lines,
// hold the narrow tread (split exits included) and pass every solid (signposts too) with room to
// spare, that a rider who never brakes comes to grief, and that the medal times and tasks match what
// the reference rides do. Nothing here hard-codes a speed: everything is measured from the physics.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import type { BikeSpec } from '../../src/types';
import type { TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail, type RideOptions, type RideResult, type SimWorld } from '../../tools/sim/rider';
import { airAt, classify, landingZone, roughReport, rollingOpts, techLimits } from '../../tools/trailcheck/lib';

const ID = 'first_light' as const;
const SPROUT: BikeSpec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);
const kindOf = (f: TrailFeature): string => f.style ?? f.kind;

let cached: SimWorld | null = null;
const world = (): SimWorld => (cached ??= buildWorld(ID));

/** The jumps a ride in `lane` goes over: the main line, plus that lane's pieces in each split. */
function jumpsOn(w: SimWorld, lane: 'safe' | 'hard'): TrailFeature[] {
  return w.trail.feats.filter((f) => {
    if (f.lipAt === undefined) return false;
    if (f.lane === undefined) return true;
    const hard = w.trail.splits[f.split ?? 0].hard === (f.lane < 0 ? 'left' : 'right');
    return hard === (lane === 'hard');
  });
}

/** The judged rider plus braking to each technical piece's design speed (as trailcheck's careful / clean riders). */
function withTech(w: SimWorld, opts: RideOptions, scale: number): RideOptions {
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
      const over = ctx.state.speed - target;
      if (over > 0.15 && ctx.state.grounded) {
        inp.brake = Math.max(inp.brake, Math.min(1, 0.25 + over * 0.35));
        inp.throttle = 0;
      } else if (target < Infinity && ctx.state.speed > target - 0.6) inp.throttle = 0;
    },
  };
}

/** How close a ride came to leaving the tread (m past its edge, grounded) and to any solid (m, surface to surface). */
interface Margins {
  offTread: number;
  offAt: number;
  solid: number;
  solidAt: string;
}

/** Watch a ride's margins: the tread edge, and every solid obstacle as the physics sees it (bike radius 0.36 m). */
function watched(w: SimWorld, opts: RideOptions, m: Margins): RideOptions {
  const inner = opts.tweak;
  const trail = w.trail;
  return {
    ...opts,
    tweak: (inp, ctx) => {
      inner?.(inp, ctx);
      const st = ctx.state;
      if (st.crashed) return;
      if (st.grounded) {
        const loc = trail.locate(st.x, st.z, 10);
        const off = loc ? loc.dist - trail.halfWidthAt(loc) : -Infinity;
        if (loc && off > m.offTread) {
          m.offTread = off;
          m.offAt = loc.s;
        }
      }
      for (const ob of w.obstacles) {
        const dx = st.x - ob.x;
        const dz = st.z - ob.z;
        if (dx > 4 || dx < -4 || dz > 4 || dz < -4 || st.y > ob.maxY || st.y + 1.5 < ob.minY) continue;
        const c = Math.hypot(dx, dz) - ob.radius - 0.36;
        if (c < m.solid) {
          m.solid = c;
          m.solidAt = `${ob.label} at ${ctx.s.toFixed(0)} m`;
        }
      }
    },
  };
}

type RideName = 'rolling' | 'rollingHard' | 'careful' | 'clean' | 'judged' | 'flatOut';
const rides = new Map<string, RideResult>();
const margins = new Map<string, Margins>();
function ride(name: RideName): RideResult {
  const hit = rides.get(name);
  if (hit) return hit;
  const w = world();
  const opts: RideOptions =
    name === 'rolling'
      ? rollingOpts(w)
      : name === 'rollingHard'
        ? { ...rollingOpts(w, { lane: 'hard' }), lane: 'hard' }
        : name === 'careful'
          ? withTech(w, { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 }, 0.85)
          : name === 'clean'
            ? withTech(w, { policy: 'judged', cornerG: 0.56, pump: true }, 1)
            : name === 'judged'
              ? { policy: 'judged' }
              : { policy: 'pedal' };
  const m: Margins = { offTread: -Infinity, offAt: 0, solid: Infinity, solidAt: '' };
  const r = rideTrail(w, SPROUT, 'expert', { ...watched(w, opts, m), sampleEvery: 1 });
  rides.set(name, r);
  margins.set(name, m);
  return r;
}

const crashes = (r: RideResult): string => r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ');

test('First Light is a long, steep ridge descent on a real hillside, built from speed-designed pieces', () => {
  const design = getZoneDesign(ID);
  assert.ok(design.hill, 'not on a hillside');
  const trail = design.build();
  const meta = getZoneMeta(ID);
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'no finish');
  const drop = trail.poseAt(11).y - trail.poseAt(finish.s).y;
  between(drop, 150, 200, 'drop start gate to finish (m)');
  between(drop / finish.s, 0.13, 0.2, 'mean grade');
  between(finish.s, 1000, 1300, 'length to the finish (m)');
  assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 3, 'checkpoints before the finish');
  assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, 'cowbells');
  assert.equal(trail.splits.length, 2, 'split sections');
  for (const sp of trail.splits) {
    assert.ok(sp.hard === 'left' || sp.hard === 'right');
    assert.ok(sp.names.left && sp.names.right && sp.names.left !== sp.names.right, 'both lanes are named');
  }
  // Every jump says what it was built for; the black ones have black windows.
  const jumps = trail.feats.filter((f) => f.lipAt !== undefined);
  for (const f of jumps) {
    assert.ok(f.designSpeed && f.speedWindow && f.geom, `${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
    if (f.kind !== 'ledge') between(f.speedWindow[1] - f.speedWindow[0], 1.5, 3.01, `${f.label} at ${f.s0.toFixed(0)} m: window`);
  }
  // The kit at its hardest: a long scree chute and a steep slab, three hairpins, drops, a real gap in a
  // hard lane, and a big table near the bottom built for real speed.
  const steep = trail.feats.filter((f) => f.kind === 'chute' || f.kind === 'slab');
  assert.ok(steep.some((f) => f.kind === 'chute' && f.len >= 25), 'no long scree chute');
  assert.ok(steep.some((f) => f.kind === 'slab'), 'no slab');
  assert.equal(trail.corners.filter((c) => c.kind === 'switchback').length, 3, 'hairpins in the Staircase');
  assert.ok(jumps.filter((f) => f.style === 'drop').length >= 2, 'drops');
  const gap = jumps.find((f) => f.kind === 'double');
  assert.ok(gap && gap.lane !== undefined && trail.splits[gap.split ?? 0].hard === (gap.lane < 0 ? 'left' : 'right'), 'the gap is in a hard lane');
  const last = jumps.filter((f) => f.style === 'tabletop').at(-1);
  assert.ok(last && (last.designSpeed ?? 0) >= 11 && (last.geom?.gap ?? 0) >= 10, `the last table is not a big one (${last?.designSpeed?.toFixed(1)} m/s, ${last?.geom?.gap.toFixed(1)} m)`);
  assert.ok(finish.s - last.s0 < 200, 'the big table is not near the bottom');
  // No two features of the same kind in a row on one line, except where a corner comes between.
  const main = trail.feats.filter((f) => f.lane === undefined || trail.splits[f.split ?? 0].hard !== (f.lane < 0 ? 'left' : 'right'));
  for (let i = 1; i < main.length; i++) {
    const a = main[i - 1];
    const b = main[i];
    if (kindOf(a) !== kindOf(b)) continue;
    const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
    assert.ok(corner, `${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
  }
});

test('below the ridge it is narrow alpine singletrack: benched, rock on the line, bumps and ruts into the hairpins', () => {
  const trail = getZoneDesign(ID).build();
  // From the Scree Chute to the first berm in the pines, the trail is a worn line cut into the mountain.
  const from = trail.feats.find((f) => f.kind === 'chute')!.s0;
  const to = trail.corners.find((c) => c.kind === 'berm')!.s0;
  // Tread 1.5-2.6 m wherever it is not a drop, a jump, a chute or slab, a split or a corner (or the
  // few metres over which the tread widens to one).
  const wide = (s: number): boolean =>
    trail.splits.some((sp) => s > sp.s0 - 6 && s < sp.end + 2) ||
    trail.feats.some((f) => (f.lipAt !== undefined || f.style === 'slab' || f.style === 'chute') && s > f.s0 - 6 && s < f.s0 + f.len + 6) ||
    trail.corners.some((c) => s > c.s0 - 3 && s < c.s1 + 3);
  const line = trail.pts.filter((p) => p.s > from && p.s < to);
  const tread = line.filter((p) => !wide(p.s)).map((p) => p.halfW * 2);
  assert.ok(tread.length > 200, `${tread.length} m of plain singletrack`);
  for (const w of tread) between(w, 1.45, 2.65, 'singletrack tread width (m)');
  const sorted = [...tread].sort((a, b) => a - b);
  between(sorted[Math.floor(sorted.length / 2)], 1.6, 2.2, 'median tread width (m)');
  // The hairpins, chutes, slab and drops stay under 3 m; the jumps, the ridge and the flow in the pines keep their room.
  const jump = (s: number): boolean => trail.feats.some((f) => f.lipAt !== undefined && f.style !== 'drop' && s > f.s0 - 6 && s < f.s0 + f.len + 6);
  for (const p of line) {
    if (trail.splits.some((sp) => p.s > sp.s0 - 2 && p.s < sp.end + 2) || jump(p.s)) continue;
    assert.ok(p.halfW * 2 < 3.05, `${(p.halfW * 2).toFixed(2)} m wide at ${p.s} m`);
  }
  for (const f of trail.feats.filter((f) => f.lane === undefined && (f.style === 'tabletop' || f.style === 'hip' || f.style === 'pump'))) {
    assert.ok(trail.poseAt(f.s0 + f.len / 2).halfW * 2 >= 3.15, `${f.label} at ${f.s0.toFixed(0)} m is no longer a flow piece`);
  }
  // Benched into the face wherever it crosses the hill.
  assert.ok(line.filter((p) => p.bench > 0.5).length > line.length * 0.7, 'benched');
  // Rough pieces: scree, rock steps and granite, each with its own clean line; real blocks on the straight lines.
  const det = trail.detail;
  assert.ok(det, 'no rock on the tread');
  const rocks = trail.roughs.filter((r) => r.kind === 'rocks');
  assert.ok(rocks.length >= 4, `${rocks.length} rough rock pieces`);
  for (const rp of trail.roughs) {
    const f = trail.feats[rp.feature];
    assert.ok(f.rough !== undefined && f.designSpeed !== undefined, 'a rough piece says what it was built for');
    assert.notEqual(trail.cleanLineAt(rp.s0 + rp.len / 2, rp.lane === undefined ? 'safe' : rp.lane < 0 ? 'left' : 'right'), null, 'clean line');
  }
  assert.ok(det.rocks.filter((r) => r.h >= 0.2).length >= 10, 'big blocks on the straight lines');
  assert.ok(det.rocks.filter((r) => r.h >= 0.1 && r.r >= 0.38 && r.h < 0.2).length >= 5, 'granite steps: wide slabs a hand high');
  // Braking bumps on the run-in to every hairpin, and a rut through each.
  const hairpins = trail.corners.filter((c) => c.kind === 'switchback');
  assert.equal(hairpins.length, 3);
  for (const c of hairpins) {
    let bumps = 0;
    for (let s = c.s0 - 12; s < c.s0; s++) bumps = Math.max(bumps, trail.bumpsAt(s));
    assert.ok(bumps >= 0.04, `braking bumps before the hairpin at ${c.s0.toFixed(0)} m`);
    assert.ok(trail.pts.slice(Math.round(c.s0), Math.round(c.s1)).some((p) => p.rut > 0.02), `a rut through the hairpin at ${c.s0.toFixed(0)} m`);
  }
});

test('the rolling rider finishes clean and lands every jump in its sweet spot, on both lines', () => {
  const w = world();
  for (const [name, lane] of [['rolling', 'safe'], ['rollingHard', 'hard']] as const) {
    const r = ride(name);
    assert.ok(r.finished, `${name}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `${name}: ${crashes(r)}`);
    for (const f of jumpsOn(w, lane)) {
      const z = landingZone(w, f);
      assert.equal(classify(z, airAt(r, z)), 'sweet', `${name}: ${f.label} at ${z.lipS.toFixed(0)} m`);
    }
  }
});

test('every stock bike rides it clean: Expert with the judged rider, Easy coasting', () => {
  const w = world();
  for (const bike of BIKES) {
    const spec = getEffectiveBikeSpec(bike, { fork: 1, shock: 1, tires: 1, brakes: 1 });
    for (const [level, policy] of [['expert', 'judged'], ['easy', 'coast']] as const) {
      const r = rideTrail(w, spec, level, { policy, sampleEvery: 0 });
      const who = `${spec.name} ${level} ${policy}`;
      assert.ok(r.finished, `${who}: did not finish (reached ${r.s.toFixed(0)} m)`);
      assert.equal(r.crashes.length, 0, `${who}: ${crashes(r)}`);
      for (const f of jumpsOn(w, 'safe')) {
        const z = landingZone(w, f);
        const v = classify(z, airAt(r, z));
        assert.ok(v === 'sweet' || v === 'rolled' || (level === 'easy' && v === 'short'), `${who}: ${f.label} at ${z.lipS.toFixed(0)} m → ${v}`);
      }
    }
  }
});

test('the careful and clean riders finish clean; a rider who never brakes does not', () => {
  for (const name of ['careful', 'clean'] as const) {
    const r = ride(name);
    assert.ok(r.finished, `${name}: did not finish (reached ${r.s.toFixed(0)} m)`);
    assert.equal(r.crashes.length, 0, `${name}: ${crashes(r)}`);
  }
  const flat = ride('flatOut');
  const w = world();
  const long = jumpsOn(w, 'safe').some((f) => {
    const z = landingZone(w, f);
    const v = classify(z, airAt(flat, z));
    return v === 'long' || v === 'crash';
  });
  assert.ok(flat.crashes.length >= 2 || long, 'flat out got down First Light without sliding out or going long');
  // Straight down the middle of the rough pieces the rock stops it, or knocks it about badly.
  const rockCrash = flat.crashes.filter((c) => c.reason === 'Front wheel stopped dead').length;
  const big = flat.edges.filter((e) => e.height >= 0.15).length;
  assert.ok(rockCrash >= 1 && big >= 3, `flat out: ${rockCrash} stopped dead, ${big} big hits`);
});

test('the reference riders thread the clean lines, hold the narrow tread and pass every solid with room to spare', () => {
  const w = world();
  for (const name of ['rolling', 'rollingHard', 'careful', 'clean', 'judged'] as const) {
    const r = ride(name);
    const m = margins.get(name)!;
    // On the tread all the way down, out of the splits too (the lanes close long enough for a rider
    // still out on a lane's line to come back in).
    assert.ok(m.offTread <= 0, `${name}: ${m.offTread.toFixed(2)} m off the tread at ${m.offAt.toFixed(0)} m`);
    // Trees, rocks, logs, the split's island and its signposts: half a metre clear at least.
    assert.ok(m.solid >= 0.5, `${name}: ${m.solid.toFixed(2)} m from ${m.solidAt}`);
    const lane = name === 'rollingHard' ? 'hard' : 'safe';
    for (const rp of w.trail.roughs) {
      if (!w.trail.inLane(rp, lane)) continue;
      const q = roughReport(w, r, rp);
      assert.ok(q.onClean >= 0.7, `${name}: ${(q.onClean * 100).toFixed(0)} % on the clean line at ${rp.s0.toFixed(0)} m`);
      assert.ok(q.tallest < 0.1, `${name}: a ${(q.tallest * 100).toFixed(0)} cm edge at ${rp.s0.toFixed(0)} m`);
    }
  }
  // Coasting on Easy (with Easy's aids) takes the clean lines too.
  const easy = rideTrail(w, SPROUT, 'easy', { policy: 'coast', sampleEvery: 1 });
  for (const rp of w.trail.roughs.filter((p) => w.trail.inLane(p, 'safe'))) {
    const q = roughReport(w, easy, rp);
    assert.ok(q.onClean >= 0.7 && q.tallest < 0.1, `coasting on Easy at ${rp.s0.toFixed(0)} m: ${(q.onClean * 100).toFixed(0)} % clean, ${(q.tallest * 100).toFixed(0)} cm edge`);
  }
});

test('medal times and tasks match the reference rides', () => {
  const meta = getZoneMeta(ID);
  const clean = ride('clean');
  const careful = ride('careful');
  const rolling = ride('rolling');
  const flat = ride('flatOut');
  // Medal rule for every trail: gold is the faster of the clean rider and the plain judged rider (starter
  // bike, Expert) plus up to a couple of seconds, silver about 9 % slower, bronze the careful rider or
  // three seconds past silver, whichever is slower.
  const judged = ride('judged');
  const fastest = Math.min(clean.time, judged.time);
  between(meta.medals.gold, fastest, fastest + 2.5, 'gold vs the fastest reference ride (s)');
  between(meta.medals.silver / meta.medals.gold, 1.06, 1.12, 'silver / gold');
  between(meta.medals.bronze, Math.max(meta.medals.silver + 3, careful.time), careful.time + 14, 'bronze vs the careful ride (s)');
  assert.equal(meta.parTime, meta.medals.silver, 'par is silver');
  const all = [rolling, careful, clean, flat, ride('rollingHard')];
  const maxKmh = Math.max(...all.map((r) => r.maxSpeed * 3.6));
  const maxPeak = Math.max(...all.flatMap((r) => r.airs.map((a) => a.peak)));
  const maxAir = Math.max(...all.flatMap((r) => r.airs.map((a) => a.airTime)));
  const pumps = Math.max(...all.map((r) => r.pumpBoosts));
  const tags = getZoneDesign(ID).build().markers.filter((m) => m.kind === 'token').length;
  for (const ch of meta.challenges) {
    const what = `${ch.id} (${ch.type} ${ch.target})`;
    if (ch.type === 'speed') assert.ok(ch.target <= maxKmh, `${what}: fastest reference ride reaches ${maxKmh.toFixed(1)} km/h`);
    if (ch.type === 'air_height') assert.ok(ch.target <= maxPeak, `${what}: highest reference air is ${maxPeak.toFixed(2)} m`);
    if (ch.type === 'air_time') assert.ok(ch.target <= maxAir, `${what}: longest reference air is ${maxAir.toFixed(2)} s`);
    if (ch.type === 'pump_boosts') assert.ok(ch.target <= pumps, `${what}: most pumps in a reference ride is ${pumps}`);
    if (ch.type === 'cargo_tags') assert.ok(ch.target <= tags, `${what}: ${tags} cowbells on the trail`);
    if (ch.type === 'finish_time') assert.ok(ch.target >= clean.time, `${what}: the clean ride takes ${clean.time.toFixed(1)} s`);
  }
});

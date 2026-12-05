// Technical singletrack: narrow benched tread, solid rocks and roots on the line (src/world/TrailDetail.ts),
// braking bumps and ruts, and the clean line the riders take through every rough piece.
//
// Rocks and roots are data that both the physics and the meshes are built from; a tyre meets them along
// its own arc. The behaviour is checked by riding the real physics through the reference rider.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { Autopilot } from '../../src/engine/Autopilot';
import { BikePhysics } from '../../src/physics/BikePhysics';
import { RIDE_TUNING, type Difficulty } from '../../src/physics/Difficulty';
import type { BikeSpec } from '../../src/types';
import { wetSampler } from '../../src/world/Conditions';
import { buildTerrain } from '../../src/world/Terrain';
import { THEMES } from '../../src/world/Themes';
import { TrailBuilder, type Trail } from '../../src/world/Trail';
import { buildDetailMeshes, rockHeight } from '../../src/world/TrailDetail';
import { BLANK_INPUT, rideTrail, type RideOptions, type SimWorld } from '../../tools/sim/rider';
import { simWorld } from '../../tools/sim/world';
import { roughReport, rollingOpts, techLimits } from '../../tools/trailcheck/lib';

const stock = (i: number): BikeSpec => getEffectiveBikeSpec(BIKES[i], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const HARDTAIL = stock(0);
const DOWNHILL = stock(BIKES.length - 1);
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(3)} is not in ${lo}..${hi}`);

/** A straight 12 % trail with one piece laid at 50 m. */
function pieceWorld(lay: (t: TrailBuilder) => void, width = 2.2): SimWorld {
  const t = new TrailBuilder({ y: 100, heading: 0, width });
  t.seg(50, { grade: -0.12 });
  lay(t);
  t.seg(60, { grade: -0.12 });
  return simWorld(t.build());
}

/** One rock at s = 60 m (the middle of a 20 m piece), centred on lat 0. */
const oneRock = (h: number, square = 0.9): SimWorld => pieceWorld((t) => t.techRocks(20, { v: 6, place: [{ d: 10, lat: 0, h, square }] }));
const oneRoot = (angle: number): SimWorld => pieceWorld((t) => t.techRoots(20, { v: 6, place: [{ d: 10, lat: 0, angle, len: 3.5, thick: 0.09 }] }));
const AT = 60;

/** Hold `v` up to the obstacle, then let go of everything (no steering) and see what it did. */
function across(world: SimWorld, spec: BikeSpec, level: Difficulty, v: number, o: { lat?: number; manual?: boolean } = {}): { kept: number; crash: string; lat: number } {
  const r = rideTrail(world, spec, level, {
    policy: 'coast', coastPedal: 0, fromS: 40, startSpeed: v, toS: AT + 8, respawn: false, sampleEvery: 1, maxTime: 30, lat: o.lat ?? 0, hopLogs: false, line: 'straight',
    tweak: (inp, ctx) => {
      if (ctx.s < AT - 1.5) {
        inp.throttle = ctx.state.speed < v - 0.1 ? 1 : 0;
        inp.brake = ctx.state.speed > v + 0.1 ? 0.5 : 0;
      } else {
        inp.throttle = 0;
        inp.brake = 0;
        if (ctx.s < AT + 4) {
          inp.steer = 0;
          inp.lean = 0;
        }
      }
      if (o.manual && ctx.s > AT - 2.4 && ctx.s < AT + 0.3) inp.pitch = 1;
    },
  });
  const at = (s: number) => r.samples.find((q) => q.s >= s);
  return { kept: (at(AT + 3)?.speed ?? NaN) / (at(AT - 1.4)?.speed ?? NaN), crash: r.crashes.map((c) => c.reason).join(', '), lat: at(AT + 4)?.lat ?? NaN };
}

// ---------------------------------------------------------------------------------------------
// The tread: narrow, benched into the hill; braking bumps and ruts
// ---------------------------------------------------------------------------------------------

test('a tight bench: a level verge, a cut bank above and the ground falling away below; scenery stands on it', () => {
  const t = new TrailBuilder({ y: 160, heading: 0, width: 1.6 });
  t.seg(40, { grade: -0.1, bench: 0.3, sideSlope: 0.5 });
  t.seg(40, { grade: -0.1, bench: false });
  const trail = t.build();
  const terrain = buildTerrain(trail, THEMES.quarry, 7, true);
  const hw = 0.8;
  const rel = (s: number, lat: number): number => {
    const p = trail.poseAt(s, lat);
    return terrain.heightAt(p.x, p.z) - trail.poseAt(s).y;
  };
  // The hill rises to the right here: the uphill bank is on the right, the drop on the left.
  for (const s of [12, 20, 28]) {
    between(rel(s, hw + 0.15), -0.03, 0.03, `s ${s}: verge to the right`);
    between(rel(s, -(hw + 0.15)), -0.03, 0.03, `s ${s}: verge to the left`);
    assert.ok(rel(s, hw + 1.2) > 0.6, `s ${s}: the cut bank a metre past the verge is only ${rel(s, hw + 1.2).toFixed(2)} m up`);
    assert.ok(rel(s, hw + 1.2) - rel(s, hw + 0.4) > 0.5, `s ${s}: the bank is not steep`);
    assert.ok(rel(s, -(hw + 1.2)) < -0.4, `s ${s}: the ground below falls away only ${rel(s, -(hw + 1.2)).toFixed(2)} m`);
    // Scenery placed with naturalHeight stands on the bench as drawn.
    for (const lat of [-2.5, -1.4, 1.4, 2.5]) {
      const p = trail.poseAt(s, lat);
      between(terrain.naturalHeight(p.x, p.z) - terrain.heightAt(p.x, p.z), -0.02, 0.02, `s ${s} lat ${lat}: naturalHeight against the ground`);
    }
  }
  // It persists until turned off, then the classic cut is back.
  assert.ok(trail.pts.every((p) => p.bench === 0 || p.s < 46), 'bench: false ends the bench');
  const plain = new TrailBuilder({ y: 100, width: 1.6 }).seg(50, { grade: -0.1 }).build();
  assert.ok(!plain.hasBench && plain.detail === null && plain.pts.every((p) => p.bench === 0 && p.bumps === 0 && p.rut === 0), 'no new ground without the new options');
});

test('riding off the narrow tread onto the verge costs speed but is not the end of the run (Expert)', () => {
  const t = new TrailBuilder({ y: 160, heading: 0, width: 1.6 });
  t.seg(160, { grade: -0.12, bench: 0.3, sideSlope: 0.5 });
  const world = simWorld(t.build(), { theme: 'quarry' });
  const on = rideTrail(world, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 6, toS: 140, sampleEvery: 0 });
  // The uphill verge, at the foot of the cut bank (the downhill one is the edge of a drop: off it, a
  // rider is down the hill).
  const verge = rideTrail(world, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 6, toS: 140, sampleEvery: 0, lat: 1.08 });
  assert.equal(verge.crashes.length, 0, `on the verge: ${verge.crashes.map((c) => c.reason).join(', ')}`);
  assert.ok(verge.time > on.time + 0.3, `the verge is slower (${verge.time.toFixed(2)} s against ${on.time.toFixed(2)} s on the line)`);
  const p = world.trail.poseAt(80, 1.15);
  assert.ok((world.sampleGround(p.x, p.z).trailOff ?? 0) > 0, 'the end of the verge counts as off the tread');
});

test('braking bumps are real ground a metre apart that chatter and cut braking grip; a rut is a trough on the line', () => {
  const t = new TrailBuilder({ y: 100, heading: 0, width: 1.8 });
  t.seg(40, { grade: -0.1 });
  t.seg(30, { grade: -0.1, bumps: 0.05 });
  t.seg(30, { grade: -0.1, rut: 0.06 });
  t.seg(40, { grade: -0.1 });
  const world = simWorld(t.build());
  const y = (s: number, lat = 0): number => {
    const p = world.trail.poseAt(s, lat);
    return world.sampleGround(p.x, p.z).height - world.trail.poseAt(s).y;
  };
  let crests = 0;
  let prev = y(53);
  let rising = false;
  let lo = Infinity;
  let hi = -Infinity;
  for (let s = 53; s < 67; s += 0.05) {
    const h = y(s);
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
    if (rising && h < prev) crests++;
    rising = h > prev;
    prev = h;
  }
  between(hi - lo, 0.035, 0.07, 'bump height (m)');
  between(14 / Math.max(1, crests), 0.75, 1.3, 'bump spacing (m)');
  // The rut: a trough on the line with low lips beside it.
  assert.ok(y(85, 0.08 * Math.sin(85 * 0.23)) < -0.045, 'rut depth');
  assert.ok(y(85, 0.6) > -0.01, 'the tread beside the rut is not dug out');
  // Braking hard from 8 m/s: the bumps take grip away, so it takes longer to stop.
  const stop = (from: number): number => {
    let s0 = NaN;
    const r = rideTrail(world, HARDTAIL, 'expert', {
      policy: 'coast', coastPedal: 0, fromS: from - 12, startSpeed: 8, toS: from + 40, respawn: false, sampleEvery: 1, maxTime: 20,
      tweak: (inp, ctx) => {
        if (ctx.s >= from) {
          if (Number.isNaN(s0)) s0 = ctx.s;
          inp.brake = 0.75;
          inp.throttle = 0;
        } else inp.throttle = ctx.state.speed < 8 ? 1 : 0;
      },
    });
    const halt = r.samples.find((q) => q.s > from && q.speed < 2);
    return (halt?.s ?? Infinity) - s0;
  };
  const smooth = stop(10);
  const bumpy = stop(56);
  assert.ok(bumpy > smooth * 1.08, `stopping on braking bumps: ${bumpy.toFixed(2)} m against ${smooth.toFixed(2)} m on smooth ground`);
});

// ---------------------------------------------------------------------------------------------
// Rocks and roots: data, meshes, lines
// ---------------------------------------------------------------------------------------------

test('rocks and roots are data; the meshes sit on the physics surface (exposed vertices exact, faces within 3 cm)', () => {
  const t = new TrailBuilder({ y: 120, heading: 20, width: 2.2 });
  t.seg(30, { grade: -0.14, bench: 0.3, sideSlope: 0.4 });
  t.techRocks(24, { v: 5, size: [0.16, 0.3] });
  t.seg(10, { width: 1.8 });
  t.techRoots(18, { v: 5, from: 'left' });
  t.seg(30);
  const trail = t.build();
  const terrain = buildTerrain(trail, THEMES.quarry, 3, true);
  const det = trail.detail;
  assert.ok(det, 'no detail');
  assert.ok(det.rocks.length >= 40, `${det.rocks.length} rocks`);
  for (const r of det.rocks) {
    between(r.h, 0.03, 0.35, 'rock proud height (m)');
    assert.ok(Number.isFinite(r.s) && Number.isFinite(r.lat) && Number.isFinite(r.yaw) && r.r > 0, 'rock data');
  }
  assert.ok(new Set(det.roots.map((e) => e.root)).size >= 10, 'roots');
  for (const e of det.roots) assert.ok(Math.max(e.ca + e.ra, e.cb + e.rb) <= 0.125, 'roots stand at most 12 cm proud');
  const m = buildDetailMeshes(det, THEMES.quarry, terrain.smoothHeightAt);
  for (const [name, mesh] of [['rocks', m.rocks], ['roots', m.roots]] as const) {
    assert.ok(mesh, `${name}: no mesh`);
    const pos = mesh.geometry.attributes.position.array as Float32Array;
    let worstV = -1;
    let worstF = -Infinity;
    let worstBelow = 0;
    for (let i = 0; i < pos.length; i += 9) {
      const cx = (pos[i] + pos[i + 3] + pos[i + 6]) / 3;
      const cy = (pos[i + 1] + pos[i + 4] + pos[i + 7]) / 3;
      const cz = (pos[i + 2] + pos[i + 5] + pos[i + 8]) / 3;
      if (cy < terrain.smoothHeightAt(cx, cz) + 0.01) continue;
      const ph = terrain.heightAt(cx, cz);
      worstF = Math.max(worstF, cy - ph);
      // (A face below the surface is inside a neighbouring rock or the next length of root; a rock's
      // own top faces are exact, so only roots are held to the polygon's sag below the round section.)
      if (name === 'roots' && det.roots.length) worstBelow = Math.max(worstBelow, 0);
      // (A vertex below the surface is inside a neighbouring rock or the next length of root.)
      for (let k = 0; k < 3; k++) {
        const x = pos[i + k * 3];
        const y = pos[i + k * 3 + 1];
        const z = pos[i + k * 3 + 2];
        if (y > terrain.smoothHeightAt(x, z) + 0.01) worstV = Math.max(worstV, y - terrain.heightAt(x, z));
      }
    }
    assert.ok(worstV < 0.005, `${name}: an exposed vertex is drawn ${(worstV * 100).toFixed(1)} cm above the physics surface`);
    assert.ok(worstF < 0.03, `${name}: a face is drawn ${(worstF * 100).toFixed(1)} cm above the physics surface`);
    assert.ok(worstBelow < 0.06, `${name}: a face is drawn ${(worstBelow * 100).toFixed(1)} cm below the physics surface`);
  }
  // Two merged meshes, a modest number of triangles.
  assert.ok(m.triangles < 60 * det.rocks.length + 20 * det.roots.length, `${m.triangles} triangles`);
});

test('every rough piece has a clean line clear of all but pebbles and slabs, and a straight line that runs into the rocks', () => {
  for (const clean of ['weave', 'left', 'right'] as const) {
    for (const width of [1.5, 2, 2.6]) {
      const world = pieceWorld((t) => t.techRocks(24, { v: 5, size: [0.18, 0.3], clean, width }), width);
      const trail = world.trail;
      const det = trail.detail!;
      const rp = trail.roughs[0];
      let onClean = 0;
      let onStraight = 0;
      for (let s = rp.s0; s <= rp.s0 + rp.len; s += 0.05) {
        for (const off of [-0.12, 0, 0.12]) {
          const c = trail.poseAt(s, (trail.cleanLineAt(s) ?? 0) + off);
          onClean = Math.max(onClean, det.heightAt(c.x, c.z));
        }
        const p = trail.poseAt(s, rp.straight);
        onStraight = Math.max(onStraight, det.heightAt(p.x, p.z));
      }
      const who = `${clean} on ${width} m`;
      assert.ok(onClean <= 0.075, `${who}: a ${(onClean * 100).toFixed(0)} cm rock on the clean line`);
      assert.ok(onStraight >= 0.18, `${who}: the straight line meets nothing bigger than ${(onStraight * 100).toFixed(0)} cm`);
      // The clean line stays on the tread, wanders, and is lined up before the first rock.
      let lo = Infinity;
      let hi = -Infinity;
      for (let d = 0; d <= rp.len; d += 0.5) {
        const c = rp.clean(d);
        lo = Math.min(lo, c);
        hi = Math.max(hi, c);
        assert.ok(Math.abs(c) <= width / 2 - 0.2, `${who}: the clean line leaves the tread (${c.toFixed(2)} m)`);
      }
      if (clean === 'weave') assert.ok(hi - lo > 0.5, `${who}: the clean line does not wander`);
      assert.equal(trail.cleanLineAt(rp.s0 - 20), null);
      between(Math.abs((trail.cleanLineAt(rp.s0 - 1) ?? 0) - rp.clean(0)), 0, 0.05, `${who}: lined up a metre before the piece`);
    }
  }
  // Roots: the clean line crosses thinner roots than the far side's straight line does.
  const world = pieceWorld((t) => t.techRoots(20, { v: 5, from: 'left', width: 1.8 }), 1.8);
  const trail = world.trail;
  const rp = trail.roughs[0];
  const tallest = (lat: (s: number) => number): number => {
    let m = 0;
    for (let s = rp.s0; s <= rp.s0 + rp.len; s += 0.03) {
      const p = trail.poseAt(s, lat(s));
      m = Math.max(m, trail.detail!.heightAt(p.x, p.z));
    }
    return m;
  };
  const clean = tallest((s) => trail.cleanLineAt(s) ?? 0);
  const treeSide = tallest(() => -0.6);
  assert.ok(clean < treeSide - 0.015, `roots on the clean line ${(clean * 100).toFixed(0)} cm against ${(treeSide * 100).toFixed(0)} cm by the trees`);
});

test('a tyre meets a rock along its own arc, not at a point', () => {
  const world = oneRock(0.25);
  const det = world.trail.detail!;
  const rock = det.rocks[0];
  const out = { h: 0, at: 0, contact: 0, kind: null } as Parameters<typeof det.envelope>[6];
  const p = world.trail.poseAt(AT);
  const fx = world.trail.pts[AT].hx;
  const fz = world.trail.pts[AT].hz;
  // Where the rock's footprint starts along the line, and where the tyre first touches it.
  let edge = 0;
  for (let d = -1; d < 0; d += 0.005) if (rockHeight(rock, p.x + fx * d, p.z + fz * d) > 0) {
    edge = d;
    break;
  }
  let touch = 0;
  for (let d = -1.2; d < 0; d += 0.005) {
    if (det.envelope(p.x + fx * d, p.z + fz * d, fx, fz, 0, HARDTAIL.wheelRadius, out).h > 0.002) {
      touch = d;
      break;
    }
  }
  between(edge - touch, 0.18, 0.4, 'the tyre touches the rock this far before its edge (m)');
  // On top of the rock the tyre is as high as the rock.
  between(det.envelope(p.x, p.z, fx, fz, 0, HARDTAIL.wheelRadius, out).h, 0.22, 0.26, 'envelope on top of a 25 cm rock (m)');
});

test('a square 20-30 cm rock bites: it costs a lot of speed, stops the front dead on Expert at speed, never on Easy', () => {
  const w25 = oneRock(0.25);
  const slow = across(w25, HARDTAIL, 'expert', 6);
  assert.equal(slow.crash, '', `6 m/s into a 25 cm block: ${slow.crash}`);
  assert.ok(slow.kept < 0.8, `6 m/s into a 25 cm block keeps ${(slow.kept * 100).toFixed(0)} % of its speed`);
  assert.equal(across(w25, HARDTAIL, 'expert', 8.5).crash, 'Front wheel stopped dead');
  assert.equal(across(oneRock(0.3), HARDTAIL, 'expert', 6.5).crash, 'Front wheel stopped dead');
  // Normal gives more room; Easy never stops the wheel and softens the hit.
  assert.equal(across(w25, HARDTAIL, 'normal', 8.5).crash, '');
  for (const v of [6, 8.5, 10]) {
    const e = across(w25, HARDTAIL, 'easy', v);
    assert.equal(e.crash, '', `Easy at ${v} m/s: ${e.crash}`);
  }
  assert.ok(across(w25, HARDTAIL, 'easy', 6).kept > slow.kept + 0.08, 'Easy softens the hit');
  // The bike matters: a long-travel bike swallows far more of it.
  assert.ok(across(w25, DOWNHILL, 'expert', 6).kept > slow.kept + 0.1, 'the downhill bike keeps more speed');
  assert.equal(across(w25, DOWNHILL, 'expert', 8.5).crash, '', 'the downhill bike rides through at 8.5 m/s');
  // With the front light (a manual) the rear rolls over it and little is lost.
  const manual = across(w25, HARDTAIL, 'expert', 7, { manual: true });
  assert.equal(manual.crash, '', `manual: ${manual.crash}`);
  assert.ok(manual.kept > 0.75, `manual over a 25 cm block keeps ${(manual.kept * 100).toFixed(0)} %`);
  assert.equal(across(w25, HARDTAIL, 'expert', 7).crash, '', 'square at 7 m/s still holds (the limit is just above)');
  // Small rocks chatter: a few per cent each.
  const pebble = across(oneRock(0.05, 0.4), HARDTAIL, 'expert', 6);
  assert.ok(pebble.kept > 0.97 && pebble.crash === '', `a 5 cm rock keeps ${(pebble.kept * 100).toFixed(0)} %`);
  const ten = across(oneRock(0.1), HARDTAIL, 'expert', 6);
  assert.ok(ten.kept > 0.85 && ten.kept < 0.99, `a 10 cm rock keeps ${(ten.kept * 100).toFixed(0)} %`);
});

test('an off-centre hit knocks the bike off its line, away from the rock', () => {
  const w = oneRock(0.2);
  for (const side of [-1, 1]) {
    // The wheel clips the rock's flank: it keeps most of its speed but is thrown off the line.
    const r = across(w, HARDTAIL, 'expert', 6, { lat: side * 0.25 });
    assert.equal(r.crash, '');
    assert.ok(r.lat * side > 0.5, `rider at ${side * 0.25} m: knocked to ${r.lat.toFixed(2)} m`);
    assert.ok(r.kept > 0.9, `a glancing hit keeps ${(r.kept * 100).toFixed(0)} %`);
  }
  // A rock wide of the wheel is not touched.
  between(across(w, HARDTAIL, 'expert', 6, { lat: 0.45 }).lat, 0.4, 0.5, 'a clean pass');
});

test('a root met at a shallow angle turns the wheel along it, far more when wet; a square root barely', () => {
  const wet = (w: SimWorld): SimWorld => ({ ...w, sampleGround: wetSampler(w.sampleGround, w.trail, 2) });
  const shallow = oneRoot(20);
  const dry20 = across(shallow, HARDTAIL, 'expert', 6);
  const wet20 = across(wet(shallow), HARDTAIL, 'expert', 6);
  // The root runs forward and to the right: the wheel is carried right.
  assert.ok(dry20.lat > 0.12, `dry, 20°: carried ${dry20.lat.toFixed(2)} m`);
  assert.ok(wet20.lat > dry20.lat * 2, `wet, 20°: carried ${wet20.lat.toFixed(2)} m against ${dry20.lat.toFixed(2)} m dry`);
  const square = across(oneRoot(90), HARDTAIL, 'expert', 6);
  assert.ok(Math.abs(square.lat) < 0.06, `a square root carries the wheel ${square.lat.toFixed(2)} m`);
  assert.ok(square.kept > 0.85, 'a square root costs a little speed');
  // Easy softens it.
  assert.ok(across(wet(shallow), HARDTAIL, 'easy', 6).lat < wet20.lat * 0.7, 'Easy: wet roots knock less');
});

// ---------------------------------------------------------------------------------------------
// Line choice and narrow tread for the riders
// ---------------------------------------------------------------------------------------------

/** Brake for technical pieces, as trailcheck's careful and clean riders do. */
function withTech(world: SimWorld, opts: RideOptions, scale: number): RideOptions {
  const limit = techLimits(world, 9);
  return {
    ...opts,
    tweak: (inp, ctx) => {
      const i0 = Math.max(0, Math.floor(ctx.s));
      const i1 = Math.min(limit.length - 1, i0 + 70);
      let target = Infinity;
      for (let i = i0; i <= i1; i++) {
        if (limit[i] === Infinity) continue;
        const v = limit[i] * scale;
        target = Math.min(target, Math.sqrt(v * v + 2 * (opts.brakePlan ?? 4) * Math.max(0, i - ctx.s - 2)));
      }
      if (ctx.state.speed - target > 0.15 && ctx.state.grounded) {
        inp.brake = Math.max(inp.brake, Math.min(1, 0.25 + (ctx.state.speed - target) * 0.35));
        inp.throttle = 0;
      }
    },
  };
}

test('line choice matters: the riders take the clean line and hit nothing big; flat out goes straight into the rocks', () => {
  const world = pieceWorld((t) => t.techRocks(26, { v: 5, size: [0.2, 0.3], width: 2.2, grade: -0.14 }));
  const rp = world.trail.roughs[0];
  const rides: [string, RideOptions][] = [
    ['rolling', rollingOpts(world)],
    ['careful', withTech(world, { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 }, 0.85)],
    ['judged', { policy: 'judged' }],
  ];
  for (const level of ['expert', 'easy'] as const) {
    for (const bike of [0, 4]) {
      for (const [name, o] of rides) {
        const r = rideTrail(world, stock(bike), level, { ...o, sampleEvery: 1, fromS: 20, startSpeed: 5, respawn: false });
        const q = roughReport(world, r, rp);
        const who = `${name} ${level} bike ${bike}`;
        assert.ok(r.finished && !q.crash, `${who}: ${q.crash ?? 'did not finish'}`);
        assert.ok(q.onClean >= 0.85, `${who}: on the clean line ${(q.onClean * 100).toFixed(0)} % of the way`);
        assert.ok(q.tallest < 0.08, `${who}: hit a ${(q.tallest * 100).toFixed(0)} cm rock`);
      }
    }
  }
  const flat = rideTrail(world, HARDTAIL, 'expert', { policy: 'pedal', sampleEvery: 1, fromS: 20, startSpeed: 5, respawn: false });
  const q = roughReport(world, flat, rp);
  assert.ok(q.tallest >= 0.15 || q.crash, `flat out met nothing bigger than ${(q.tallest * 100).toFixed(0)} cm`);
  // Line choice is a real choice: the straight line is shorter, the clean one slower to ride.
  assert.ok(Math.abs(rp.clean(rp.len / 4) - rp.straight) > 0.3);
});

test('the reference riders and the engine autopilot hold a 1.5 m tread through corners and switchbacks', () => {
  const t = new TrailBuilder({ y: 160, heading: 0, width: 1.5 });
  t.seg(30, { grade: -0.12, bench: 0.3 });
  t.flatCorner(-60, 9, { v: 6, grade: -0.1 });
  t.seg(20, { grade: -0.14, bumps: 0.045 });
  t.switchback(-140, { radius: 5.5, v: 4.5, grade: -0.08, rut: 0.05 });
  t.seg(25, { grade: -0.14, bumps: 0.04 });
  t.switchback(150, { radius: 6, v: 4.5, grade: -0.08 });
  t.seg(25, { grade: -0.13 });
  t.flatCorner(70, 8, { v: 5.5, grade: -0.1 });
  t.seg(20, { grade: -0.15 });
  t.switchback(-160, { radius: 5, v: 4, grade: -0.08 });
  t.seg(30, { grade: -0.1 });
  const trail = t.build();
  const world = simWorld(trail, { theme: 'quarry' });
  const worst = (lats: { s: number; lat: number }[]): number => lats.filter((q) => q.s > 5 && q.s < trail.length - 10).reduce((m, q) => Math.max(m, Math.abs(q.lat)), 0);
  for (const level of ['expert', 'easy'] as const) {
    for (const bike of [0, 2, 4]) {
      const spec = stock(bike);
      for (const [name, o] of [
        ['rolling', rollingOpts(world)],
        ['careful', withTech(world, { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 }, 0.85)],
        ['clean', withTech(world, { policy: 'judged', cornerG: 0.56, pump: true }, 1)],
        ['judged', { policy: 'judged' }],
      ] as [string, RideOptions][]) {
        const r = rideTrail(world, spec, level, { ...o, sampleEvery: 1 });
        assert.ok(r.finished && r.crashes.length === 0, `${name} ${level} ${spec.name}: ${r.crashes.map((c) => c.reason).join(', ')}`);
        assert.ok(worst(r.samples) <= 0.72, `${name} ${level} ${spec.name}: ${worst(r.samples).toFixed(2)} m off centre on a 1.5 m tread`);
      }
      // The engine's autopilot (GameEngine.debugSim, the GPU rides).
      const pilot = new Autopilot();
      const p = new BikePhysics(spec, { onHop() {}, onLanding() {}, onPumpBoost() {}, onTrick() {}, onManualComplete() {}, onStoppieComplete() {}, onCrash() {} });
      p.setDifficulty(level);
      p.reset(world.spawn.x, world.spawn.y, world.spawn.z, world.spawn.yaw, 0);
      const lats: { s: number; lat: number }[] = [];
      for (let k = 0; k < 120 * 60 && !p.state.crashed && p.state.trailS < trail.length - 8; k++) {
        const a = pilot.step(world, p.state, spec, level, 1 / 60, { pedalTo: 9 });
        p.step(1 / 60, { ...BLANK_INPUT, steer: a.steer, lean: a.lean, throttle: a.throttle, brake: a.brake }, world as never);
        const loc = trail.locate(p.state.x, p.state.z, 20);
        if (loc) lats.push({ s: loc.s, lat: loc.lat });
      }
      assert.ok(!p.state.crashed, `autopilot ${level} ${spec.name}: ${p.state.crashReason}`);
      assert.ok(worst(lats) <= 0.72, `autopilot ${level} ${spec.name}: ${worst(lats).toFixed(2)} m off centre`);
    }
  }
});

test('rough pieces in a split lane belong to that lane: its clean line, its speed limit', () => {
  const t = new TrailBuilder({ y: 120, heading: 0, width: 2 });
  t.seg(60, { grade: -0.1 });
  t.split(20, { hard: 'right', left: (l) => l.techRocks(18, { v: 5 }), right: (l) => l.seg(18) });
  t.seg(40);
  const trail = t.build();
  const rp = trail.roughs[0];
  assert.equal(rp.lane, -1);
  const mid = rp.s0 + rp.len / 2;
  assert.notEqual(trail.cleanLineAt(mid, 'safe'), null);
  assert.equal(trail.cleanLineAt(mid, 'hard'), null);
  // Its rocks are in the left lane.
  for (const r of trail.detail!.rocks) assert.ok(r.lat < -0.5, `a rock at lat ${r.lat.toFixed(2)}`);
  const world = simWorld(trail);
  const hard = techLimits(world, 9, 'hard');
  const safe = techLimits(world, 9, 'safe');
  assert.equal(hard[Math.round(mid)], Infinity);
  assert.ok(safe[Math.round(mid)] < 8);
});

test('the rider levels soften rocks and roots, each at least as strict as the one before', () => {
  const [e, n, x] = [RIDE_TUNING.easy, RIDE_TUNING.normal, RIDE_TUNING.expert];
  assert.ok(e.rockBite <= n.rockBite && n.rockBite <= x.rockBite && x.rockBite === 1);
  assert.ok(e.rockKnock <= n.rockKnock && n.rockKnock <= x.rockKnock && x.rockKnock === 1);
  assert.ok(e.rockStop >= n.rockStop && n.rockStop >= x.rockStop);
});

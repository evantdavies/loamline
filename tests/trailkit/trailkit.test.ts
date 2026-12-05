// The trail kit: jumps solved from a lip speed, berms banked from radius and speed, steep pitches,
// the hillside terrain, and the two showcase trails built from them (Honey Run, Slate Works).
//
// The design maths is checked on its own (pure ballistics at GRAVITY); the built pieces are then
// ridden with the real physics through the reference rider in tools/sim, and the showcase trails
// are ridden end to end. Nothing here hard-codes a speed the physics would have to agree with:
// pieces are sized from their design speed and the rides check what actually happens.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import { GRAVITY } from '../../src/physics/BikePhysics';
import type { BikeSpec } from '../../src/types';
import { buildTerrain } from '../../src/world/Terrain';
import { THEMES } from '../../src/world/Themes';
import { TrailBuilder, type Trail, type TrailFeature } from '../../src/world/Trail';
import { ballisticTouchdown, bermHeightFor, bermSlopeAtLine, cornerHoldSpeed, designJump, designSteep, flightY, neutralBank, type JumpShape } from '../../src/world/TrailDesign';
import { featureHint } from '../../src/world/LineHints';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import { rideTrail } from '../../tools/sim/rider';
import { simWorld } from '../../tools/sim/world';
import { airAt, classify, landingZone, roughReport, sweepJump } from '../../tools/trailcheck/lib';

const DEG = Math.PI / 180;
const HARDTAIL: BikeSpec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);
const SHOWCASE = ['honey_run', 'slate_works'] as const;

// ---------------------------------------------------------------------------------------------
// Jumps: the design maths
// ---------------------------------------------------------------------------------------------

interface Case {
  shape: JumpShape;
  v: number;
  grade: number;
  lip?: number;
  step?: number;
  h?: number;
  window: number;
}

const CASES: Case[] = [];
for (const grade of [-0.06, -0.1, -0.15]) {
  for (const v of [6, 8, 10, 12, 14]) {
    // Lip angles as built: steeper on slow jumps, flatter on fast ones (a steep lip at speed is a tall one).
    CASES.push({ shape: 'table', v, grade, lip: Math.min(16 + v, 34 - v), window: 3.5 });
    CASES.push({ shape: 'gap', v, grade, lip: Math.min(18 + v, 36 - v), window: 2 });
    CASES.push({ shape: 'table', v, grade, lip: 8, step: 0.6 + v * 0.08, window: 3 }); // step-down
  }
  for (const v of [7, 9, 11]) CASES.push({ shape: 'table', v, grade, lip: 26, step: -0.5, window: 3 }); // step-up
  for (const v of [4, 6, 8]) CASES.push({ shape: 'drop', v, grade, h: 0.8 + v * 0.25, window: 4 });
}
const label = (c: Case): string => `${c.shape}${c.step ? ` step ${c.step.toFixed(1)}` : ''} v ${c.v} grade ${c.grade}`;

test('a ballistic rider at the design speed lands on the landing, for every shape over a range of speeds and grades', () => {
  for (const c of CASES) {
    const g = designJump(c.shape, { v: c.v, grade: c.grade, lip: c.lip, step: c.step, h: c.h, window: c.window });
    const at = ballisticTouchdown(g, g.v);
    assert.ok(at >= g.knuckleAt - 0.05 && at <= g.landEndAt, `${label(c)}: touches down at ${at.toFixed(2)}, landing is ${g.knuckleAt.toFixed(2)}..${g.landEndAt.toFixed(2)}`);
    // The window: the slowest rider in it clears the knuckle (a drop has none: it lands on the slope),
    // the fastest still comes down on the straight landing, with room to spare.
    const lo = ballisticTouchdown(g, g.vMin);
    const hi = ballisticTouchdown(g, g.vMax);
    if (c.shape !== 'drop') assert.ok(lo >= g.knuckleAt - 0.35, `${label(c)}: the slow end of the window (${g.vMin.toFixed(1)} m/s) lands ${(g.knuckleAt - lo).toFixed(2)} m short of the knuckle`);
    assert.ok(hi <= g.landEndAt - 0.5, `${label(c)}: the fast end of the window (${g.vMax.toFixed(1)} m/s) lands ${(hi - g.landEndAt).toFixed(2)} m from the end of the landing`);
    between(g.vMax - g.vMin, c.window - 0.01, c.window + 0.01, `${label(c)}: window`);
  }
});

test('landings are at least as long as the flight over them, steeper than the trail, and the lips are real sizes', () => {
  for (const c of CASES) {
    const g = designJump(c.shape, { v: c.v, grade: c.grade, lip: c.lip, step: c.step, h: c.h, window: c.window });
    const flightOver = ballisticTouchdown(g, g.vMax) - g.knuckleAt;
    assert.ok(g.landLen >= flightOver + 1.0, `${label(c)}: landing ${g.landLen.toFixed(1)} m for ${flightOver.toFixed(1)} m of flight over it`);
    assert.ok(g.landDeg > Math.atan(-c.grade) / DEG + 3, `${label(c)}: landing ${g.landDeg.toFixed(1)}° is not steeper than the ${(c.grade * 100).toFixed(0)} % trail`);
    if (c.shape !== 'drop') {
      // A step-down's lip is a low kicker (the height is in the step); everything else has a real lip.
      between(g.faceH, (c.step ?? 0) > 0 ? 0.1 : 0.3, 2.6, `${label(c)}: lip height`);
      // The take-off is a transition, not a kink: about 1.35 g at the bottom at the design speed.
      assert.ok(g.lipR >= (g.v * g.v) / (GRAVITY * 1.4) - 0.01, `${label(c)}: take-off radius ${g.lipR.toFixed(1)} m is too tight for ${g.v} m/s`);
    }
    if (c.shape === 'drop') {
      // A drop lands like a drop: its slope turns the rest of the fall into speed, so it is never
      // harder than dropping the same face to flat, but not much softer either at these speeds.
      const face = -g.knuckleY;
      assert.ok(g.efh[1] < face, `${label(c)}: a ${face.toFixed(1)} m drop lands like a ${g.efh[1].toFixed(2)} m drop to flat`);
    } else {
      // The landing at the design speed is firm at most: no worse than a 1.8 m drop to flat (under 1 m
      // on green jumps). Steeper landings would be softer but cost the trail height at every jump.
      assert.ok(g.efh[1] < 1.8, `${label(c)}: landing at the design speed is like a ${g.efh[1].toFixed(2)} m drop to flat`);
      if (c.v <= 9 && c.grade >= -0.1) assert.ok(g.efh[1] < 1.0, `${label(c)}: a green jump lands like a ${g.efh[1].toFixed(2)} m drop to flat`);
    }
  }
  // Sizes for rolling speed: a green table at 9 m/s is a medium table, a fast one a large one.
  const mid = designJump('table', { v: 9, grade: -0.1, lip: 24, window: 3.5 });
  const big = designJump('table', { v: 13, grade: -0.12, lip: 24, window: 2 });
  between(mid.gap, 3, 9, 'deck of a 9 m/s table');
  between(big.gap, 9, 15, 'deck of a 13 m/s table');
  // The flight path the landing is matched to is the real one (same gravity as the physics).
  between(flightY(5, 10, 25), 5 * Math.tan(25 * DEG) - (GRAVITY * 25) / (200 * Math.cos(25 * DEG) ** 2) - 1e-9, 5 * Math.tan(25 * DEG) - (GRAVITY * 25) / (200 * Math.cos(25 * DEG) ** 2) + 1e-9, 'flight height');
});

// ---------------------------------------------------------------------------------------------
// Jumps: ridden with the real physics
// ---------------------------------------------------------------------------------------------

/** A straight trail at one grade with one piece on it. */
function pieceTrail(grade: number, lay: (t: TrailBuilder) => void, width = 4.6): Trail {
  const t = new TrailBuilder({ y: 120, heading: 0, width });
  t.seg(70, { grade });
  lay(t);
  t.seg(70, { grade });
  return t.build();
}

test('built jumps land in the sweet spot at the design lip speed, with a measured window close to the design', () => {
  const cases: [string, (t: TrailBuilder) => void][] = [
    ['tabletop 7 m/s', (t) => t.tabletop({ v: 7, lip: 20, window: 4 })],
    ['tabletop 10 m/s', (t) => t.tabletop({ v: 10, lip: 24, window: 3.5 })],
    ['step-down 9 m/s', (t) => t.stepDown({ v: 9, lip: 10, step: 1.2, window: 3 })],
    ['drop 6 m/s', (t) => t.drop({ v: 6, h: 1.5, window: 4 })],
  ];
  for (const [name, lay] of cases) {
    const world = simWorld(pieceTrail(-0.1, lay));
    const f = world.trail.feats.find((x) => x.lipAt !== undefined) as TrailFeature;
    const j = sweepJump(world, HARDTAIL, 'expert', f, 0, { step: 0.5, max: 16 });
    assert.ok(j.window, `${name}: no entry speed lands in the sweet spot`);
    const [lo, hi] = j.window;
    const v = f.designSpeed ?? NaN;
    assert.ok(v >= lo - 0.3 && v <= hi + 0.3, `${name}: design speed ${v.toFixed(1)} m/s is outside the measured sweet spot ${lo.toFixed(1)}-${hi.toFixed(1)}`);
    const want = (f.speedWindow?.[1] ?? 0) - (f.speedWindow?.[0] ?? 0);
    assert.ok(hi - lo >= want * 0.6, `${name}: measured sweet spot ${(hi - lo).toFixed(1)} m/s wide, designed ${want.toFixed(1)}`);
  }
});

test('a tabletop is rollable: a slow rider rolls the deck and the landing without crashing', () => {
  const world = simWorld(pieceTrail(-0.1, (t) => t.tabletop({ v: 10, lip: 24, window: 3.5 })));
  const f = world.trail.feats[0];
  const lipS = f.s0 + (f.lipAt ?? 0);
  for (const u of [2.5, 3.5, 4.5]) {
    // Hold `u` (pedalling up the take-off if need be) to the lip, then coast over.
    const r = rideTrail(world, HARDTAIL, 'expert', {
      policy: 'coast', coastPedal: 0, fromS: lipS - 25, startSpeed: u, toS: f.s0 + f.len + 10, respawn: false, sampleEvery: 1, maxTime: 40,
      tweak: (inp, ctx) => {
        if (ctx.s < lipS - 0.3) {
          inp.throttle = ctx.state.speed < u - 0.2 ? 1 : 0;
          inp.brake = ctx.state.speed > u + 0.2 ? 0.6 : 0;
        }
      },
    });
    assert.equal(r.crashes.length, 0, `rolled at ${u} m/s: ${r.crashes.map((c) => c.reason).join(', ')}`);
    assert.ok(r.s >= f.s0 + f.len + 9, `rolled at ${u} m/s: stalled at ${r.s.toFixed(1)} m (piece ends at ${(f.s0 + f.len).toFixed(1)})`);
    const air = airAt(r, landingZone(world, f));
    assert.ok(!air || air.quality !== 'crash', `rolled at ${u} m/s: ${air?.quality}`);
  }
  // A gap's chicken line is a filled strip down one edge: it profiles exactly like the table.
  const gapWorld = simWorld(pieceTrail(-0.1, (t) => t.gap({ v: 10, lip: 26, window: 2, chicken: 'right' }), 5.4));
  const g = gapWorld.trail.feats[0];
  const geom = g.geom!;
  const mid = g.s0 + geom.lipAt + geom.gap * 0.5;
  const hw = gapWorld.trail.poseAt(mid).halfW;
  const surf = (s: number, lat: number): number => {
    const p = gapWorld.trail.poseAt(s, lat);
    return gapWorld.sampleGround(p.x, p.z).height;
  };
  assert.ok(surf(mid, hw - 0.6) - surf(mid, 0) > 0.5, 'the chicken line is not filled in over the gap');
});

// ---------------------------------------------------------------------------------------------
// Corners
// ---------------------------------------------------------------------------------------------

test('berm banking matches radius and speed; flat corners and switchbacks are left flat on purpose', () => {
  for (const v of [6, 8, 10, 12]) {
    for (const R of [8, 12, 18]) {
      for (const hw of [1.7, 2.3, 3]) {
        const wall = bermHeightFor(v, R, hw);
        const bank = Math.atan(bermSlopeAtLine(wall, hw));
        const want = Math.min(40 * DEG, Math.atan(Math.tan(neutralBank(v, R) * 0.8)));
        between(bank / DEG, want / DEG - 0.01, want / DEG + 0.01, `bank on the riding line, ${v} m/s on R ${R} m`);
        // Banked like that, the corner holds its speed on tyres that give only half a g.
        assert.ok(cornerHoldSpeed(R, bank, 0.5) >= v, `${v} m/s on R ${R} m banked ${(bank / DEG).toFixed(0)}° needs more than 0.5 g of grip`);
      }
    }
  }
  // Built into a trail, the banking survives the smoothing of the berm wall (within a few degrees).
  const t = new TrailBuilder({ y: 120, heading: 0, width: 4.6 });
  t.seg(50, { grade: -0.08 });
  t.berm(130, 12, { v: 9.5 });
  t.seg(40);
  t.flatCorner(-60, 14, { v: 7 });
  t.seg(40);
  t.switchback(150, { radius: 6, v: 4.5 });
  t.seg(40);
  const corners = t.build().corners;
  assert.equal(corners.length, 3, `found ${corners.length} corners`);
  const [berm, flat, hairpin] = corners;
  assert.equal(berm.kind, 'berm');
  assert.equal(berm.designSpeed, 9.5);
  const want = Math.min(40, (neutralBank(9.5, berm.radius) * 0.8) / DEG);
  between(berm.bank, want - 5, want + 2, `berm bank (radius ${berm.radius.toFixed(1)} m)`);
  between(berm.radius, 11, 14, 'berm radius');
  assert.equal(flat.kind, 'flat');
  between(flat.bank, -2, 2, 'flat corner bank');
  assert.equal(hairpin.kind, 'switchback');
  between(hairpin.bank, -2, 2, 'switchback bank');
  between(hairpin.radius, 5, 7.5, 'switchback radius');
});

// ---------------------------------------------------------------------------------------------
// Steep ground: chutes, rock rolls, drops; the hillside
// ---------------------------------------------------------------------------------------------

test('steep faces (40-70 %) sample continuous heights on and beside the tread, on flat and hillside terrain', () => {
  const t = new TrailBuilder({ y: 160, heading: 30, width: 4 });
  t.seg(40, { grade: -0.12 });
  t.chute(8, { face: -0.55, v: 5, gradeOut: -0.08 });
  t.seg(25, { grade: -0.1, turn: 30 });
  t.slab(6, { face: -0.7, v: 4.5, gradeOut: -0.06 });
  t.seg(25, { grade: -0.1 });
  t.offCamber(24, { tilt: 10, low: 'left', v: 6 });
  t.seg(40, { grade: -0.1 });
  const trail = t.build();
  const steep = trail.feats.filter((f) => f.kind === 'chute' || f.kind === 'slab');
  assert.equal(steep.length, 2);
  for (const hill of [false, true]) {
    const terrain = buildTerrain(trail, THEMES.quarry ?? THEMES.meadow, 7, hill);
    for (const f of steep) {
      const face = f.kind === 'slab' ? 0.7 : 0.55;
      let steepest = 0;
      for (const lat of [-1.4, -0.7, 0, 0.7, 1.4]) {
        let prev = NaN;
        for (let s = f.s0 - 3; s <= f.s0 + f.len + 3; s += 0.05) {
          const p = trail.poseAt(s, lat);
          const h = terrain.heightAt(p.x, p.z);
          assert.ok(Number.isFinite(h), `${f.kind} hill=${hill}: height is ${h} at s ${s.toFixed(2)} lat ${lat}`);
          if (Number.isFinite(prev)) {
            const dh = Math.abs(h - prev);
            // 5 cm along a 70 % face is 3.5 cm of height: anything much more is a step in the ground.
            assert.ok(dh < 0.05 * (face + 0.3), `${f.kind} hill=${hill}: ground steps ${(dh * 100).toFixed(1)} cm in 5 cm at s ${s.toFixed(2)} lat ${lat}`);
            if (lat === 0) steepest = Math.max(steepest, dh / 0.05);
          }
          prev = h;
        }
      }
      // The face really is that steep, and no steeper.
      between(steepest, face - 0.08, face + 0.12, `${f.kind} hill=${hill}: steepest grade on the centreline`);
    }
  }
  // The design: a rolled entry the wheels stay down over at the entry speed, a compression out.
  const g = designSteep(6, { gradeIn: -0.1, gradeOut: -0.06, face: -0.6, v: 5 });
  assert.ok(g.entryR >= (5 * 5) / (GRAVITY * 0.62), `entry radius ${g.entryR.toFixed(1)} m launches the bike at 5 m/s`);
  between(g.fall, -6 - 0.1 * g.len - 0.6, -6 + 0.2, 'chute fall');
  // Every steep piece carries a coaching line, and warns when the rider is coming in too fast.
  for (const f of steep) {
    assert.ok(featureHint(f, 4, 10).length > 0, `${f.kind}: no hint`);
    assert.match(featureHint(f, (f.speedWindow?.[1] ?? 0) + 2, 10), /too fast/, `${f.kind}: no warning when too fast`);
  }
});

// ---------------------------------------------------------------------------------------------
// The showcase trails
// ---------------------------------------------------------------------------------------------

test('the showcase trails are built from speed-designed pieces on a real hillside', () => {
  for (const id of SHOWCASE) {
    const design = getZoneDesign(id);
    assert.ok(design.hill, `${id}: not on a hillside`);
    const trail = design.build();
    const meta = getZoneMeta(id);
    const finish = trail.markers.find((m) => m.kind === 'finish');
    assert.ok(finish, `${id}: no finish`);
    const y0 = trail.poseAt(11).y;
    const y1 = trail.poseAt(finish.s).y;
    between(y0 - y1, 80, 200, `${id}: drop start gate to finish (m)`);
    assert.equal(trail.markers.filter((m) => m.kind === 'checkpoint').length, 2, `${id}: checkpoints before the finish`);
    assert.equal(trail.markers.filter((m) => m.kind === 'token').length, meta.cargoTagCount, `${id}: cowbells`);
    assert.ok(trail.splits.length >= 1, `${id}: no split`);
    for (const sp of trail.splits) assert.ok(sp.hard === 'left' || sp.hard === 'right');
    // Every jump says what it was built for.
    for (const f of trail.feats.filter((x) => x.lipAt !== undefined)) {
      assert.ok(f.designSpeed && f.speedWindow && f.geom, `${id}: ${f.label} at ${f.s0.toFixed(0)} m has no design speed`);
    }
    // No two features of the same kind in a row on one line, except a rhythm section.
    const main = trail.feats.filter((f) => f.lane === undefined || trail.splits[f.split ?? 0].hard !== (f.lane < 0 ? 'left' : 'right'));
    const kindOf = (f: TrailFeature): string => f.style ?? f.kind;
    for (let i = 1; i < main.length; i++) {
      const a = main[i - 1];
      const b = main[i];
      if (kindOf(a) !== kindOf(b) || b.style === 'rhythm' || b.kind === 'log') continue;
      // Linked by a corner: a different thing in between.
      const corner = trail.corners.some((c) => c.s0 > a.s0 + a.len - 1 && c.s1 < b.s0 + 1);
      assert.ok(corner, `${id}: ${kindOf(a)} at ${a.s0.toFixed(0)} m then ${kindOf(b)} at ${b.s0.toFixed(0)} m`);
    }
  }
});

test('both showcase trails ride clean on every bike: Expert with the judged rider, Easy coasting', () => {
  for (const id of SHOWCASE) {
    const world = buildWorld(id);
    for (const bike of BIKES) {
      const spec = getEffectiveBikeSpec(bike, { fork: 1, shock: 1, tires: 1, brakes: 1 });
      for (const [level, policy] of [['expert', 'judged'], ['easy', 'coast']] as const) {
        const r = rideTrail(world, spec, level, { policy, sampleEvery: 0 });
        const who = `${id} ${spec.name} ${level} ${policy}`;
        const what = r.crashes.map((c) => `"${c.reason}" at ${c.s.toFixed(0)} m, ${c.speed.toFixed(1)} m/s`).join('; ');
        assert.ok(r.finished, `${who}: did not finish (reached ${r.s.toFixed(0)} m)`);
        assert.equal(r.crashes.length, 0, `${who}: ${what}`);
        // Every jump on the line it rode came down on its landing or was rolled.
        for (const f of world.trail.feats.filter((x) => x.lipAt !== undefined && x.lane === undefined)) {
          const z = landingZone(world, f);
          const v = classify(z, airAt(r, z));
          assert.ok(v === 'sweet' || v === 'rolled' || (level === 'easy' && v === 'short'), `${who}: ${f.label} at ${z.lipS.toFixed(0)} m → ${v}`);
        }
      }
    }
  }
});

// ---------------------------------------------------------------------------------------------
// Slate Works: technical singletrack (narrow benched tread, solid rocks and roots, braking bumps)
// ---------------------------------------------------------------------------------------------

test('Slate Works is technical singletrack: narrow benched tread, rocks and roots on the line, bumps into the hairpins', () => {
  const trail = getZoneDesign('slate_works').build();
  const finish = trail.markers.find((m) => m.kind === 'finish')!.s;
  // Tread 1.5-2.5 m wherever the trail is not a drop, a jump, a split or the gate and finish apron.
  const wide = (s: number): boolean =>
    s < 30 || s > finish - 30 || trail.splits.some((sp) => s > sp.s0 - 2 && s < sp.end + 2) || trail.feats.some((f) => (f.lipAt !== undefined || f.style === 'slab' || f.style === 'chute') && s > f.s0 - 3 && s < f.s0 + f.len + 3) || trail.corners.some((c) => s > c.s0 - 3 && s < c.s1 + 3);
  const tread = trail.pts.filter((p) => !wide(p.s)).map((p) => p.halfW * 2);
  assert.ok(tread.length > 200, `${tread.length} m of plain singletrack`);
  for (const w of tread) between(w, 1.45, 2.55, 'singletrack tread width (m)');
  const sorted = [...tread].sort((a, b) => a - b);
  between(sorted[Math.floor(sorted.length / 2)], 1.5, 2.1, 'median tread width (m)');
  // Benched where it crosses the hill: most of the trail.
  assert.ok(trail.pts.filter((p) => p.bench > 0.5).length > trail.pts.length * 0.7, 'benched');
  // Rough pieces: rock gardens and roots, each with its own clean line; the big ones have real blocks.
  const det = trail.detail;
  assert.ok(det, 'no rocks or roots');
  const rocks = trail.roughs.filter((r) => r.kind === 'rocks');
  const roots = trail.roughs.filter((r) => r.kind === 'roots');
  assert.ok(rocks.length >= 3 && roots.length >= 2, `${rocks.length} rock gardens, ${roots.length} root sections`);
  for (const rp of trail.roughs) {
    const f = trail.feats[rp.feature];
    assert.ok(f.rough !== undefined && f.designSpeed !== undefined, 'a rough piece says what it was built for');
    assert.notEqual(trail.cleanLineAt(rp.s0 + rp.len / 2, rp.lane === undefined ? 'safe' : rp.lane < 0 ? 'left' : 'right'), null, 'clean line');
  }
  assert.ok(det.rocks.filter((r) => r.h >= 0.2).length >= 8, 'big blocks on the straight lines');
  // Braking bumps on the run-in to both hairpins, and ruts through them.
  const hairpins = trail.corners.filter((c) => c.kind === 'switchback');
  assert.equal(hairpins.length, 2);
  for (const c of hairpins) {
    let bumps = 0;
    for (let s = c.s0 - 12; s < c.s0; s++) bumps = Math.max(bumps, trail.bumpsAt(s));
    assert.ok(bumps >= 0.04, `braking bumps before the hairpin at ${c.s0.toFixed(0)} m`);
    assert.ok(trail.pts.slice(Math.round(c.s0), Math.round(c.s1)).some((p) => p.rut > 0.02), `a rut through the hairpin at ${c.s0.toFixed(0)} m`);
  }
});

test('Slate Works: the reference riders thread the clean lines; flat out runs into the rocks; the medals and tasks match', () => {
  const world = buildWorld('slate_works');
  const trail = world.trail;
  const meta = getZoneMeta('slate_works');
  // (Coasting with no brakes is only a reference ride with Easy's aids.)
  for (const [level, name] of [['expert', 'judged'], ['easy', 'judged'], ['easy', 'coast']] as const) {
    {
      const r = rideTrail(world, HARDTAIL, level, { policy: name, sampleEvery: 1 });
      assert.ok(r.finished && r.crashes.length === 0, `${name} ${level}: ${r.crashes.map((c) => `${c.reason} at ${c.s.toFixed(0)} m`).join(', ')}`);
      for (const rp of trail.roughs) {
        if (rp.lane !== undefined) continue;
        const q = roughReport(world, r, rp);
        assert.ok(q.onClean >= 0.7, `${name} ${level}: ${(q.onClean * 100).toFixed(0)} % on the clean line at ${rp.s0.toFixed(0)} m`);
        assert.ok(q.tallest < 0.1, `${name} ${level}: a ${(q.tallest * 100).toFixed(0)} cm edge at ${rp.s0.toFixed(0)} m`);
      }
      if (level === 'easy' && name === 'coast') assert.ok(r.time <= meta.medals.bronze, `coasting on Easy: ${r.time.toFixed(1)} s, bronze ${meta.medals.bronze} s`);
      if (level === 'expert' && name === 'judged') assert.ok(r.time < meta.medals.gold, `judged rider ${r.time.toFixed(1)} s against gold ${meta.medals.gold} s`);
    }
  }
  // Flat out, straight through every garden: the slate stops it, or knocks it about badly.
  const flat = rideTrail(world, HARDTAIL, 'expert', { policy: 'pedal', sampleEvery: 1 });
  const rockCrash = flat.crashes.filter((c) => c.reason === 'Front wheel stopped dead').length;
  const big = flat.edges.filter((e) => e.height >= 0.15).length;
  assert.ok(rockCrash >= 1 && big >= 3, `flat out: ${rockCrash} stopped dead, ${big} big hits`);
  // Par and the silver-pace task are the silver time.
  assert.equal(meta.parTime, meta.medals.silver);
  assert.equal(meta.challenges.find((c) => c.type === 'finish_time')?.target, meta.medals.silver);
  assert.ok(meta.medals.gold < meta.medals.silver && meta.medals.silver < meta.medals.bronze);
});

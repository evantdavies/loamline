/**
 * Generated trails after the realism overhaul.
 *
 *  - `gen:1` ids build exactly what the live version built before the overhaul: layout signatures
 *    pinned from the live source (commit fdcf648), so old links, records and replays stay valid.
 *  - `gen:2` ids are pinned too (piece plans and layout signatures): change the generator, the
 *    compiler or the trail kit under them and these fail. Bump to `gen:3` rather than re-pinning
 *    once `gen:2` has shipped.
 *  - The compiler's frozen coasting model still agrees with the live physics.
 *  - A few `gen:2` trails ridden by the rolling reference rider (tools/sim/rider.ts): it finishes with
 *    no crash and every jump lands sweet. The full sweep is tests/trailgen/gen2-ride.ts.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { airDragOf, GRAVITY, rollCoef } from '../../src/physics/BikePhysics';
import { packPieces } from '../../src/world/gen/codec';
import { GEN2_SPEED } from '../../src/world/gen/speed2';
import { compileGen, genTrailInfo, genZoneDesign, genZoneMeta } from '../../src/world/TrailGen';
import { buildWorld } from '../../src/world/WorldBuilder';
import { SURFACE_PROPS } from '../../src/world/ZoneStructures';
import { rideTrail, type SimWorld } from '../../tools/sim/rider';
import { airAt, classify, landingZone, rollingOpts } from '../../tools/trailcheck/lib';

test('gen:1 trails build exactly what the live version built (layout signatures from the live source)', () => {
  const live: Record<string, [string, number]> = {
    'gen:1.d20261203': ['1xz819r', 798],
    'gen:1.sK7MQXP.m3x0': ['19r8v6y', 885],
    'gen:1.sAAAAAA.l5j9': ['1mi0mpc', 1035],
    'gen:1.c310.S43A2L2': ['mij924', 228],
    'gen:1.c922.S96R4G5J3D5K33T3M3W41B31O63C': ['h12tsz', 575],
  };
  for (const [id, [sig, len]] of Object.entries(live)) {
    const t = genZoneDesign(id as `gen:${string}`)!.build();
    assert.equal(t.signature(), sig, id);
    assert.equal(Math.round(t.length), len, id);
  }
});

test('gen:2 trails do not drift (cross-device determinism pin)', () => {
  const pins: [string, string, string, string][] = [
    ['gen:2.d20261204', 'S23S12T3S13W30R2S13S44J1L4S23R2S13CR2S13S23H2L2S13L2S13CR3S13S13O33S13L2S13S13H2R3S23S44A4S24G1L2S33', 'zggz5t', 'NETTLE RUN'],
    ['gen:2.sK7MQXP.m3x0', 'S53S43W31L2S13S34A2R4S23S44G1CL1S13R1S13L3S23S12T1S23CR3S13L2S13L1S23S14M1S24R1S13S13H1S33', '1nquo2l', 'BADGER RIDGE'],
    ['gen:2.sAAAAAA.l5j9', 'S23S35A5S24A4R2S23S45A4CL2S23S44J2L2S23S45G4S24G4CR4S23S45A5CL3S23R3S13L3S13S45G5R2S23', '1xf489e', 'CINDER FALL'],
    ['gen:2.c310.S43A2L2', 'S43A2L2', 'sggtdj', 'CLOVER DASH'],
    ['gen:2.c922.S96R4G5J3D5H3K33T3M3W41B31O63C', 'S96R4G5J3D5H3K33T3M3W41B31O63C', '118yoxx', 'LICHEN FALL'],
  ];
  for (const [id, pieces, sig, name] of pins) {
    assert.equal(packPieces(genTrailInfo(id)!.plan.pieces), pieces, id);
    assert.equal(genZoneDesign(id as `gen:${string}`)!.build().signature(), sig, id);
    assert.equal(genZoneMeta(id as `gen:${string}`)!.name, name, id);
  }
});

test('the frozen coasting model still matches the live physics (else make gen:3)', () => {
  const sprout = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  assert.equal(GEN2_SPEED.gravity, GRAVITY);
  assert.ok(Math.abs(GEN2_SPEED.drag / airDragOf(sprout) - 1) < 0.01, `drag ${GEN2_SPEED.drag} vs ${airDragOf(sprout)}`);
  for (const surf of ['dirt', 'wood', 'rock', 'grass', 'mud'] as const) {
    assert.ok(Math.abs(GEN2_SPEED.roll[surf] - rollCoef(SURFACE_PROPS[surf].drag)) < 0.002, surf);
  }
});

test('gen:2 trails are steep enough to roll and size every jump for a rolling speed', () => {
  for (const id of ['gen:2.sK7MQXP.m3f0', 'gen:2.sK7MQXP.m4j0', 'gen:2.sK7MQXP.m3t0', 'gen:2.sAAAAAA.l5x0']) {
    const c = compileGen(id as `gen:${string}`)!;
    const t = c.trail;
    const fin = t.pts[Math.min(t.pts.length - 1, Math.round(c.finishS / t.ds))];
    const drop = t.pts[0].y - fin.y;
    const grade = drop / c.finishS;
    assert.ok(grade > 0.08 && grade < 0.2, `${id} mean grade ${grade.toFixed(3)}`);
    assert.ok(drop > 50, `${id} drop ${drop.toFixed(0)} m`);
    for (const f of t.feats) {
      if (f.lipAt === undefined) continue;
      assert.ok(f.designSpeed !== undefined && f.designSpeed >= 4 && f.designSpeed <= 16.5, `${id} jump at ${f.s0.toFixed(0)}`);
      assert.ok(f.speedWindow && f.speedWindow[1] - f.speedWindow[0] >= 3, `${id} sweet spot at ${f.s0.toFixed(0)}`);
    }
    for (const k of t.corners) if (k.kind === 'berm') assert.ok(k.designSpeed !== undefined && k.designSpeed >= 4, `${id} berm at ${k.s0.toFixed(0)}`);
    const m = genZoneMeta(id as `gen:${string}`)!;
    assert.ok(Math.abs(m.medals.gold - c.est!.time * 1.04) < 1, `${id} gold ${m.medals.gold} for an estimate of ${c.est!.time.toFixed(1)} s`);
  }
});

test('the rolling reference rider finishes gen:2 trails with no crash and every jump sweet', () => {
  const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  for (const id of ['gen:2.sK7MQXP.m2f0', 'gen:2.sBCDEFG.m4j0', 'gen:2.sHJKLMN.m3t0']) {
    const world = buildWorld(id as never) as unknown as SimWorld;
    const r = rideTrail(world, spec, 'expert', { ...rollingOpts(world), sampleEvery: 1 });
    assert.ok(r.finished, `${id} finished`);
    assert.equal(r.crashes.length, 0, `${id} crashes ${r.crashes.map((k) => `${k.s.toFixed(0)} ${k.reason}`).join(', ')}`);
    for (const f of world.trail.feats) {
      if (f.lipAt === undefined || f.lane !== undefined) continue;
      const z = landingZone(world, f);
      assert.equal(classify(z, airAt(r, z)), 'sweet', `${id} ${f.label} at ${z.lipS.toFixed(0)} m`);
    }
  }
});

// Honest runs verify: every built-in trail ridden in Node by the game's autopilot through the game's
// own step path and recorder (tests/verify/ride.ts) re-runs on the verifier to the same centisecond,
// with no drift at all (V8 against V8). Also rides with crashes and rewinds, the harder levels, and a
// trail of the day with weather; and the server bundle (relay/dist/verifier.mjs as built for a deploy)
// verifies a proof too.
import '../../src/verify/detmath'; // first: the game's deterministic Math
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ZONES } from '../../src/data/zones';
import { DAILY_CONDITIONS_FROM, STANDARD_CODE } from '../../src/world/Conditions';
import { dailyZoneId } from '../../src/world/TrailGen';
import { decodeProof } from '../../src/verify/proof';
import { boardCondition } from '../../src/verify/rules';
import { verifyRun } from '../../src/verify/verify';
import { ride, worlds } from './ride';

const DAY = 86_400_000;

async function rideAndVerify(zoneId: string, o: Parameters<typeof ride>[1] = {}, nowMs?: number) {
  const r = ride(zoneId, o);
  assert.ok(r.finished, `${zoneId} finished`);
  assert.ok(r.bytes, `${zoneId} has a proof`);
  const v = await verifyRun(r.bytes!, { worldCache: worlds, nowMs });
  assert.ok(v.ok, `${zoneId}: ${v.ok ? '' : `${v.code} ${v.reason}`}`);
  if (!v.ok) throw new Error('unreachable');
  assert.equal(v.timeCs, r.timeCs, `${zoneId} time`);
  assert.equal(v.maxDrift, 0, `${zoneId} drift`);
  return { r, v };
}

for (const z of ZONES) {
  test(`honest run verifies: ${z.id} (easy)`, async () => {
    const { r, v } = await rideAndVerify(z.id);
    assert.equal(v.zoneId, z.id);
    assert.equal(v.cond, STANDARD_CODE);
    assert.equal(v.level, 'easy');
    assert.equal(v.ghost.hz, 10);
    assert.equal(v.ghost.time, v.timeCs / 100);
    assert.ok(v.ghost.f.length / 7 >= Math.floor(v.timeCs / 10), 'ghost covers the run');
    console.log(`  ${z.id}: ${(v.timeCs / 100).toFixed(2)} s, proof ${r.bytes!.length} B, ${r.rewinds} rewinds, verify ${v.verifyMs} ms`);
  });
}

test('honest runs verify at Normal and Expert, on other bikes', async () => {
  await rideAndVerify('red_mesa', { level: 'expert', bike: 2, upgrades: { fork: 3, shock: 2, tires: 3, brakes: 1 } });
  await rideAndVerify('night_shift', { level: 'normal', bike: 4 });
});

test('an Easy run with crashes and rewinds (crash, stuck rule, manual R) verifies', async () => {
  // Throw the bike off line twice (it crashes and is rewound) and press R twice.
  const { r, v } = await rideAndVerify('tinderbox', {
    rewindsAt: [25, 48],
    tweak: (inp, { run }) => {
      const t = run.elapsed;
      if ((t > 12 && t < 14.5) || (t > 36 && t < 38)) {
        inp.steer = 1;
        inp.lean = 1;
        inp.throttle = 1;
        inp.brake = 0;
      }
    },
  });
  assert.ok(r.rewinds >= 3, `rewinds ${r.rewinds}`);
  assert.ok(r.crashes >= 1, `crashes ${r.crashes}`);
  assert.equal(r.carried, 0);
  const p = await decodeProof(r.bytes!);
  assert.equal(p!.events.length, r.rewinds);
  console.log(`  tinderbox with ${r.crashes} crashes, ${r.rewinds} rewinds: ${(v.timeCs / 100).toFixed(2)} s`);
});

test('a trail of the day in its own weather verifies', async () => {
  // The first days with weather: pick one with wind and one wet (the weather is the same for everyone).
  let windy = -1;
  let wet = -1;
  const from = Date.UTC(2026, 11, 5, 12);
  for (let d = 0; d < 60 && (windy < 0 || wet < 0); d++) {
    const c = boardCondition(dailyZoneId(from + d * DAY));
    if (windy < 0 && c[2] !== '0') windy = d;
    if (wet < 0 && c[1] !== '0' && c[2] === '0') wet = d;
  }
  assert.ok(windy >= 0 && wet >= 0);
  assert.ok(DAILY_CONDITIONS_FROM <= 20261205);
  for (const d of [windy, wet]) {
    const now = from + d * DAY;
    const id = dailyZoneId(now);
    const cond = boardCondition(id);
    const { v } = await rideAndVerify(id, { cond, maxS: 900 }, now);
    assert.equal(v.cond, cond);
    console.log(`  ${id} in ${cond}: ${(v.timeCs / 100).toFixed(2)} s`);
  }
});

test('the server bundle verifies a proof (relay/dist/verifier.mjs as deployed)', async () => {
  const path = process.env.LOAMLINE_VERIFIER;
  assert.ok(path, 'run through tests/verify/run.mjs');
  const server = (await import(path!)) as typeof import('../../src/verify/server-entry');
  const r = ride('headland', { level: 'normal' });
  const v = await server.verifyRun(r.bytes!, { worldCache: new server.WorldCache(2) });
  assert.ok(v.ok, v.ok ? '' : v.reason);
  if (!v.ok) return;
  assert.equal(v.timeCs, r.timeCs);
  assert.equal(v.maxDrift, 0);
  // The board ghost is an ordinary ghost link.
  const code = await server.encodeRun({ ...v.ghost, name: 'Tester', livery: { primaryColor: '#112233', accentColor: '#445566', forkColor: '#778899', rimColor: '#aabbcc', pattern: 'solid' }, date: Date.now() });
  assert.ok(code.length > 50);
  assert.equal(server.RULES_HASH.length, 16);
  assert.equal(server.boardKey('headland', v.sig, v.cond, v.level), `${server.BOARD_SEASON}|headland|${v.sig}|${STANDARD_CODE}|normal`);
});

// Building blocks of world-board proofs: physics save / restore and determinism, quantised input,
// the deflate encoder, board rules and the name filter.
import '../../src/verify/detmath'; // first: the game's deterministic Math
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inflateRawSync } from 'node:zlib';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { ZONES } from '../../src/data/zones';
import { Autopilot } from '../../src/engine/Autopilot';
import { BikePhysics } from '../../src/physics/BikePhysics';
import { homeCondition } from '../../src/ui/conditionsStore';
import { STANDARD_CODE } from '../../src/world/Conditions';
import { dailyZoneId } from '../../src/world/TrailGen';
import { deflateRawSync } from '../../src/verify/deflate';
import { blankInput, INPUT_BYTES, inputBytesValid, packInput, quantiseInput, unpackInput } from '../../src/verify/input';
import { nameAllowed } from '../../src/verify/names';
import { BOARD_SEASON, boardCondition, boardKey, RULES_HASH, trailBoardReason } from '../../src/verify/rules';
import { FIXED_DT, placeRider, rewindPoint, SoloRun, spawnRider } from '../../src/verify/runCore';
import type { InputState } from '../../src/types';
import { worlds } from './ride';

const noop = (): void => undefined;
const cbs = { onHop: noop, onLanding: noop, onPumpBoost: noop, onTrick: noop, onManualComplete: noop, onStoppieComplete: noop, onCrash: noop };
const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const DAY = 86_400_000;

/** Ride `n` steps of the autopilot from the current state, returning the inputs used. */
function pilotSteps(p: BikePhysics, zoneId: string, n: number): InputState[] {
  const w = worlds.get(zoneId);
  const pilot = new Autopilot();
  const out: InputState[] = [];
  for (let i = 0; i < n; i++) {
    const a = pilot.step(w, p.state, spec, 'easy', FIXED_DT, { pedalTo: 11 });
    const inp = { ...blankInput(), steer: a.steer, lean: a.lean, throttle: a.throttle, brake: a.brake, hopHeld: !!a.hopHeld, hopJustReleased: !!a.hopJustReleased, hopCharge: a.hopCharge ?? 0 };
    quantiseInput(inp);
    p.step(FIXED_DT, inp, w);
    out.push(inp);
  }
  return out;
}

test('save, step N, restore, step N again: identical state', () => {
  const w = worlds.get('red_mesa');
  const p = new BikePhysics(spec, cbs);
  p.setDifficulty('expert');
  spawnRider(p, w);
  pilotSteps(p, 'red_mesa', 2400); // well into the trail: airs, landings, corners
  const saved = p.saveState();
  const inputs = pilotSteps(p, 'red_mesa', 1800);
  const a = p.saveState();
  assert.ok(p.loadState(saved));
  assert.deepEqual(p.saveState(), saved, 'restored state reads back the same');
  for (const inp of inputs) p.step(FIXED_DT, { ...inp }, w);
  const b = p.saveState();
  assert.equal(a.length, b.length);
  for (let i = 0; i < a.length; i++) assert.ok(Object.is(a[i], b[i]), `${p.stateLayout()[i]}: ${a[i]} vs ${b[i]}`);
});

test('state layout: fixed length, names, no config', () => {
  const p = new BikePhysics(spec, cbs);
  const n0 = p.saveState().length;
  const names = p.stateLayout();
  assert.equal(names.length, n0);
  for (const k of ['state.x', 'state.speed', 'state.crashed', 'state.surface', 'slip', 'mode', 'knock', 'envF.h', 'envF.kind', 'wobblePhase']) assert.ok(names.includes(k), k);
  for (const k of ['spec', 'cb', 'tune', 'level', 'pristine']) assert.ok(!names.some((n) => n === k || n.startsWith(`${k}.`)), k);
  const w = worlds.get('honey_run');
  spawnRider(p, w);
  pilotSteps(p, 'honey_run', 1200);
  assert.equal(p.saveState().length, n0, 'riding adds no fields');
  assert.ok(!p.loadState(new Float64Array(n0 - 1)), 'wrong length refused');
});

test('reset forgets everything: a reset after a long ride equals a fresh one', () => {
  const w = worlds.get('mossback');
  const fresh = new BikePhysics(spec, cbs);
  fresh.setDifficulty('normal');
  spawnRider(fresh, w);
  const used = new BikePhysics(spec, cbs);
  used.setDifficulty('normal');
  spawnRider(used, w);
  pilotSteps(used, 'mossback', 3000);
  spawnRider(used, w);
  assert.deepEqual(used.saveState(), fresh.saveState());
  // And the same through a rewind placement.
  const r = rewindPoint(w, 200);
  placeRider(fresh, w, r.s, r.v);
  placeRider(used, w, r.s, r.v);
  assert.deepEqual(used.saveState(), fresh.saveState());
});

test('heavy-landing knock is deterministic and random-looking', () => {
  const p = new BikePhysics(spec, cbs) as unknown as { knockRandom(): number };
  const q = new BikePhysics(spec, cbs) as unknown as { knockRandom(): number };
  const xs: number[] = [];
  for (let i = 0; i < 2000; i++) {
    const a = p.knockRandom();
    assert.equal(a, q.knockRandom());
    assert.ok(a >= 0 && a < 1);
    xs.push(a);
  }
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
  assert.ok(Math.abs(mean - 0.5) < 0.03, `mean ${mean}`);
  assert.ok(new Set(xs.map((x) => Math.floor(x * 10))).size === 10);
});

test('quantised input: ranges, idempotent, packs exactly', () => {
  const inp = { ...blankInput(), throttle: 0.73, brake: 1.4, hopCharge: -0.2, steer: -0.333, pitch: 2, lean: Number.NaN, hopHeld: true, pumpHeld: true, noHandHeld: true };
  quantiseInput(inp);
  assert.equal(inp.throttle, Math.round(0.73 * 255) / 255);
  assert.equal(inp.brake, 1);
  assert.equal(inp.hopCharge, 0);
  assert.equal(inp.steer, Math.round(-0.333 * 127) / 127);
  assert.equal(inp.pitch, 1);
  assert.equal(inp.lean, 0);
  const again = { ...inp };
  quantiseInput(again);
  assert.deepEqual(again, inp);
  const b = new Uint8Array(INPUT_BYTES);
  packInput(inp, b, 0);
  assert.ok(inputBytesValid(b, 0));
  const back = blankInput();
  unpackInput(b, 0, back);
  for (const k of ['throttle', 'brake', 'hopCharge', 'steer', 'pitch', 'lean', 'hopHeld', 'hopJustReleased', 'pumpHeld', 'barspinPressed', 'tabletopHeld', 'noHandHeld'] as const) assert.equal(back[k], inp[k], k);
  // Every code survives the round trip; out-of-range codes are refused.
  for (let c = 0; c <= 254; c++) {
    const x = { ...blankInput(), steer: (c - 127) / 127, throttle: c / 255 };
    quantiseInput(x);
    packInput(x, b, 0);
    assert.equal(b[3], c);
    assert.equal(b[0], c);
  }
  b[3] = 255;
  assert.ok(!inputBytesValid(b, 0));
  b[3] = 127;
  b[6] = 64;
  assert.ok(!inputBytesValid(b, 0));
});

test('deflate-raw encoder: zlib inflates it back', () => {
  let x = 12345;
  const rnd = (): number => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 16) & 255;
  const cases: Uint8Array[] = [new Uint8Array(0), new Uint8Array([7]), new Uint8Array(100000).fill(3)];
  cases.push(Uint8Array.from({ length: 70000 }, rnd));
  cases.push(Uint8Array.from({ length: 200000 }, (_, i) => (i % 977 < 400 ? (i * 7) & 255 : rnd() & 3)));
  const f = new Float64Array(30000);
  for (let i = 0; i < f.length; i++) f[i] = i % 5 === 0 ? 0 : Math.sin(i) * 1000;
  cases.push(new Uint8Array(f.buffer));
  for (const c of cases) {
    const z = deflateRawSync(c);
    assert.deepEqual(new Uint8Array(inflateRawSync(z)), c);
  }
});

test('board rules: built-in trails standard only, trail of the day near its date, keys', () => {
  const now = Date.UTC(2026, 11, 20, 12);
  for (const z of ZONES) {
    assert.equal(trailBoardReason(z.id, STANDARD_CODE, now), null, z.id);
    assert.match(trailBoardReason(z.id, '120000', now) ?? '', /conditions/);
  }
  assert.match(trailBoardReason('skills_park', STANDARD_CODE, now) ?? '', /skills park/);
  const today = dailyZoneId(now);
  assert.equal(trailBoardReason(today, boardCondition(today), now), null);
  assert.equal(trailBoardReason(dailyZoneId(now - DAY), boardCondition(dailyZoneId(now - DAY)), now), null, 'yesterday');
  assert.equal(trailBoardReason(dailyZoneId(now + DAY), boardCondition(dailyZoneId(now + DAY)), now), null, 'tomorrow');
  assert.match(trailBoardReason(dailyZoneId(now - 7 * DAY), boardCondition(dailyZoneId(now - 7 * DAY)), now) ?? '', /current trail of the day/);
  assert.match(trailBoardReason('gen:2.sK7MQXP.m3x0', STANDARD_CODE, now) ?? '', /Generated/);
  assert.match(trailBoardReason('nope', STANDARD_CODE, now) ?? '', /no world board/);
  assert.equal(boardKey('honey_run', 'abc', STANDARD_CODE, 'expert'), `${BOARD_SEASON}|honey_run|abc|${STANDARD_CODE}|expert`);
  assert.equal(typeof RULES_HASH, 'string');
  assert.ok(RULES_HASH.length > 0);
});

test('board condition matches the game\'s home condition for every trail', () => {
  for (const z of ZONES) assert.equal(boardCondition(z.id), homeCondition(z.id));
  let differs = 0;
  for (let d = 0; d < 60; d++) {
    const id = dailyZoneId(Date.UTC(2026, 11, 1) + d * DAY);
    assert.equal(boardCondition(id), homeCondition(id), id);
    if (boardCondition(id) !== STANDARD_CODE) differs++;
  }
  assert.ok(differs > 10, 'some days have weather');
});

test('names: ordinary names pass, abuse is blocked, leetspeak too', () => {
  for (const ok of ['Rider 4821', 'Mossy Pete', 'Scunthorpe', 'Cassie', 'Hancock', 'Dickens', 'Grapefruit', 'Ashton', 'Analise', 'Peacock', 'Shiitake', 'Class Act', 'Sussex Shredder', 'Torpedo', 'Kim 92', 'Zoë', 'Niamh', 'Seashore', 'Cocoa']) assert.ok(nameAllowed(ok), ok);
  for (const bad of ['fuck', 'FuCk you', 'f u c k', 'fvck', 'phuck it', 'sh1t', 'b1tch', 'c u n t', 'a$$hole', 'n1gga', 'f@ggot', 'k1ke', 'nazi', 'H1TLER', 'kys', 'rapist', 'dick', 'c0ck', 'p0rn', 'wh0re', 's l u t', 'fuuuuck']) assert.ok(!nameAllowed(bad), bad);
  assert.ok(!nameAllowed(''));
  assert.ok(!nameAllowed('   '));
  assert.ok(!nameAllowed(42));
});

test('a run steps the same in two physics: the shared run logic is deterministic', () => {
  const w = worlds.get('honey_run');
  const mk = (): SoloRun => {
    const p = new BikePhysics(spec, cbs);
    p.setDifficulty('easy');
    spawnRider(p, w);
    return new SoloRun(w, p);
  };
  const a = mk();
  const b = mk();
  const pilot = new Autopilot();
  for (let i = 0; i < 3000; i++) {
    const o = pilot.step(w, a.physics.state, spec, 'easy', FIXED_DT, { pedalTo: 11 });
    const inp = { ...blankInput(), steer: o.steer, lean: o.lean, throttle: o.throttle, brake: o.brake };
    const fa = a.step({ ...inp });
    const fb = b.step({ ...inp });
    assert.equal(fa, fb);
  }
  assert.deepEqual(a.physics.saveState(), b.physics.saveState());
  assert.ok(a.started && a.goStep === b.goStep);
  assert.equal(a.lastSafeS, b.lastSafeS);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTDOWN_SECONDS } from '../../src/net/NetSession';
import { parseRoom } from '../../src/net/protocol';
import { NET_PROTOCOL } from '../../src/net/types';
import { ident, setupRoom, World } from './harness';

const WET_WIND = '122200'; // wet, strong crosswind from the left

test('conditions: the host picks one, everyone sees it, the countdown carries it, a late joiner gets it', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob'], 'red_mesa');
  for (const c of [a, b]) assert.equal(c.state.cond, '100000', 'standard by default');

  a.session.setCondition!(WET_WIND);
  await w.run(400);
  for (const c of [a, b]) assert.equal(c.state.cond, WET_WIND);

  // Only the host can change it, and only to a valid code.
  b.session.setCondition!('120000');
  a.session.setCondition!('1x9');
  a.session.setCondition!('130000');
  await w.run(400);
  for (const c of [a, b]) assert.equal(c.state.cond, WET_WIND);

  const late = w.add('Cal');
  late.session.joinRoom(a.state.roomCode!, ident('Cal'));
  await w.until(() => late.state.status === 'in_room', 5000, 'late joiner in');
  await w.run(600);
  assert.equal(late.state.cond, WET_WIND);

  b.session.setReady(true);
  late.session.setReady(true);
  await w.run(300);
  a.session.startRace();
  await w.until(() => [a, b, late].every((c) => c.events.some((e) => e.type === 'countdown')), 3000, 'countdown');
  for (const c of [a, b, late]) {
    const cd = c.events.find((e) => e.type === 'countdown');
    assert.ok(cd && cd.type === 'countdown');
    assert.equal(cd.cond, WET_WIND, `${c.name} races the host's condition`);
  }
  // No change while racing.
  a.session.setCondition!('100000');
  await w.run(300);
  assert.equal(b.state.cond, WET_WIND);
  await w.run((COUNTDOWN_SECONDS + 1) * 1000);
});

test('conditions: room snapshots validate the condition code', () => {
  const base = { t: 'room', v: NET_PROTOCOL, e: 1, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [{ i: 'p1', n: 'Ann', b: 'camber_ht', u: [1, 1, 1, 1], l: ['#111111', '#222222', '#333333', '#444444', 'solid'], rd: 0, s: -1, g: 0, f: null, c: 0, rt: 0, lf: 0, pg: 0 }] };
  assert.equal(parseRoom({ ...base })?.cd, '100000', 'missing means standard');
  assert.equal(parseRoom({ ...base, cd: WET_WIND })?.cd, WET_WIND);
  for (const bad of ['', '1', '13000', '130000', '200000', '100100', 'x', 12, null, { a: 1 }, '1222000']) {
    assert.equal(parseRoom({ ...base, cd: bad }), null, `rejects ${JSON.stringify(bad)}`);
  }
  assert.ok(NET_PROTOCOL >= 3, 'conditions bumped the wire protocol');
});

test('rider levels: the host picks one, everyone sees it, the countdown carries it, a late joiner gets it', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob'], 'honey_run');
  for (const c of [a, b]) assert.equal(c.state.level, 'easy', 'Easy by default');

  a.session.setDifficulty!('expert');
  await w.run(400);
  for (const c of [a, b]) assert.equal(c.state.level, 'expert');

  // Only the host can change it, and only to a known level.
  b.session.setDifficulty!('normal');
  a.session.setDifficulty!('insane' as never);
  a.session.setDifficulty!(2 as never);
  await w.run(400);
  for (const c of [a, b]) assert.equal(c.state.level, 'expert');

  const late = w.add('Cal');
  late.session.joinRoom(a.state.roomCode!, ident('Cal'));
  await w.until(() => late.state.status === 'in_room', 5000, 'late joiner in');
  await w.run(600);
  assert.equal(late.state.level, 'expert');

  b.session.setReady(true);
  late.session.setReady(true);
  await w.run(300);
  a.session.startRace();
  await w.until(() => [a, b, late].every((c) => c.events.some((e) => e.type === 'countdown')), 3000, 'countdown');
  for (const c of [a, b, late]) {
    const cd = c.events.find((e) => e.type === 'countdown');
    assert.ok(cd && cd.type === 'countdown');
    assert.equal(cd.level, 'expert', `${c.name} races the host's level`);
  }
  // No change while racing.
  a.session.setDifficulty!('easy');
  await w.run(300);
  assert.equal(b.state.level, 'expert');
  await w.run((COUNTDOWN_SECONDS + 1) * 1000);
});

test('rider levels: a room snapshot reads a missing or unreadable level as Easy and is never refused for it', () => {
  const base = { t: 'room', v: NET_PROTOCOL, e: 1, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [{ i: 'p1', n: 'Ann', b: 'camber_ht', u: [1, 1, 1, 1], l: ['#111111', '#222222', '#333333', '#444444', 'solid'], rd: 0, s: -1, g: 0, f: null, c: 0, rt: 0, lf: 0, pg: 0 }] };
  assert.equal(parseRoom({ ...base })?.dl, 'easy', 'missing means Easy');
  assert.equal(parseRoom({ ...base, dl: 'normal' })?.dl, 'normal');
  assert.equal(parseRoom({ ...base, dl: 'expert' })?.dl, 'expert');
  for (const bad of ['', 'EXPERT', 'hard', 3, null, { a: 1 }, ['expert'], '__proto__']) {
    assert.equal(parseRoom({ ...base, dl: bad })?.dl, 'easy', `reads ${JSON.stringify(bad)} as Easy`);
  }
  // Levels alone rode as an optional field (no bump); only rebuilt trails bump it: the realism overhaul
  // made it 4, the singletrack rebuild of four trails 5.
  assert.equal(NET_PROTOCOL, 5, 'levels ride as an optional field: only trail rebuilds bumped the protocol');
});

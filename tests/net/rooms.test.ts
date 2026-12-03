import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NET_PROTOCOL } from '../../src/net/types';
import { JOIN_WAIT_MS } from '../../src/net/NetSession';
import { ident, setupRoom, World } from './harness';

function oneHost(clients: { state: { players: { host: boolean; id: string }[] }; host(): string | undefined }[]): string {
  const hosts = new Set(clients.map((c) => c.host()));
  assert.equal(hosts.size, 1, `everyone agrees on one host, got ${[...hosts].join(',')}`);
  for (const c of clients) assert.equal(c.state.players.filter((p) => p.host).length, 1);
  return [...hosts][0]!;
}

test('create + join: creator is host at once, joiner admitted, same roster everywhere', async () => {
  const w = new World({ latency: 30 });
  const a = w.add('Ann');
  const b = w.add('Bob');
  const code = a.session.createRoom(ident('Ann'), 'red_mesa');
  assert.match(code, /^[A-Z2-9]{5}$/);
  assert.equal(a.state.status, 'connecting');
  assert.equal(a.state.isHost, true);
  assert.equal(a.state.players.length, 1, 'local player listed straight away');
  assert.equal(a.state.players[0].self, true);
  await w.until(() => a.state.status === 'in_room', 1000);
  assert.deepEqual(a.eventTypes(), ['joined_room']);

  b.session.joinRoom(code.toLowerCase(), ident('Bob'));
  assert.equal(b.state.status, 'connecting');
  await w.until(() => b.state.status === 'in_room', 2000, 'bob admitted');
  await w.run(500);
  for (const c of [a, b]) {
    assert.deepEqual(
      c.state.players.map((p) => p.identity.name),
      ['Ann', 'Bob'],
    );
    assert.equal(c.state.zoneId, 'red_mesa');
    assert.equal(c.state.roomCode, code);
    assert.equal(c.state.phase, 'lobby');
  }
  assert.equal(oneHost([a, b]), a.id);
  assert.equal(b.state.isHost, false);
  assert.deepEqual(b.eventTypes(), ['joined_room']);
  assert.deepEqual(a.eventTypes(), ['joined_room', 'player_joined']);

  b.session.setReady(true);
  a.session.setZone('mossback');
  await w.run(300);
  assert.equal(a.player(b.id)!.ready, true);
  assert.equal(b.state.zoneId, 'mossback');

  b.session.setIdentity({ ...ident('Bobby'), bikeId: 'ridge_dh200' });
  await w.run(300);
  assert.equal(a.player(b.id)!.identity.name, 'Bobby');
  assert.equal(a.player(b.id)!.identity.bikeId, 'ridge_dh200');

  b.session.leave();
  assert.equal(b.state.status, 'idle');
  assert.equal(b.events.at(-1)!.type, 'left_room');
  await w.run(300);
  assert.deepEqual(
    a.state.players.map((p) => p.identity.name),
    ['Ann'],
  );
  assert.equal(a.events.at(-1)!.type, 'player_left');
});

test('joining an empty code: the joiner hosts it after the wait, and others can join', async () => {
  const w = new World({ latency: 40 });
  const b = w.add('Bea');
  b.session.joinRoom('QWERT', ident('Bea'));
  await w.run(JOIN_WAIT_MS - 500);
  assert.equal(b.state.status, 'connecting');
  const waited = await w.until(() => b.state.status === 'in_room', 2000, 'self-host');
  assert.ok(waited < 1000);
  assert.equal(b.state.isHost, true);
  assert.equal(b.state.players.length, 1);
  const c = w.add('Cal');
  c.session.joinRoom('QWERT', ident('Cal'));
  await w.until(() => c.state.status === 'in_room', 2000, 'cal admitted');
  await w.run(300);
  assert.equal(oneHost([b, c]), b.id);
  assert.equal(b.state.players.length, 2);
});

test('simultaneous creation of the same code resolves to one host (lower id), nobody lost', async () => {
  const w = new World({ latency: 60, jitter: 20 });
  const same = () => 0.5; // both creators roll the same code
  const a = w.add('Ann', { random: same });
  const b = w.add('Bob', { random: same });
  const codeA = a.session.createRoom(ident('Ann'), 'honey_run');
  const codeB = b.session.createRoom(ident('Bob'), 'red_mesa');
  assert.equal(codeA, codeB);
  await w.run(3000);
  const host = oneHost([a, b]);
  assert.equal(host, a.id, 'lower peer id wins a tie');
  for (const c of [a, b]) {
    assert.equal(c.state.status, 'in_room');
    assert.equal(c.state.players.length, 2);
    assert.equal(c.state.zoneId, 'honey_run');
  }
  assert.equal(b.state.isHost, false);
  assert.equal(b.count('host_changed'), 1);
});

test('two joiners on an empty code at the same moment end up in one room', async () => {
  const w = new World({ latency: 50, jitter: 30 });
  const a = w.add('Ann');
  const b = w.add('Bob');
  a.session.joinRoom('ZZZZZ', ident('Ann'));
  b.session.joinRoom('ZZZZZ', ident('Bob'));
  await w.run(JOIN_WAIT_MS + 3000);
  oneHost([a, b]);
  for (const c of [a, b]) {
    assert.equal(c.state.status, 'in_room');
    assert.equal(c.state.players.length, 2);
  }
});

test('a lone self-host yields to a real room that turns up later', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  // Carl's transport hears nobody (partitioned), so he hosts the code alone...
  const c = w.add('Carl', { behaviour: { id: 'p00' } }); // lowest id: would win a pure id tie-break
  w.hub.partition(['p00'], [a.id, b.id]);
  c.session.joinRoom(a.state.roomCode!, ident('Carl'));
  await w.run(JOIN_WAIT_MS + 1000);
  assert.equal(c.state.isHost, true);
  // ...then the network heals: two players beat one, so Carl joins Ann's room.
  w.hub.heal();
  await w.run(3000);
  assert.equal(oneHost([a, b, c]), a.id);
  assert.equal(a.state.players.length, 3);
});

test('host leaves in the lobby: next in join order takes over, room state kept', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal'], 'red_mesa');
  c.session.setReady(true);
  await w.run(200);
  a.session.leave();
  await w.until(() => b.state.isHost && c.host() === b.id, 2000, 'bob hosts');
  await w.run(300);
  oneHost([b, c]);
  for (const x of [b, c]) {
    assert.deepEqual(
      x.state.players.map((p) => p.identity.name),
      ['Bob', 'Cal'],
    );
    assert.equal(x.state.zoneId, 'red_mesa');
    assert.equal(x.count('host_changed'), 1);
  }
  assert.equal(b.player(c.id)!.ready, true, 'ready flags survive a host change');
});

test('ninth rider is refused with a readable error', async () => {
  const w = new World({ latency: 20 });
  const eight = await setupRoom(w, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  const ninth = w.add('Ivy');
  ninth.session.joinRoom(eight[0].state.roomCode!, ident('Ivy'));
  await w.until(() => ninth.state.status === 'error', 5000, 'refusal');
  assert.match(ninth.state.error!, /full/i);
  assert.match(ninth.state.error!, /8 riders/);
  assert.equal(ninth.count('joined_room'), 0);
  await w.run(500);
  for (const c of eight) assert.equal(c.state.players.length, 8);
});

test('protocol mismatch: joiner of a foreign room and foreign joiner both get a clear answer', async () => {
  const w = new World({ latency: 20 });
  // A peer on another protocol version hosts ZZZZZ.
  const foreign = w.hub.raw('p99', 'ZZZZZ');
  const snapForeign = { t: 'room', v: NET_PROTOCOL + 1, e: 1, whatever: true };
  w.sim.schedule(100, () => foreign.send(snapForeign));
  w.sim.schedule(1100, () => foreign.send(snapForeign));
  w.sim.schedule(2100, () => foreign.send(snapForeign));
  const a = w.add('Ann');
  a.session.joinRoom('ZZZZZ', ident('Ann'));
  await w.until(() => a.state.status === 'error', 6000, 'version error');
  assert.match(a.state.error!, /different version/);

  // And a foreign joiner asking our host to join is told why.
  const [h] = await setupRoom(w, ['Hal']);
  const replies: unknown[] = [];
  const f2 = w.hub.raw('p98', h.state.roomCode!, (_from, d) => replies.push(d));
  await w.run(200);
  f2.send({ t: 'me', v: 7, n: 'x' });
  await w.run(200);
  assert.ok(replies.some((r) => (r as { t: string; why: string }).t === 'deny' && (r as { why: string }).why === 'version'));
  assert.equal(h.state.players.length, 1);
});

test('connection failures: factory rejects / closes before open -> error; later loss -> idle + left_room', async () => {
  const w = new World();
  const a = w.add('Ann', { behaviour: { rejectFactory: 'WebRTC not supported' } });
  a.session.createRoom(ident('Ann'), 'honey_run');
  await w.run(100);
  assert.equal(a.state.status, 'error');
  assert.match(a.state.error!, /WebRTC not supported/);
  assert.match(a.state.error!, /try again/);

  const b = w.add('Bob', { behaviour: { failConnect: 'signalling server unreachable' } });
  b.session.joinRoom('ABCDE', ident('Bob'));
  await w.run(200);
  assert.equal(b.state.status, 'error');
  assert.match(b.state.error!, /signalling server unreachable/);
  assert.equal(b.count('left_room'), 0);

  // An error clears on the next attempt.
  const c = w.add('Cal');
  c.session.joinRoom('bad', ident('Cal'));
  assert.equal(c.state.status, 'error');
  c.session.createRoom(ident('Cal'), 'honey_run');
  assert.equal(c.state.error, null);
  await w.until(() => c.state.status === 'in_room', 1000);
  w.hub.lose(c.id, 'ICE failed');
  await w.run(100);
  assert.equal(c.state.status, 'idle');
  const left = c.events.at(-1)!;
  assert.equal(left.type, 'left_room');
  assert.match((left as { reason: string }).reason, /ICE failed/);
  assert.equal(c.state.players.length, 0);
});

test('leave() is a no-op when idle and safe to call twice', async () => {
  const w = new World();
  const a = w.add('Ann');
  a.session.leave();
  assert.equal(a.state.status, 'idle');
  a.session.createRoom(ident('Ann'), 'honey_run');
  await w.run(200);
  a.session.leave();
  a.session.leave();
  await w.run(200);
  assert.equal(a.count('left_room'), 1);
  assert.ok(Number.isNaN(a.session.raceClock()));
});

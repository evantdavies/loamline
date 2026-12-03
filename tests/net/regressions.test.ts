// Regression tests for the multiplayer review fixes (creator vs a joiner's provisional room, the
// p2p join wait, identity-change flooding, implausible finish times).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NET_PROTOCOL } from '../../src/net/types';
import { COUNTDOWN_SECONDS, JOIN_WAIT_MS, JOIN_WAIT_P2P_MS } from '../../src/net/NetSession';
import { Client, ident, setupRoom, World } from './harness';

/** Create a room on `a`, start `b` joining, and cut the a<->b link until `linkUpAfter` ms (a slow WebRTC setup). */
async function joinOverSlowLink(w: World, a: Client, b: Client, linkUpAfter: number): Promise<string> {
  const code = a.session.createRoom(ident('Ann'), 'red_mesa');
  await w.until(() => a.state.status === 'in_room', 2000, 'creator in room');
  b.session.joinRoom(code, ident('Bob'));
  await w.until(() => !!b.state.selfId && !!w.hub.find(b.id), 2000, 'joiner transport');
  w.hub.partition([a.id], [b.id]);
  await w.run(linkUpAfter);
  w.hub.heal();
  return code;
}

test('slow link: a joiner that opened the code itself yields to the creator (host and trail kept)', async () => {
  const w = new World({ latency: 30, jitter: 5 });
  // The joiner's id sorts first, so the old tie-break (lower id) would have handed it the room.
  const a = w.add('Ann', { behaviour: { id: 'zzzzzzzz' } });
  const b = w.add('Bob', { behaviour: { id: 'aaaaaaaa' } });
  await joinOverSlowLink(w, a, b, JOIN_WAIT_MS + 1500);
  await w.run(6000);
  for (const c of [a, b]) {
    assert.equal(c.state.status, 'in_room');
    assert.equal(c.state.zoneId, 'red_mesa', 'creator’s trail kept');
    assert.equal(c.state.players.filter((p) => !p.left).length, 2);
    assert.equal(c.host(), a.id, 'creator stays host');
  }
  assert.equal(a.state.isHost, true);
  assert.equal(b.state.isHost, false);
});

test('p2p: a joiner waits for a slow link instead of opening the room itself', async () => {
  const w = new World({ latency: 30, jitter: 5 });
  const a = w.add('Ann', { behaviour: { kind: 'p2p' } });
  const b = w.add('Bob', { behaviour: { kind: 'p2p' } });
  await joinOverSlowLink(w, a, b, 6000);
  assert.equal(b.state.status, 'connecting', 'still waiting for the host after 6 s');
  assert.equal(b.count('joined_room'), 0);
  await w.until(() => b.state.status === 'in_room', 4000, 'joined once the link is up');
  await w.run(1000);
  assert.equal(b.host(), a.id);
  assert.deepEqual(b.eventTypes().filter((e) => e === 'host_changed'), [], 'never hosted a room of its own');
});

test('p2p: a joiner on a code nobody hosts still opens the room, after the longer wait', async () => {
  const w = new World({ latency: 30 });
  const b = w.add('Bob', { behaviour: { kind: 'p2p' } });
  b.session.joinRoom('K7QPM', ident('Bob'));
  await w.run(JOIN_WAIT_P2P_MS - 1000);
  assert.equal(b.state.status, 'connecting');
  await w.until(() => b.state.status === 'in_room' && b.state.isHost, 4000, 'self-hosted');
});

test('identity flood from a member: snapshots are coalesced and changes are rate-limited', async () => {
  const w = new World({ latency: 20, jitter: 5 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  const rogue = w.hub.raw('p66', a.state.roomCode!);
  await w.run(100);
  const me = (i: number) => ({
    t: 'me',
    v: NET_PROTOCOL,
    rd: 0,
    ri: 0,
    n: 'R',
    b: 'camber_ht',
    u: [1, 1, 1, 1],
    l: [i % 2 ? '#111111' : '#222222', '#445566', '#778899', '#aabbcc', 'solid'],
  });
  let i = 0;
  const tick = () => {
    if (rogue.dead || i > 400) return;
    rogue.send(me(i++));
    if (i % 50 === 0) rogue.send({ t: 'pi', s: 0, p: 5, h: '' });
    w.sim.schedule(1000 / 58, tick);
  };
  tick();
  await w.run(1000);
  const snapsBefore = w.hub.traffic.get('room')?.count ?? 0;
  const seen = new Set<string>();
  b.session.subscribe((s) => {
    const r = s.players.find((p) => p.id === 'p66');
    if (r) seen.add(r.identity.livery.primaryColor + '@' + w.sim.t);
  });
  await w.run(5000);
  const snaps = (w.hub.traffic.get('room')?.count ?? 0) - snapsBefore;
  assert.ok(snaps <= 60, `snapshots in 5 s: ${snaps} (was ~290 before the fix)`);
  assert.ok(seen.size <= 6, `identity changes seen by others in 5 s: ${seen.size} (was ~290)`);

  // A real rider changing their mind a few times still ends up showing the last choice.
  for (const name of ['B1', 'B2', 'B3', 'B4', 'B5']) {
    b.session.setIdentity(ident(name));
    await w.run(50);
  }
  await w.until(() => a.player(b.id)?.identity.name === 'B5', 8000, 'last identity lands');
});

test('a finish sent during the countdown is ignored (it would start the close timer)', async () => {
  const w = new World({ latency: 20, jitter: 5 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  a.session.startRace();
  await w.until(() => b.state.phase === 'countdown', 2000, 'countdown');
  await w.run(500);
  // Bob's transport sends a forged finish while the countdown still has ~5 s to run.
  w.hub.find(b.id)!.send({ t: 'fin', r: a.state.raceId, f: 0.5, c: 1 });
  await w.run(500);
  assert.equal(a.player(b.id)!.finished, false);
  assert.equal(a.state.raceEndsIn, null, 'race close not triggered');
  await w.until(() => b.state.phase === 'racing', (COUNTDOWN_SECONDS + 2) * 1000, 'racing');
  // A finish after GO still counts.
  b.session.reportFinish(Math.max(0, b.session.raceClock()), 10);
  await w.until(() => a.player(b.id)!.finished, 2000, 'real finish');
});

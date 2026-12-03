import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NET_PROTOCOL } from '../../src/net/types';
import { ADMIT_TIMEOUT_MS, COUNTDOWN_SECONDS } from '../../src/net/NetSession';
import { sanitizeName } from '../../src/net/protocol';
import { ident, MemoryTransport, setupRoom, World } from './harness';

const LIVERY = ['#112233', '#445566', '#778899', '#aabbcc', 'solid'];
function wireIdentity(name: string) {
  return { n: name, b: 'camber_ht', u: [1, 1, 1, 1], l: LIVERY };
}
function wirePlayer(id: string, extra: Record<string, unknown> = {}) {
  return { i: id, ...wireIdentity('X'), rd: 0, s: -1, g: 0, f: null, c: 0, rt: 0, lf: 0, pg: 0, ...extra };
}

/** Capture console.error so a handler that threw (and was caught) still fails the test. */
function trapErrors(): { errors: unknown[]; restore: () => void } {
  const errors: unknown[] = [];
  const orig = console.error;
  console.error = (...args: unknown[]) => errors.push(args);
  return { errors, restore: () => (console.error = orig) };
}

/** A hostile peer that has joined the room properly and keeps its heartbeat going. */
async function rogueMember(w: World, code: string, name: string): Promise<MemoryTransport> {
  const rogue = w.hub.raw('p66', code);
  await w.run(100);
  rogue.send({ t: 'me', v: NET_PROTOCOL, rd: 1, ri: 0, ...wireIdentity(name) });
  const beat = () => {
    if (rogue.dead) return;
    rogue.send({ t: 'pi', s: 0, p: 5, h: '' });
    w.sim.schedule(800, beat);
  };
  beat();
  await w.run(300);
  return rogue;
}

test('garbage from a peer is dropped without errors and changes nothing', async () => {
  const trap = trapErrors();
  try {
    const w = new World({ latency: 30 });
    const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
    const rogue = await rogueMember(w, a.state.roomCode!, 'Rog');
    const before = JSON.stringify([a.state.players.map((p) => p.id), b.state.players.map((p) => p.id), a.state.phase]);
    let deep: unknown = 1;
    for (let i = 0; i < 2000; i++) deep = { t: 'room', a: deep };
    const garbage: unknown[] = [
      null, 42, 'hello', true, [], [1, 2, 3], {}, { t: 5 }, { t: 'nope' }, { t: '__proto__' }, deep,
      JSON.parse('{"__proto__": {"t": "room", "polluted": true}}'),
      { t: 'room' }, { t: 'room', v: NET_PROTOCOL, e: 'x' }, { t: 'room', v: NET_PROTOCOL, e: 1, z: 'nowhere', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [] },
      { t: 'room', v: NET_PROTOCOL, e: 1, z: 'honey_run', ph: 'r', ri: 0, rk: null, go: null, ce: null, ps: [wirePlayer('p66')] },
      { t: 'room', v: NET_PROTOCOL, e: 1, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: Array(40).fill(wirePlayer('p66')) },
      { t: 'me', v: NET_PROTOCOL, rd: 1, ri: 0, n: 123, b: 'camber_ht', u: [1, 1, 1, 1], l: LIVERY },
      { t: 'me', v: NET_PROTOCOL, rd: 1, ri: 0, n: 'x', b: 'tank', u: [1, 1, 1, 1], l: LIVERY },
      { t: 'me', v: NET_PROTOCOL, rd: 1, ri: 0, n: 'x', b: 'camber_ht', u: [1, 1, 1], l: LIVERY }, { t: 'me', v: NET_PROTOCOL, rd: 1, ri: -4, ...wireIdentity('x') },
      { t: 'me', v: NET_PROTOCOL, rd: 1, n: 'x', b: 'camber_ht', u: [1, 1, 1, 1], l: ['red', 'url(javascript:1)', '#000', '#000', 'solid'] },
      { t: 'me', v: NET_PROTOCOL, rd: 1, n: 'x', b: 'camber_ht', u: [1, 1, 1, 1], l: [...LIVERY.slice(0, 4), 'rainbow'] },
      { t: 'p', r: 0, q: 'abc', g: 1 }, { t: 'p', r: 0, q: [1, null, 3], g: 1 }, { t: 'p', r: 0, q: Array(5000).fill(1), g: 1 },
      { t: 'p', r: 0, q: [], g: 1 }, { t: 'p', r: 0, q: [1], g: 'far' }, { t: 'p', r: -1, q: [1], g: 1 },
      { t: 'fin', r: 0, f: -1, c: 0 }, { t: 'fin', r: 0, f: '1', c: 0 }, { t: 'fin', r: 0, f: 1e12, c: 0 },
      { t: 'pi', s: 'x' }, { t: 'pi' }, { t: 'pi', s: 1, p: 1, h: 42 }, { t: 'po', s: 0, h: 1e300 }, { t: 'deny', v: NET_PROTOCOL, why: 'full' }, { t: 'deny', v: NET_PROTOCOL, why: 'hax' },
      { t: 'ret', r: 'all' },
    ];
    for (const g of garbage) rogue.send(g);
    for (const g of garbage) rogue.send(g, a.id);
    await w.run(1000);
    assert.equal(trap.errors.length, 0, `handler errors: ${JSON.stringify(trap.errors).slice(0, 300)}`);
    for (const x of [a, b]) {
      assert.equal(x.state.status, 'in_room');
      assert.ok(x.session.droppedMessages >= 25, `dropped ${x.session.droppedMessages}`);
    }
    assert.equal(JSON.stringify([a.state.players.map((p) => p.id), b.state.players.map((p) => p.id), a.state.phase]), before);
    assert.equal(b.host(), a.id);
    assert.equal(({} as Record<string, unknown>).polluted, undefined);
  } finally {
    trap.restore();
  }
});

test('names are capped and stripped; ids must be real trails and bikes', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  const nasty = '<img src=x onerror=alert(1)>' + String.fromCharCode(7, 0x202e, 0x200b) + 'Evil' + String.fromCharCode(10) + 'Name';
  await rogueMember(w, a.state.roomCode!, nasty);
  const r = b.player('p66')!;
  assert.ok(r, 'rogue admitted with a cleaned name');
  assert.ok(Array.from(r.identity.name).length <= 16);
  assert.doesNotMatch(r.identity.name, /[<>\u0000-\u001f]/);
  assert.equal(r.identity.name, sanitizeName(nasty));
  assert.equal(sanitizeName('   '), 'Rider');
  assert.equal(sanitizeName(undefined), 'Rider');
  assert.equal(sanitizeName('a'.repeat(100)).length, 16);
  // Our own identity is sanitised too.
  a.session.setIdentity({ ...ident('<Ann>' + 'x'.repeat(30)), bikeId: 'not_a_bike' });
  await w.run(300);
  assert.equal(b.player(a.id)!.identity.name, 'Annxxxxxxxxxxxxx');
  assert.equal(b.player(a.id)!.identity.bikeId, 'camber_ht');
  // Host ignores an unknown trail.
  a.session.setZone('atlantis' as never);
  await w.run(200);
  assert.equal(b.state.zoneId, 'honey_run');
});

test('forged host messages from a room member are ignored', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  const rogue = await rogueMember(w, a.state.roomCode!, 'Rog');
  assert.equal(b.state.players.length, 3);
  // A "better" snapshot claiming a finished race on another trail, with Bob kicked out.
  const forged = {
    t: 'room', v: NET_PROTOCOL, e: 999, z: 'tinderbox', ph: 'x', ri: 77, rk: 'EVIL', go: 0, ce: 0,
    ps: [wirePlayer('p66', { s: 0, f: 0.001 })],
  };
  for (let i = 0; i < 20; i++) w.sim.schedule(i * 300, () => rogue.send(forged));
  rogue.send({ t: 'po', s: 0, h: 1e9 }, b.id); // forged clock reply
  rogue.send({ t: 'deny', v: NET_PROTOCOL, why: 'full' }, b.id); // forged refusal
  await w.run(7000);
  for (const x of [a, b]) {
    assert.equal(x.host(), a.id);
    assert.equal(x.state.phase, 'lobby');
    assert.equal(x.state.zoneId, 'honey_run');
    assert.equal(x.state.status, 'in_room');
    assert.equal(x.state.players.length, 3);
  }
  // Pose/finish validation during a race.
  a.session.startRace();
  await w.until(() => b.state.phase === 'racing', (COUNTDOWN_SECONDS + 2) * 1000);
  const n0 = b.poses.length;
  const rid = b.state.raceId;
  rogue.send({ t: 'p', r: rid, q: [1, 2, 'x'], g: 1 });
  rogue.send({ t: 'p', r: rid, q: Array(65).fill(0), g: 1 });
  rogue.send({ t: 'p', r: rid + 1, q: [1], g: 1 });
  rogue.send({ t: 'p', r: rid, q: [4, 5, 6], g: 1e300 });
  rogue.send({ t: 'fin', r: rid, f: -3, c: 0 });
  await w.run(300);
  assert.deepEqual(
    b.poses.slice(n0).map((p) => p.pose),
    [[4, 5, 6]],
  );
  assert.ok(b.player('p66')!.progress <= 100_000);
  assert.equal(b.player('p66')!.finished, false);
});

test('an outsider with a bogus winning claim cannot lock the room: it is blacklisted and the room restored', async () => {
  const w = new World({ latency: 30 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal'], 'red_mesa');
  b.session.setReady(true);
  await w.run(300);
  const rogue = w.hub.raw('p00', a.state.roomCode!);
  const claim = {
    t: 'room', v: NET_PROTOCOL, e: 5000, z: 'tinderbox', ph: 'l', ri: 0, rk: null, go: null, ce: null,
    ps: [wirePlayer('p00')],
  };
  const spam = () => {
    if (rogue.dead) return;
    rogue.send(claim);
    rogue.send({ t: 'pi', s: 0, p: 0, h: 'p00' });
    w.sim.schedule(500, spam);
  };
  w.sim.schedule(200, spam);
  await w.run(ADMIT_TIMEOUT_MS + 4000);
  for (const x of [a, b, c]) {
    assert.equal(x.state.status, 'in_room');
    assert.equal(x.host(), a.id, `${x.name} back with Ann as host`);
    assert.equal(x.state.zoneId, 'red_mesa');
    assert.deepEqual(
      x.state.players.map((p) => p.identity.name),
      ['Ann', 'Bob', 'Cal'],
    );
  }
  assert.equal(a.player(b.id)!.ready, true);
  // And the room works normally afterwards.
  a.session.startRace();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'countdown'), 2000);
  rogue.leave();
});

test('a message flood is rate-limited per peer', async () => {
  const w = new World({ latency: 30 });
  const [a] = await setupRoom(w, ['Ann']);
  const rogue = w.hub.raw('p66', a.state.roomCode!);
  await w.run(100);
  for (let i = 0; i < 5000; i++) rogue.send({ t: 'me', v: NET_PROTOCOL, rd: 1, ri: 0, ...wireIdentity('spam' + (i % 2)) });
  await w.run(200);
  assert.ok(a.session.droppedMessages >= 4800, `dropped ${a.session.droppedMessages}`);
  const roomMsgs = w.hub.traffic.get('room')!.count;
  assert.ok(roomMsgs < 400, `host did not amplify the flood (${roomMsgs} snapshots)`);
});

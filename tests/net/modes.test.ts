import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BELL_MIN_MS,
  COUNTDOWN_SECONDS,
  EMOTE_BURST,
  GO_LEAD_SECONDS,
  HOST_TIMEOUT_MS,
  INTERMISSION_SECONDS,
  LEFT_NOTICE_GRACE_MS,
  LOAD_WAIT_MAX_SECONDS,
  RACE_CLOSE_AFTER_FIRST_SECONDS,
  REACT_BURST,
} from '../../src/net/NetSession';
import { eliminate } from '../../src/net/series';
import { NET_PROTOCOL } from '../../src/net/types';
import { Client, ident, setupRoom, World } from './harness';

const LIVERY = ['#112233', '#445566', '#778899', '#aabbcc', 'solid'];
const wireIdentity = (name: string) => ({ n: name, b: 'camber_ht', u: [1, 1, 1, 1], l: LIVERY });

async function callRace(w: World, host: Client, racers: Client[]): Promise<void> {
  host.session.startRace();
  await w.until(() => racers.every((c) => c.state.phase === 'countdown' || c.state.phase === 'racing'), 3000, 'countdown');
}
async function toGo(w: World, racers: Client[], maxMs = (COUNTDOWN_SECONDS + 2) * 1000): Promise<void> {
  await w.until(() => racers.every((c) => c.state.phase === 'racing'), maxMs, 'GO');
}
function order(c: Client): string[] {
  return c.state.players
    .filter((p) => p.inRace)
    .sort((x, y) => x.place - y.place)
    .map((p) => p.identity.name);
}
/** Riders in a race send poses (with a live score of `rate` points per second) until they finish. */
function rideWithScores(w: World, rate: Record<string, number>): void {
  w.onFrame = (world) => {
    for (const c of world.clients) {
      if (c.paused) continue;
      const rc = c.session.raceClock();
      const me = c.me();
      if (!Number.isFinite(rc) || !me?.inRace || me.finished) continue;
      const t = Math.max(0, rc);
      c.session.sendPose([1, 2, 3], t * 10, Math.round(t * (rate[c.name] ?? 0)));
    }
  };
}

// =============================================================================================
// Trick Jam
// =============================================================================================

test('trick jam: live scores rank the standings; results by score, time breaks ties, DNF last', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c, d] = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee']);
  b.session.setMode('elim'); // not the host: ignored
  a.session.setMode('jam');
  await w.run(400);
  for (const x of [a, b, c, d]) assert.equal(x.state.mode, 'jam');
  rideWithScores(w, { Ann: 50, Bob: 300, Cal: 200, Dee: 800 });
  await callRace(w, a, [a, b, c, d]);
  await toGo(w, [a, b, c, d]);
  await w.run(4000);
  for (const x of [a, b, c, d]) {
    assert.deepEqual(order(x), ['Dee', 'Bob', 'Cal', 'Ann'], `live jam standings on ${x.name}`);
    assert.ok(x.player(d.id)!.score > 2000, 'live score is broadcast');
  }
  // Cal and Bob tie on score; Cal is faster. Ann finishes first with the lowest score. Dee never finishes.
  a.session.reportFinish(20, 500);
  b.session.reportFinish(45, 2000);
  c.session.reportFinish(40, 2000);
  await w.run(500);
  assert.equal(a.state.phase, 'racing', 'still open: Dee is riding');
  assert.ok(a.state.raceEndsIn! > RACE_CLOSE_AFTER_FIRST_SECONDS - 3, 'the usual close timer runs');
  await w.until(() => [a, b, c, d].every((x) => x.state.phase === 'results'), (RACE_CLOSE_AFTER_FIRST_SECONDS + 3) * 1000, 'closed by the timer');
  for (const x of [a, b, c, d]) {
    assert.deepEqual(order(x), ['Cal', 'Bob', 'Ann', 'Dee'], `final jam results on ${x.name}`);
    assert.equal(x.player(d.id)!.finished, false);
  }
});

test('trick jam: the round ends as soon as everyone has finished', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  a.session.setMode('jam');
  await callRace(w, a, [a, b]);
  await toGo(w, [a, b]);
  await w.run(1000);
  a.session.reportFinish(30, 100);
  b.session.reportFinish(31, 900);
  await w.until(() => a.state.phase === 'results' && b.state.phase === 'results', 1500, 'results');
  assert.deepEqual(order(a), ['Bob', 'Ann']);
  assert.equal(a.state.series, null);
});

// =============================================================================================
// Elimination
// =============================================================================================

test('elimination rules: slowest out, DNF out, ties, nobody finished, riders who left', () => {
  const e = (id: string, t: number | null, gone = false) => ({ id, finishTime: t, gone });
  assert.deepEqual(eliminate([e('a', 40), e('b', 50), e('c', 45)]), ['b']);
  assert.deepEqual(eliminate([e('a', 40), e('b', null), e('c', 45)]), ['b'], 'a DNF goes, not the slowest finisher');
  assert.deepEqual(eliminate([e('a', 40), e('b', null), e('c', null)]), ['b', 'c']);
  assert.deepEqual(eliminate([e('a', null), e('b', null)]), [], 'nobody finished: run it again');
  assert.deepEqual(eliminate([e('a', 40), e('b', 50.0001), e('c', 50.0004)]), ['b', 'c'], 'tied to the millisecond: both out');
  assert.deepEqual(eliminate([e('a', 40), e('b', 40)]), [], 'everyone tied: nobody out');
  assert.deepEqual(eliminate([e('a', 40), e('b', 42, true), e('c', 50)]), ['b', 'c'], 'a rider who left is out too');
  assert.deepEqual(eliminate([e('a', 40), e('b', null, true)]), ['b'], 'last one standing');
  assert.deepEqual(eliminate([e('a', null), e('b', null, true)]), ['b']);
  assert.deepEqual(eliminate([e('a', 30)]), [], 'a series of one');
});

test('elimination series: slowest out each round, out riders watch, next round called by itself, winner', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  a.session.setMode('elim');
  w.autoRide(10);
  await callRace(w, a, [a, b, c]);
  for (const x of [a, b, c]) assert.deepEqual(x.state.series && { r: x.state.series.round, done: x.state.series.done }, { r: 1, done: false });
  await toGo(w, [a, b, c]);
  await w.run(1000);
  a.session.reportFinish(40, 1);
  b.session.reportFinish(50, 1);
  c.session.reportFinish(45, 1);
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000, 'round 1 results');
  for (const x of [a, b, c]) {
    assert.deepEqual(x.state.series!.lastOut, [b.id]);
    assert.equal(x.player(b.id)!.outRound, 1);
    assert.ok(x.state.series!.nextIn! > INTERMISSION_SECONDS - 1.5, `intermission ${x.state.series!.nextIn}`);
  }
  // Round 2 is called by itself after the intermission, without Bob.
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'countdown' || x.state.phase === 'racing'), (INTERMISSION_SECONDS + 2) * 1000, 'round 2');
  for (const x of [a, b, c]) {
    assert.equal(x.state.series!.round, 2);
    assert.equal(x.player(b.id)!.inRace, false);
    assert.equal(x.player(a.id)!.inRace, true);
  }
  assert.equal(b.state.spectating, true, 'knocked-out rider watches');
  assert.equal(b.count('countdown'), 1, 'no countdown for a rider who is out');
  assert.equal(c.count('countdown'), 2);
  await toGo(w, [a, c]);
  await w.run(1000);
  b.session.reportFinish(1, 1); // not in this round: ignored
  c.session.retire();
  await w.run(300);
  a.session.reportFinish(39, 1);
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000, 'round 2 results');
  for (const x of [a, b, c]) {
    const s = x.state.series!;
    assert.equal(s.done, true);
    assert.equal(s.winnerId, a.id);
    assert.deepEqual(s.lastOut, [c.id]);
    assert.equal(s.nextIn, null);
  }
  await w.run((INTERMISSION_SECONDS + 1) * 1000);
  assert.equal(a.state.phase, 'results', 'no round after the series is won');
  // Race again: a fresh series with everyone.
  await callRace(w, a, [a, b, c]);
  for (const x of [a, b, c]) {
    assert.equal(x.state.series!.round, 1);
    assert.ok(x.state.players.every((p) => p.inRace && p.outRound === 0));
  }
  a.session.returnToLobby();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'lobby'), 2000, 'lobby');
  for (const x of [a, b, c]) assert.equal(x.state.series, null);
});

test('elimination: a room of two is one round; a dead heat is run again', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  a.session.setMode('elim');
  await callRace(w, a, [a, b]);
  await toGo(w, [a, b]);
  await w.run(500);
  a.session.reportFinish(40, 1);
  b.session.reportFinish(40, 1);
  await w.until(() => b.state.phase === 'results', 2000, 'results');
  assert.deepEqual(b.state.series!.lastOut, []);
  assert.equal(b.state.series!.done, false);
  await w.until(() => b.state.phase === 'countdown', (INTERMISSION_SECONDS + 2) * 1000, 'round 2');
  await toGo(w, [a, b]);
  await w.run(500);
  a.session.reportFinish(41, 1);
  b.session.reportFinish(40, 1);
  await w.until(() => a.state.phase === 'results' && b.state.phase === 'results', 2000, 'results 2');
  for (const x of [a, b]) {
    assert.equal(x.state.series!.done, true);
    assert.equal(x.state.series!.winnerId, b.id);
  }
});

test('elimination: host dies mid-round and a rider leaves in the intermission; the series carries on', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c, d, e] = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee', 'Eve']);
  a.session.setMode('elim');
  w.autoRide(10);
  await callRace(w, a, [a, b, c, d, e]);
  await toGo(w, [a, b, c, d, e]);
  await w.run(1000);
  for (const [x, t] of [[a, 30], [b, 31], [c, 32], [d, 33], [e, 40]] as const) x.session.reportFinish(t, 1);
  await w.until(() => [a, b, c, d, e].every((x) => x.state.phase === 'results'), 2000, 'round 1');
  assert.deepEqual(d.state.series!.lastOut, [e.id]);
  await w.until(() => [a, b, c, d].every((x) => x.state.phase === 'racing'), (INTERMISSION_SECONDS + COUNTDOWN_SECONDS + 3) * 1000, 'round 2 GO');
  await w.run(1000);
  // The host's tab dies mid-round.
  // Next in join order takes over (it may be Eve, who is out and only watching: she still runs it).
  const nextId = a.state.players.find((p) => !p.host)!.id;
  w.hub.kill(a.id);
  a.paused = true;
  await w.until(() => [b, c, d, e].every((x) => x.host() === nextId), HOST_TIMEOUT_MS + 3000, 'successor takes over');
  for (const x of [b, c, d, e]) assert.equal(x.state.series!.round, 2, 'series state survives the host change');
  b.session.reportFinish(30, 1);
  c.session.reportFinish(35, 1);
  d.session.reportFinish(33, 1);
  await w.until(() => [b, c, d, e].every((x) => x.state.phase === 'results'), 3000, 'round 2 results');
  for (const x of [b, c, d, e]) assert.deepEqual([...x.state.series!.lastOut].sort(), [a.id, c.id].sort(), 'the gone host and the slowest');
  // Dee leaves during the intermission (maybe the host again): Bob is the last rider, and wins without another round.
  d.session.leave();
  await w.until(() => [b, c, e].every((x) => x.state.series?.done === true), (INTERMISSION_SECONDS + 2) * 1000, 'series over');
  for (const x of [b, c, e]) assert.equal(x.state.series!.winnerId, b.id);
});

test('elimination: a rider joining mid-series watches it and is in the next series', async () => {
  const w = new World({ latency: 30 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  a.session.setMode('elim');
  await callRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  await w.run(500);
  for (const [x, t] of [[a, 30], [b, 31], [c, 40]] as const) x.session.reportFinish(t, 1);
  await w.until(() => a.state.phase === 'results', 2000);
  const d = w.add('Dee');
  d.session.joinRoom(a.state.roomCode!, ident('Dee'));
  await w.until(() => d.state.status === 'in_room', 3000);
  await w.until(() => d.state.phase === 'countdown', (INTERMISSION_SECONDS + 2) * 1000, 'round 2');
  assert.equal(d.me()!.inRace, false);
  assert.equal(d.me()!.outRound, -1);
  assert.equal(d.state.spectating, true);
  assert.deepEqual(order(a), ['Ann', 'Bob']);
});

// =============================================================================================
// Waiting for slow loaders before the 3-2-1
// =============================================================================================

test('load wait: the countdown holds until every racer has loaded, then a short 3-2-1', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  for (const x of [a, b, c]) x.session.expectLoadReports(true);
  await w.run(500);
  const t0 = w.sim.t;
  await callRace(w, a, [a, b, c]);
  for (const x of [a, b, c]) {
    assert.ok(Number.isNaN(x.session.raceClock()), 'no GO yet');
    assert.deepEqual(x.state.loading && [x.state.loading.loaded, x.state.loading.total], [0, 3]);
    assert.equal(x.state.phase, 'countdown');
  }
  a.session.reportLoaded();
  b.session.reportLoaded();
  b.session.reportFinish(1, 1); // during the hold: refused
  await w.run(2500);
  for (const x of [a, b, c]) {
    assert.ok(Number.isNaN(x.session.raceClock()), 'still held for Cal');
    assert.equal(x.state.loading!.loaded, 2);
    assert.equal(x.player(b.id)!.loaded, true);
    assert.equal(x.player(c.id)!.loaded, false);
    assert.equal(x.player(b.id)!.finished, false);
  }
  c.session.reportLoaded();
  await w.until(() => [a, b, c].every((x) => Number.isFinite(x.session.raceClock())), 1000, 'GO set');
  // Called ~2.6 s ago: GO lands at the normal countdown (6 s after the call), not earlier.
  const goAfterCall = (w.sim.t - t0) / 1000 - a.session.raceClock();
  assert.ok(Math.abs(goAfterCall - COUNTDOWN_SECONDS) < 0.3, `GO ${goAfterCall.toFixed(2)} s after the call`);
  await toGo(w, [a, b, c]);
  for (const x of [a, b, c]) {
    assert.equal(x.count('go'), 1);
    assert.equal(x.state.loading, null);
  }
});

test('load wait: a rider who never loads holds GO only up to the cap; host change during the hold', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  for (const x of [a, b, c]) x.session.expectLoadReports(true);
  await w.run(500);
  let t0 = w.sim.t;
  await callRace(w, a, [a, b, c]);
  a.session.reportLoaded();
  b.session.reportLoaded();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'racing'), (LOAD_WAIT_MAX_SECONDS + GO_LEAD_SECONDS + 2) * 1000, 'GO after the cap');
  const took = (w.sim.t - t0) / 1000;
  assert.ok(Math.abs(took - (LOAD_WAIT_MAX_SECONDS + GO_LEAD_SECONDS)) < 0.5, `GO ${took.toFixed(2)} s after the call`);
  a.session.endRace();
  await w.until(() => c.state.phase === 'results', 2000);

  // Again, and the host leaves while the race is held: Bob carries on waiting for Cal.
  t0 = w.sim.t;
  await callRace(w, a, [a, b, c]);
  b.session.reportLoaded();
  await w.run(1000);
  a.session.leave();
  await w.until(() => [b, c].every((x) => x.host() === b.id), 2000, 'Bob hosts');
  await w.run(1500);
  assert.ok(Number.isNaN(b.session.raceClock()), 'still holding');
  assert.equal(b.state.loading!.total, 2, 'the host who left is not waited for');
  c.session.reportLoaded();
  await toGo(w, [b, c], 8000);
  const goAfter = (w.sim.t - t0) / 1000;
  assert.ok(goAfter < LOAD_WAIT_MAX_SECONDS, `GO ${goAfter.toFixed(1)} s after the call`);
});

test('load wait: riders that do not report loading are not waited for', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  a.session.expectLoadReports(true);
  await callRace(w, a, [a, b]);
  assert.equal(b.state.loading!.total, 2);
  a.session.reportLoaded();
  await w.until(() => Number.isFinite(b.session.raceClock()), 1000, 'GO set once the only reporting racer loaded');
});

// =============================================================================================
// Reactions
// =============================================================================================

test('reactions: emotes in the lobby, bell while racing, sender limits, context checks', async () => {
  const w = new World({ latency: 30 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  const reactions = (x: Client) => x.events.filter((e) => e.type === 'reaction') as { type: 'reaction'; player: { id: string }; kind: string }[];
  assert.equal(a.session.react('hi'), true);
  assert.equal(a.session.react('bell'), false, 'no bell in the lobby');
  await w.run(200);
  for (const x of [a, b, c]) assert.deepEqual(reactions(x).map((r) => [r.player.id, r.kind]), [[a.id, 'hi']]);
  // Sender burst: EMOTE_BURST in a row, then refused until the budget refills.
  let sent = 1;
  for (let i = 0; i < 10; i++) if (b.session.react('gg')) sent++;
  assert.equal(sent, EMOTE_BURST + 1);
  await w.run(200);
  assert.equal(reactions(c).length, EMOTE_BURST + 1);

  await callRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  assert.equal(a.session.react('go'), false, 'no emotes mid-race');
  assert.equal(b.session.react('bell'), true);
  assert.equal(b.session.react('bell'), false, 'bell is rate-limited at the sender');
  await w.run(BELL_MIN_MS + 50);
  assert.equal(b.session.react('bell'), true);
  await w.run(200);
  assert.equal(reactions(a).filter((r) => r.kind === 'bell').length, 2);
  assert.equal(reactions(b).filter((r) => r.kind === 'bell').length, 2, 'own bell is echoed locally');
});

test('reactions: a flood is capped at the receiver, junk and non-members are dropped', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  const rogue = w.hub.raw('p66', a.state.roomCode!);
  await w.run(100);
  rogue.send({ t: 'me', v: NET_PROTOCOL, rd: 0, ri: 0, ...wireIdentity('Rog') });
  await w.run(400);
  assert.ok(b.player('p66'), 'rogue admitted');
  const outsider = w.hub.raw('p67', a.state.roomCode!);
  await w.run(100);
  const count = (x: Client, id: string) => x.events.filter((e) => e.type === 'reaction' && e.player.id === id).length;
  for (let i = 0; i < 40; i++) {
    rogue.send({ t: 'rx', k: 'hi' });
    rogue.send({ t: 'rx', k: 'boom' });
    rogue.send({ t: 'rx', k: 'bell' }); // not racing
    outsider.send({ t: 'rx', k: 'hi' });
  }
  await w.run(2000);
  for (const x of [a, b]) {
    const got = count(x, 'p66');
    assert.ok(got >= REACT_BURST && got <= REACT_BURST + 3, `flood capped: ${got}`);
    assert.equal(count(x, 'p67'), 0, 'outsiders cannot react');
    assert.ok(x.session.droppedReactions > 0);
  }
});

// =============================================================================================
// Versions, notices, long trail ids
// =============================================================================================

test('mixed versions: the previous protocol is refused politely in both directions', async () => {
  const w = new World({ latency: 20 });
  // An older client hosting a room: its snapshots carry the old version.
  const old = w.hub.raw('p90', 'XLDRM');
  const oldSnap = { t: 'room', v: NET_PROTOCOL - 1, e: 1, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [] };
  for (const at of [100, 1100, 2100]) w.sim.schedule(at, () => old.send(oldSnap));
  const n = w.add('New');
  n.session.joinRoom('XLDRM', ident('New'));
  await w.until(() => n.state.status === 'error', 6000, 'version error');
  assert.match(n.state.error!, /different version.*reload/i);
  // An older client asking our host to join is told why, and never admitted.
  const [h] = await setupRoom(w, ['Hal']);
  const replies: { t: string; why?: string }[] = [];
  const o2 = w.hub.raw('p91', h.state.roomCode!, (_f, d) => replies.push(d as { t: string }));
  await w.run(200);
  o2.send({ t: 'me', v: NET_PROTOCOL - 1, rd: 1, ri: 0, ...wireIdentity('Old') });
  await w.run(300);
  assert.ok(replies.some((r) => r.t === 'deny' && r.why === 'version'));
  assert.equal(h.state.players.length, 1);
});

test('host change: no "left" / "joined" notices for riders who never went away', async () => {
  const w = new World({ latency: 40, jitter: 15 });
  const [a, b, c, d] = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee']);
  const churn = (x: Client) => x.events.filter((e) => e.type === 'player_left' || e.type === 'player_joined').length;
  const before = [a, b, c, d].map(churn);
  // The host stalls (building a trail on a slow device) long enough to be replaced, then comes back.
  a.paused = true;
  await w.until(() => [b, c, d].every((x) => x.host() === b.id), HOST_TIMEOUT_MS + 3000, 'Bob takes over');
  for (const x of [b, c, d]) assert.ok(!x.state.players.some((p) => p.id === a.id && !p.left), 'Ann is off the roster meanwhile');
  await w.run(1500);
  a.paused = false;
  await w.until(() => [a, b, c, d].every((x) => x.host() === b.id && x.state.players.filter((p) => !p.left).length === 4), 6000, 'one room again');
  await w.run(LEFT_NOTICE_GRACE_MS + 1000);
  assert.deepEqual([a, b, c, d].map(churn), before, 'nobody was announced as leaving or joining');
  for (const x of [b, c, d]) assert.equal(x.count('host_changed'), 1, 'the host change itself is still announced');
  // A real departure is still announced, at once.
  const leftBefore = b.count('player_left');
  d.session.leave();
  await w.run(500);
  assert.equal(b.count('player_left'), leftBefore + 1);
  // So is a rider whose connection dies.
  w.hub.kill(c.id);
  c.paused = true;
  await w.run(500);
  assert.equal(b.count('player_left'), leftBefore + 2);
});

test('long generated trail ids: accepted up to the limit, sized for the relay, junk refused fast', async () => {
  const { MAX_ZONE_ID_LENGTH, isZoneId, parseMessage } = await import('../../src/net/protocol');
  const { dailyZoneId, MAX_GEN_ID_LENGTH, randomZoneId, genToCustomId } = await import('../../src/world/TrailGen');
  assert.ok(MAX_ZONE_ID_LENGTH >= MAX_GEN_ID_LENGTH);
  const huge = 'gen:' + 'x'.repeat(2_000_000);
  const t0 = performance.now();
  assert.equal(isZoneId(huge), false);
  assert.ok(performance.now() - t0 < 20, 'refused before parsing');
  // Worst-case snapshot: eight riders with 16-character names and the longest trail id there is.
  const longest = 'gen:' + 'z'.repeat(MAX_GEN_ID_LENGTH - 4);
  const ps = Array.from({ length: 8 }, (_, i) => ({ i: `peer-${'x'.repeat(58)}${i}`, ...wireIdentity('W'.repeat(16)), rd: 1, s: i, g: 12345.6, f: 1234.567, c: 123456789, rt: 0, lf: 0, pg: 999, ld: 1, x: 12 }));
  const snap = { t: 'room', v: NET_PROTOCOL, e: 123456, z: longest, ph: 'r', ri: 99999, rk: 'ABCDEFGH', go: 1e12, ce: 1e12, md: 'e', lw: null, sr: 12, nx: 1e12, sd: 0, ps };
  const bytes = JSON.stringify(snap).length;
  assert.ok(bytes < 16 * 1024 / 2, `worst-case snapshot ${bytes} bytes (relay limit 16 KB)`);

  // With the generator in this build: a real generated id (and a long one) travels through a room.
  const daily = dailyZoneId();
  if (!isZoneId(daily)) return; // generator not in this build yet
  let long: string = daily;
  try {
    const custom = genToCustomId(randomZoneId(() => 0.3));
    if (custom && isZoneId(custom)) long = custom;
  } catch {
    /* no custom ids: the daily id will do */
  }
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  for (const id of [daily, long]) {
    a.session.setZone(id as never);
    await w.until(() => b.state.zoneId === id, 2000, `zone ${id.slice(0, 20)}… (${id.length} chars)`);
  }
  await callRace(w, a, [a, b]);
  const cd = b.events.find((e) => e.type === 'countdown') as { zoneId: string };
  assert.equal(cd.zoneId, long);
  const parsed = parseMessage(JSON.parse(JSON.stringify({ ...snap, z: long })));
  assert.ok(parsed && parsed.t === 'room' && parsed.z === long);
});

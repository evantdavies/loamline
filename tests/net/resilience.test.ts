import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTDOWN_SECONDS, DROP_MS, HOST_TIMEOUT_MS } from '../../src/net/NetSession';
import { Client, FRAME_MS, ident, setupRoom, World } from './harness';

async function raceTo(w: World, host: Client, racers: Client[], phase: 'countdown' | 'racing'): Promise<void> {
  host.session.startRace();
  await w.until(() => racers.every((c) => c.state.phase === phase), (COUNTDOWN_SECONDS + 2) * 1000, phase);
}
function hosts(cs: Client[]): Set<string | undefined> {
  return new Set(cs.map((c) => c.host()));
}
function spread(cs: Client[]): number {
  const v = cs.map((c) => c.session.raceClock());
  return Math.max(...v) - Math.min(...v);
}

test('long update gap (tab asleep, messages still arriving): a racer is dropped, then rejoins its race', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await raceTo(w, a, [a, b, c], 'racing');
  await w.run(2000);
  c.paused = true; // no update() calls, so no heartbeats from Cal
  await w.run(DROP_MS + 2000);
  assert.equal(a.player(c.id)!.left, true, 'host dropped the silent racer');
  a.session.reportFinish(30, 1);
  b.session.reportFinish(31, 1);
  await w.until(() => a.state.phase === 'results', 2000);
  c.paused = false;
  await w.run(3000);
  assert.equal(c.state.status, 'in_room');
  assert.equal(c.state.phase, 'results');
  assert.equal(c.count('results'), 1);
  assert.equal(c.count('go'), 1);
  assert.equal(a.player(c.id)!.left, false, 'back in the room');
  assert.equal(a.player(c.id)!.inRace, true, 'kept their slot in that race');
  assert.equal(hosts([a, b, c]).size, 1);
  a.session.startRace();
  await w.until(() => c.state.phase === 'countdown', 2000);
  assert.equal(c.me()!.inRace, true);
});

test('long update gap on the host mid-race: others take over, host rejoins as a racer, one host', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await raceTo(w, a, [a, b, c], 'racing');
  const rk = a.state.raceId;
  await w.run(2000);
  a.paused = true;
  await w.until(() => b.state.isHost && c.host() === b.id, HOST_TIMEOUT_MS + 3000, 'bob takes over');
  await w.run(4000);
  a.paused = false;
  await w.run(3000);
  assert.deepEqual([...hosts([a, b, c])], [b.id]);
  assert.equal(a.state.isHost, false);
  for (const x of [a, b, c]) {
    assert.equal(x.state.raceId, rk, 'race not reset');
    assert.equal(x.state.phase, 'racing');
    assert.equal(x.player(a.id)!.left, false);
    assert.equal(x.count('countdown'), 1);
  }
  assert.ok(spread([a, b, c]) < 0.05, `clock spread ${spread([a, b, c])}`);
  a.session.reportFinish(20, 1);
  b.session.reportFinish(21, 1);
  c.session.reportFinish(22, 1);
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000);
  assert.equal(c.player(a.id)!.finishTime, 20);
});

test('suspended host tab (messages held until wake, update runs first): steps down without a fight', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await raceTo(w, a, [a, b, c], 'racing');
  await w.run(1000);
  a.paused = true;
  w.hub.freeze(a.id);
  await w.run(HOST_TIMEOUT_MS + 6000);
  b.session.reportFinish(15, 1);
  await w.run(500);
  a.paused = false; // update() runs with a stale view...
  await w.run(FRAME_MS * 3);
  w.hub.thaw(a.id); // ...then the backlog arrives
  await w.run(3000);
  assert.deepEqual([...hosts([a, b, c])], [b.id]);
  for (const x of [a, b, c]) {
    assert.equal(x.state.phase, 'racing');
    assert.equal(x.player(b.id)!.finishTime, 15);
  }
  assert.equal(a.count('countdown'), 1);
});

test('member idle in the lobby for a minute (suspended): removed, then rejoins by itself', async () => {
  const w = new World({ latency: 40 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  b.paused = true;
  w.hub.freeze(b.id);
  await w.run(60_000);
  assert.deepEqual(
    a.state.players.map((p) => p.identity.name),
    ['Ann'],
  );
  b.paused = false;
  w.hub.thaw(b.id);
  await w.run(3000);
  assert.equal(b.state.status, 'in_room');
  assert.deepEqual(
    a.state.players.map((p) => p.identity.name),
    ['Ann', 'Bob'],
  );
  assert.equal(b.host(), a.id);
});

test('away flag after ~3 s of silence, cleared when heard again', async () => {
  const w = new World({ latency: 30 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  b.paused = true;
  await w.run(2000);
  assert.equal(a.player(b.id)!.away, false);
  await w.run(2500);
  assert.equal(a.player(b.id)!.away, true);
  b.paused = false;
  await w.run(1500);
  assert.equal(a.player(b.id)!.away, false);
});

test('network split mid-race heals into one room without resetting the race', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c, d] = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee']);
  w.autoRide(10);
  await raceTo(w, a, [a, b, c, d], 'racing');
  const raceId = a.state.raceId;
  await w.run(1000);
  w.hub.partition([a.id, b.id], [c.id, d.id]);
  await w.run(HOST_TIMEOUT_MS + 2000);
  assert.equal(c.state.isHost, true, 'far side elects Cal');
  assert.equal(a.state.isHost, true, 'near side keeps Ann');
  b.session.reportFinish(9, 1);
  d.session.reportFinish(10, 1);
  await w.run(500);
  w.hub.heal();
  await w.run(4000);
  const h = hosts([a, b, c, d]);
  assert.equal(h.size, 1, `one host after heal: ${[...h]}`);
  assert.equal([...h][0], c.id, 'higher epoch (the successor) wins');
  for (const x of [a, b, c, d]) {
    assert.equal(x.state.raceId, raceId);
    assert.equal(x.state.phase, 'racing');
    assert.equal(x.state.players.filter((p) => !p.left).length, 4);
    assert.equal(x.player(b.id)!.finishTime, 9, `${x.name} sees Bob's finish`);
    assert.equal(x.player(d.id)!.finishTime, 10, `${x.name} sees Dee's finish`);
    assert.equal(x.me()!.inRace, true);
    assert.equal(x.count('countdown'), 1);
    assert.equal(x.count('go'), 1);
  }
  assert.ok(spread([a, b, c, d]) < 0.05);
  a.session.reportFinish(11, 1);
  c.session.reportFinish(12, 1);
  await w.until(() => [a, b, c, d].every((x) => x.state.phase === 'results'), 2000);
  assert.ok([a, b, c, d].every((x) => x.count('results') === 1));
});

test('clock agreement under 80 ms +/- 40 ms latency, wildly different device clocks', async (t) => {
  const w = new World({ latency: 80, jitter: 40, seed: 7 });
  const cs = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee', 'Eve', 'Fay']);
  const [a, b] = cs;
  w.autoRide(10);
  a.session.startRace();
  const samples: number[] = [];
  // Measure during countdown + 10 s of racing.
  const until = w.sim.t + (COUNTDOWN_SECONDS + 10) * 1000;
  await w.until(() => cs.every((c) => c.state.phase === 'countdown'), 2000);
  while (w.sim.t < until) {
    await w.run(FRAME_MS);
    samples.push(spread(cs) * 1000);
  }
  // GO moment per client (true time when its raceClock crosses zero), from its estimate.
  const goTrue = cs.map((c) => w.sim.t - c.session.raceClock() * 1000);
  const goSpread = Math.max(...goTrue) - Math.min(...goTrue);
  samples.sort((x, y) => x - y);
  const max = samples.at(-1)!;
  const p95 = samples[Math.floor(samples.length * 0.95)];
  const mean = samples.reduce((s, x) => s + x, 0) / samples.length;
  t.diagnostic(`clock spread across 6 riders: mean ${mean.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms, max ${max.toFixed(1)} ms; GO spread ${goSpread.toFixed(1)} ms`);
  assert.ok(max < 40, `max spread ${max}`);

  // After a host change the new reference continues the room clock.
  a.session.leave();
  const rest = cs.slice(1);
  await w.until(() => rest.every((c) => c.host() === b.id), 3000);
  const after: number[] = [];
  for (let i = 0; i < 300; i++) {
    await w.run(FRAME_MS);
    after.push(spread(rest) * 1000);
  }
  const maxAfter = Math.max(...after);
  t.diagnostic(`after host change: max spread ${maxAfter.toFixed(1)} ms over 5 s`);
  assert.ok(maxAfter < 50, `max spread after host change ${maxAfter}`);
});

test('a member joining with a skewed clock sees the same countdown as everyone', async () => {
  const w = new World({ latency: 80, jitter: 40, seed: 3 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  const late = w.add('Lou', { clockOffset: -7_654_321 });
  late.session.joinRoom(a.state.roomCode!, ident('Lou'));
  await w.until(() => late.state.status === 'in_room', 3000);
  a.session.startRace();
  await w.until(() => [a, b, late].every((c) => c.state.phase === 'countdown'), 2000);
  assert.ok(spread([a, b, late]) < 0.04, `spread ${spread([a, b, late])}`);
});

test('a finish reported while re-joining after a host change is kept (not lost) and counts in the results', async () => {
  const w = new World({ latency: 40, jitter: 10 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await raceTo(w, a, [a, b, c], 'racing');
  await w.run(2000);
  a.paused = true; // the host's frames stall (slow device, busy main thread)
  await w.until(() => b.state.isHost && c.host() === b.id, HOST_TIMEOUT_MS + 3000, 'bob takes over');
  a.paused = false;
  await w.run(FRAME_MS); // Ann wakes, follows Bob, and is not re-admitted yet...
  a.session.reportFinish(20, 7); // ...when she crosses the line
  c.session.retire(); // and Cal gives up at the same moment (he is admitted: control case)
  await w.run(1000);
  b.session.reportFinish(21, 1);
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 5000, 'results');
  for (const x of [a, b, c]) {
    assert.equal(x.player(a.id)!.finishTime, 20, `${x.name} has Ann's finish`);
    assert.equal(x.player(a.id)!.place, 1);
  }
});

test('one-sided departure (relay restart: only one side saw the other leave) heals into one room', async () => {
  const w = new World({ latency: 30, jitter: 5 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  // Bob's transport reports Ann gone and back a moment later; Ann never notices anything.
  w.hub.find(b.id)!.events!.onPeerLeave(a.id);
  await w.run(1000);
  w.hub.find(b.id)!.events!.onPeerJoin(a.id);
  await w.run(12_000);
  assert.equal(hosts([a, b]).size, 1, `one host: ${[...hosts([a, b])]}`);
  for (const x of [a, b]) assert.equal(x.state.players.filter((p) => !p.left).length, 2, `${x.name} sees both`);
  b.session.setReady(true);
  await w.run(2000);
  const host = a.state.isHost ? a : b;
  const guest = host === a ? b : a;
  guest.session.setReady(true);
  await w.run(2000);
  assert.equal(host.player(guest.id)!.ready, true, 'the guest is really in the host room');
});

test('a host that stalls right after calling a race is not talked out of it by a successor that missed the start', async () => {
  const w = new World({ latency: 30, jitter: 5 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  // Ann calls the race and her device immediately stalls loading the trail; nothing she sends in
  // that moment gets out (and nothing reaches her), so Bob never hears the race being called.
  const ta = w.hub.find(a.id)!;
  ta.open = false;
  a.session.startRace();
  a.paused = true;
  await w.until(() => b.state.isHost, HOST_TIMEOUT_MS + 5000, 'bob takes over (lobby)');
  assert.equal(b.state.phase, 'lobby');
  ta.open = true;
  a.paused = false;
  await w.run(8000);
  assert.equal(hosts([a, b]).size, 1, 'one host');
  for (const x of [a, b]) {
    assert.equal(x.state.phase === 'countdown' || x.state.phase === 'racing', true, `${x.name} is in the race (${x.state.phase})`);
    assert.equal(x.me()!.inRace, true, `${x.name} has a slot`);
  }
  assert.equal(a.count('lobby'), 0, 'the race was never cancelled for Ann');
});

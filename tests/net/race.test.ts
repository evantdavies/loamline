import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTDOWN_SECONDS, HOST_TIMEOUT_MS, RACE_CLOSE_AFTER_FIRST_SECONDS } from '../../src/net/NetSession';
import { POSE_HZ } from '../../src/net/types';
import { Client, ident, setupRoom, World } from './harness';

async function startRace(w: World, host: Client, racers: Client[]): Promise<void> {
  host.session.startRace();
  await w.until(() => racers.every((c) => c.state.phase === 'countdown' || c.state.phase === 'racing'), 2000, 'countdown');
}
async function toGo(w: World, racers: Client[]): Promise<void> {
  await w.until(() => racers.every((c) => c.state.phase === 'racing'), (COUNTDOWN_SECONDS + 2) * 1000, 'GO');
}
function names(c: Client): string[] {
  return c.state.players.map((p) => p.identity.name);
}
function standings(c: Client): string[] {
  return c.state.players
    .filter((p) => p.inRace)
    .sort((x, y) => x.place - y.place)
    .map((p) => p.identity.name);
}

test('full race with three riders through results, then a rematch and the lobby', async () => {
  const w = new World({ latency: 50, jitter: 20 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal'], 'red_mesa');
  b.session.setReady(true);
  c.session.setReady(true);
  await w.run(300);
  w.autoRide(10);

  // Poses are not sent in the lobby.
  const before = w.hub.traffic.get('p')?.count ?? 0;
  a.session.sendPose([1, 2, 3], 5);
  await w.run(200);
  assert.equal(w.hub.traffic.get('p')?.count ?? 0, before);

  await startRace(w, a, [a, b, c]);
  for (const x of [a, b, c]) {
    const cd = x.events.filter((e) => e.type === 'countdown');
    assert.equal(cd.length, 1);
    assert.deepEqual(cd[0], { type: 'countdown', zoneId: 'red_mesa', raceId: 1, slot: x.me()!.slot, cond: '100000' });
    assert.ok(x.session.raceClock() < -COUNTDOWN_SECONDS + 1 && x.session.raceClock() > -COUNTDOWN_SECONDS - 0.5);
    assert.equal(x.state.spectating, false);
  }
  assert.deepEqual(
    [a, b, c].map((x) => x.me()!.slot),
    [0, 1, 2],
    'slots in join order',
  );
  b.session.reportFinish(1, 1); // before GO: refused
  await w.run(200);
  assert.equal(a.player(b.id)!.finished, false);
  await toGo(w, [a, b, c]);
  for (const x of [a, b, c]) assert.equal(x.count('go'), 1);

  const posesAtGo = [a, b, c].map((x) => x.poses.length);
  await w.run(5000);
  // Live standings by progress; poses arrive at POSE_HZ from both other racers.
  for (const [i, x] of [a, b, c].entries()) {
    assert.equal(x.state.players.filter((p) => p.inRace).map((p) => p.place).sort().join(), '1,2,3');
    const fromOthers = x.poses.length - posesAtGo[i];
    assert.ok(fromOthers > 2 * POSE_HZ * 4 && fromOthers < 2 * POSE_HZ * 6.5, `pose count ${fromOthers}`);
    assert.ok(x.poses.every((p) => p.peer !== x.id));
    for (const p of x.state.players) assert.ok(p.progress > 30, `progress for ${p.identity.name}: ${p.progress}`);
  }

  b.session.reportFinish(41.5, 1200);
  await w.run(400);
  for (const x of [a, b, c]) {
    assert.equal(x.player(b.id)!.finished, true);
    assert.equal(x.player(b.id)!.finishTime, 41.5);
    assert.equal(x.player(b.id)!.place, 1);
    assert.ok(x.state.raceEndsIn! > RACE_CLOSE_AFTER_FIRST_SECONDS - 2 && x.state.raceEndsIn! <= RACE_CLOSE_AFTER_FIRST_SECONDS);
    const fin = x.events.filter((e) => e.type === 'player_finished');
    assert.equal(fin.length, 1);
    assert.equal((fin[0] as { place: number }).place, 1);
  }
  c.session.reportFinish(39.25, 800);
  a.session.reportFinish(44, 500);
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000, 'results');
  for (const x of [a, b, c]) {
    assert.deepEqual(standings(x), ['Cal', 'Bob', 'Ann']);
    assert.equal(x.count('results'), 1);
    assert.equal(x.count('player_finished'), 3);
    assert.equal(x.state.raceEndsIn, null);
    assert.ok(x.session.raceClock() > 0, 'raceClock keeps running in results');
  }
  // Poses still flow in results (cool-down laps), but finishers stop progressing.
  const p0 = c.poses.length;
  a.session.sendPose([9], 999);
  await w.run(300);
  assert.equal(c.poses.length, p0 + 1);
  assert.equal(c.player(a.id)!.progress < 999, true, 'standings frozen in results');

  // Rematch straight from results.
  await startRace(w, a, [a, b, c]);
  for (const x of [a, b, c]) {
    assert.equal(x.state.raceId, 2);
    assert.equal(x.count('countdown'), 2);
    assert.ok(x.state.players.every((p) => !p.finished && p.finishTime === null && p.inRace));
  }
  await toGo(w, [a, b, c]);
  a.session.endRace();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000, 'results 2');
  b.session.endRace(); // not host: ignored
  a.session.returnToLobby();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'lobby'), 2000, 'lobby');
  for (const x of [a, b, c]) {
    assert.equal(x.count('lobby'), 1);
    assert.equal(x.count('results'), 2);
    assert.ok(x.state.players.every((p) => !p.ready && p.slot === -1 && !p.inRace && p.place === 0 && p.progress === 0));
    assert.ok(Number.isNaN(x.session.raceClock()));
  }
  // Event order for a racer.
  assert.deepEqual(
    b.eventTypes().filter((t) => t !== 'player_finished'),
    ['joined_room', 'player_joined', 'countdown', 'go', 'results', 'countdown', 'go', 'results', 'lobby'],
  );
});

test('late joiner mid-race spectates with live standings and is in the next race', async () => {
  const w = new World({ latency: 60, jitter: 20 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  w.autoRide(8);
  await startRace(w, a, [a, b]);
  await toGo(w, [a, b]);
  await w.run(3000);
  const d = w.add('Dee', { clockOffset: 31_337 });
  d.session.joinRoom(a.state.roomCode!, ident('Dee'));
  const took = await w.until(() => d.state.status === 'in_room', 3000, 'dee in');
  assert.ok(took < 1000, `full state within ${took} ms`);
  await w.run(1500);
  assert.equal(d.state.phase, 'racing');
  assert.equal(d.state.spectating, true);
  assert.equal(d.me()!.inRace, false);
  assert.equal(d.me()!.place, 0);
  assert.equal(d.count('countdown'), 0);
  assert.equal(d.count('go'), 0);
  assert.ok(d.player(a.id)!.progress > 20 && d.player(b.id)!.progress > 20, 'live progress visible');
  assert.ok(d.player(a.id)!.place > 0);
  assert.ok(Math.abs(d.session.raceClock() - a.session.raceClock()) < 0.05, 'spectator clock synced');
  // Dee's poses are not sent (not racing) and nobody's onPose fires for Dee.
  d.session.sendPose([1], 1);
  await w.run(200);
  assert.ok(a.poses.every((p) => p.peer !== d.id));
  a.session.reportFinish(20, 1);
  b.session.reportFinish(21, 1);
  await w.until(() => d.state.phase === 'results', 2000);
  assert.equal(d.count('results'), 1);
  await startRace(w, a, [a, b, d]);
  assert.equal(d.me()!.inRace, true);
  assert.equal(d.me()!.slot, 2);
  assert.equal(d.state.spectating, false);
  assert.equal(d.count('countdown'), 1);
});

test('a racer who drops mid-race stays listed as left until the lobby; race closes without them', async () => {
  const w = new World({ latency: 40 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await startRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  await w.run(2000);
  w.hub.kill(c.id);
  c.paused = true;
  await w.run(500);
  for (const x of [a, b]) {
    const cal = x.player(c.id)!;
    assert.equal(cal.left, true);
    assert.equal(cal.inRace, true);
    assert.equal(x.count('player_left'), 1);
    assert.equal(cal.place, 3, 'left riders rank after active ones');
  }
  a.session.reportFinish(30, 1);
  b.session.reportFinish(31, 1);
  await w.until(() => a.state.phase === 'results' && b.state.phase === 'results', 2000, 'results without cal');
  assert.ok(a.player(c.id), 'still listed in results');
  a.session.returnToLobby();
  await w.until(() => b.state.phase === 'lobby', 2000);
  for (const x of [a, b]) assert.deepEqual(names(x), ['Ann', 'Bob']);
  assert.equal(b.count('player_left'), 1, 'no duplicate player_left when removed in lobby');
});

test('race close: 60 s after the first finisher, retirements count as done, endRace closes now', async () => {
  const w = new World({ latency: 30 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(5);
  await startRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  await w.run(10_000);
  b.session.reportFinish(10, 5);
  await w.run(1000);
  assert.ok(Math.abs(c.state.raceEndsIn! - (RACE_CLOSE_AFTER_FIRST_SECONDS - 1)) < 0.5, `raceEndsIn ${c.state.raceEndsIn}`);
  c.session.retire();
  await w.run(500);
  assert.equal(a.player(c.id)!.retired, true);
  assert.equal(a.state.phase, 'racing', 'Ann still riding');
  const t = await w.until(() => c.state.phase === 'results', RACE_CLOSE_AFTER_FIRST_SECONDS * 1000, 'timed close');
  assert.ok(t > (RACE_CLOSE_AFTER_FIRST_SECONDS - 3) * 1000, `closed after ${t} ms`);
  assert.deepEqual(standings(a), ['Bob', 'Ann', 'Cal']);
  a.session.reportFinish(80, 1); // too late: ignored
  await w.run(300);
  assert.equal(a.me()!.finished, false);

  // All finishing closes at once.
  await startRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  for (const x of [a, b, c]) x.session.reportFinish(5 + x.name.length, 1);
  const quick = await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000);
  assert.ok(quick < 500);

  // Everyone retiring closes too.
  await startRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  for (const x of [a, b, c]) x.session.retire();
  await w.until(() => [a, b, c].every((x) => x.state.phase === 'results'), 2000);
});

test('host leaves during the countdown: successor keeps GO, everyone starts together', async () => {
  const w = new World({ latency: 50, jitter: 20 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  await startRace(w, a, [a, b, c]);
  await w.run(1500);
  const goB = b.session.raceClock();
  w.hub.kill(a.id); // abrupt: no bye
  a.paused = true;
  await w.until(() => b.state.isHost && c.host() === b.id, HOST_TIMEOUT_MS + 2000, 'bob hosts');
  assert.equal(c.state.phase, 'countdown');
  assert.equal(b.player(a.id)!.left, true);
  assert.equal(b.state.raceId, 1);
  await toGo(w, [b, c]);
  assert.ok(Math.abs(b.session.raceClock() - c.session.raceClock()) < 0.04);
  assert.equal(b.count('countdown'), 1);
  assert.equal(c.count('go'), 1);
  assert.ok(goB < 0);
  b.session.reportFinish(12, 1);
  c.session.reportFinish(13, 1);
  await w.until(() => b.state.phase === 'results' && c.state.phase === 'results', 2000);
  assert.deepEqual(standings(c), ['Bob', 'Cal', 'Ann']);
});

test('host leaves mid-race (with bye): successor carries on, clock and results intact', async () => {
  const w = new World({ latency: 50, jitter: 20 });
  const [a, b, c, d] = await setupRoom(w, ['Ann', 'Bob', 'Cal', 'Dee']);
  w.autoRide(10);
  await startRace(w, a, [a, b, c, d]);
  await toGo(w, [a, b, c, d]);
  await w.run(3000);
  c.session.reportFinish(2.5, 10);
  await w.run(300);
  const clockBefore = d.session.raceClock();
  const endsBefore = d.state.raceEndsIn!;
  const annId = a.id;
  a.session.leave();
  await w.until(() => [b, c, d].every((x) => x.host() === b.id), 1500, 'quick takeover on bye');
  for (const x of [b, c, d]) {
    assert.equal(x.state.phase, 'racing');
    assert.equal(x.player(c.id)!.finishTime, 2.5, 'finish survives the host change');
    assert.equal(x.player(annId)!.left, true);
    assert.equal(x.count('countdown'), 1);
    assert.equal(x.count('go'), 1);
  }
  const elapsed = d.session.raceClock() - clockBefore;
  assert.ok(Math.abs(d.state.raceEndsIn! - (endsBefore - elapsed)) < 0.3, 'close time survives');
  const spread = Math.max(...[b, c, d].map((x) => x.session.raceClock())) - Math.min(...[b, c, d].map((x) => x.session.raceClock()));
  assert.ok(spread < 0.04, `clock spread after host change ${spread}`);
  b.session.reportFinish(5, 1);
  d.session.reportFinish(6, 1);
  await w.until(() => [b, c, d].every((x) => x.state.phase === 'results'), 2000);
  assert.deepEqual(standings(d), ['Cal', 'Bob', 'Dee', 'Ann']);
});

test('sendPose is throttled to POSE_HZ, short-keyed and small', async () => {
  const w = new World({ latency: 20 });
  const [a, b] = await setupRoom(w, ['Ann', 'Bob']);
  await startRace(w, a, [a, b]);
  await toGo(w, [a, b]);
  const t = w.hub.find(a.id)!;
  const n0 = t.sent.filter((m) => (m.data as { t: string }).t === 'p').length;
  const pose = [12.345, 3.5, -7.25, 0.1, 0.2, 0.3, 0.9, 4.4, 1.1, 0];
  w.onFrame = () => a.session.sendPose(pose, 42);
  await w.run(4000);
  const sent = t.sent.filter((m) => (m.data as { t: string }).t === 'p');
  const rate = (sent.length - n0) / 4;
  assert.ok(Math.abs(rate - POSE_HZ) <= 1, `pose rate ${rate}/s`);
  const last = sent.at(-1)!.data as Record<string, unknown>;
  assert.deepEqual(Object.keys(last).sort(), ['g', 'q', 'r', 't']);
  assert.deepEqual(last.q, pose, 'pose forwarded untouched');
  assert.deepEqual(b.poses.at(-1)!.pose, pose);
  const bytes = JSON.stringify(last).length - JSON.stringify(pose).length;
  assert.ok(bytes <= 30, `envelope overhead ${bytes} bytes`);
});

test('subscribe: progress churn batched to ~5/s, structural changes immediate', async () => {
  const w = new World({ latency: 20 });
  const [a, b, c] = await setupRoom(w, ['Ann', 'Bob', 'Cal']);
  w.autoRide(10);
  await startRace(w, a, [a, b, c]);
  await toGo(w, [a, b, c]);
  await w.run(1000);
  const n0 = c.notifications;
  await w.run(5000);
  const perSec = (c.notifications - n0) / 5;
  assert.ok(perSec <= 5.5 && perSec >= 3, `notifications/s ${perSec}`);
  let seenFinish = false;
  const off = c.session.subscribe((s) => {
    if (s.players.find((p) => p.id === b.id)?.finished) seenFinish = true;
  });
  b.session.reportFinish(9, 9);
  await w.run(80); // one-way latency + a frame: no waiting for the batch window
  assert.ok(seenFinish);
  off();
});

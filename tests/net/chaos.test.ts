import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client, ident, mulberry32, setupRoom, World } from './harness';

/**
 * Random kills, joins, partitions, pauses, races and finishes; after everything heals, every peer
 * still in the room must agree on one host, the phase, the race and the roster.
 */
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
  test(`chaos: convergence after random churn (seed ${seed})`, async () => {
    const w = new World({ latency: 60, jitter: 40, seed });
    const rnd = mulberry32(seed * 7919);
    const pick = <T>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)];
    const all = await setupRoom(w, ['A', 'B', 'C', 'D', 'E']);
    const code = all[0].state.roomCode!;
    w.autoRide(12);
    const alive = (): Client[] => all.filter((c) => c.state.status === 'in_room' && !c.paused);
    let partitioned = false;
    let joined = 0;
    const log: string[] = [];
    for (let step = 0; step < 30; step++) {
      await w.run(500 + rnd() * 2500);
      const live = alive();
      if (live.length === 0) break;
      const r = rnd();
      const host = live.find((c) => c.state.isHost);
      if (r < 0.2 && host) {
        log.push(`start by ${host.name}`);
        host.session.startRace();
      } else if (r < 0.3 && live.length > 2) {
        const v = pick(live);
        log.push(`kill ${v.name}`);
        w.hub.kill(v.id);
        v.paused = true;
      } else if (r < 0.4 && joined < 3) {
        const n = w.add(`J${++joined}`, { clockOffset: Math.floor(rnd() * 1e6) });
        all.push(n);
        log.push(`join ${n.name}`);
        n.session.joinRoom(code, ident(n.name));
      } else if (r < 0.5 && !partitioned && live.length >= 3) {
        const ids = live.map((c) => c.id);
        const cut = 1 + Math.floor(rnd() * (ids.length - 1));
        log.push(`split ${ids.slice(0, cut)} | ${ids.slice(cut)}`);
        w.hub.partition(ids.slice(0, cut), ids.slice(cut));
        partitioned = true;
      } else if (r < 0.6 && partitioned) {
        log.push('heal');
        w.hub.heal();
        partitioned = false;
      } else if (r < 0.7) {
        const v = pick(live);
        log.push(`pause ${v.name}`);
        v.paused = true;
        w.sim.schedule(2000 + rnd() * 8000, () => (v.paused = false));
      } else if (r < 0.85) {
        const v = pick(live);
        log.push(`finish ${v.name}`);
        v.session.reportFinish(10 + rnd() * 50, Math.floor(rnd() * 1000));
      } else if (r < 0.9 && host) {
        log.push(`lobby by ${host.name}`);
        host.session.returnToLobby();
      } else {
        const v = pick(live);
        log.push(`retire ${v.name}`);
        v.session.retire();
      }
    }
    w.hub.heal();
    for (const c of all) if (c.state.status === 'in_room' && w.hub.find(c.id) && !w.hub.find(c.id)!.dead) c.paused = false;
    await w.run(20_000);

    const inRoom = all.filter((c) => c.state.status === 'in_room' && !c.paused);
    const ctx = `\n${log.join('\n')}\n${inRoom.map((c) => `${c.name}: host=${c.host()} phase=${c.state.phase} race=${c.state.raceId} players=${c.state.players.filter((p) => !p.left).map((p) => p.identity.name)}`).join('\n')}`;
    assert.ok(inRoom.length >= 2, `peers left in room ${ctx}`);
    const hostIds = new Set(inRoom.map((c) => c.host()));
    assert.equal(hostIds.size, 1, `one host ${ctx}`);
    assert.equal(inRoom.filter((c) => c.state.isHost).length, 1, `exactly one isHost ${ctx}`);
    for (const k of ['phase', 'raceId', 'zoneId'] as const) {
      assert.equal(new Set(inRoom.map((c) => c.state[k])).size, 1, `${k} agrees ${ctx}`);
    }
    const roster = (c: Client) => c.state.players.filter((p) => !p.left).map((p) => p.id).join(',');
    assert.equal(new Set(inRoom.map(roster)).size, 1, `roster agrees ${ctx}`);
    for (const c of inRoom) assert.ok(c.state.players.some((p) => p.self && !p.left), `${c.name} admitted ${ctx}`);
    for (const c of inRoom) {
      for (const t of ['countdown', 'go', 'results'] as const) {
        const ids = c.events.filter((e) => e.type === t).map((e) => (e as { raceId: number }).raceId);
        // A race id can repeat only across rooms that diverged and merged; never twice in a row.
        for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i], ids[i - 1], `${c.name} ${t} twice for race ${ids[i]} ${ctx}`);
      }
    }
  });
}

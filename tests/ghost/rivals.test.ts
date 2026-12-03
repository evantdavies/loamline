import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// A localStorage with a quota, like a browser's (counts key + value characters).
class QuotaStorage {
  public data = new Map<string, string>();
  constructor(public quota = 5_000_000) {}
  get used(): number {
    let n = 0;
    for (const [k, v] of this.data) n += k.length + v.length;
    return n;
  }
  getItem(k: string): string | null {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    const before = this.data.get(k);
    const next = this.used - (before ? k.length + before.length : 0) + k.length + v.length;
    if (next > this.quota) {
      const e = new Error('QuotaExceededError');
      e.name = 'QuotaExceededError';
      throw e;
    }
    this.data.set(k, String(v));
  }
  removeItem(k: string): void {
    this.data.delete(k);
  }
  clear(): void {
    this.data.clear();
  }
}

const store = new QuotaStorage();
(globalThis as unknown as { localStorage: QuotaStorage }).localStorage = store;

const rivals = await import('../../src/share/rivals');
const ghost = await import('../../src/engine/Ghost');

const code = (i: number, len = 200): string => `C${i}`.padEnd(len, 'x');
const entry = (zoneId: string, i: number, len = 200) => ({ zoneId, name: `R${i}`, time: 50 + i, bikeId: 'camber_ht', date: 0, code: code(i, len) });
const frames = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    t: i * 0.05, x: i * 0.5, y: 10, z: i, yaw: 0.1, pitch: 0, roll: 0, steer: 0, lean: 0, fc: 0, rc: 0, ws: 0, bs: 0,
    whip: 0, tt: 0, crouch: 0, spd: 10, gnd: true, crash: false, pm: 0,
  }));

beforeEach(() => {
  store.clear();
  store.quota = 5_000_000;
});

test('caps: five per trail, thirty overall, oldest dropped, newest selected', async () => {
  for (let i = 0; i < 8; i++) {
    rivals.addRival(entry('red_mesa', i));
    await new Promise((r) => setTimeout(r, 2));
  }
  const rm = rivals.listRivals('red_mesa');
  assert.equal(rm.length, 5);
  assert.deepEqual(rm.map((r) => r.name), ['R7', 'R6', 'R5', 'R4', 'R3']);
  assert.equal(rivals.selectedRival('red_mesa')?.name, 'R7');
  const zones = ['honey_run', 'mossback', 'tinderbox', 'headland', 'slate_works', 'night_shift', 'whiteout', 'first_light'];
  let k = 100;
  for (const z of zones) for (let i = 0; i < 5; i++) rivals.addRival(entry(z, k++));
  assert.equal(rivals.listRivals().length, 30);
  // The same link twice is one rival.
  const before = rivals.listRivals().length;
  rivals.addRival(entry('first_light', k - 1));
  assert.equal(rivals.listRivals().length, before);
});

test('select, deselect and delete', () => {
  const a = rivals.addRival(entry('honey_run', 1)).entry;
  const b = rivals.addRival(entry('honey_run', 2)).entry;
  assert.equal(rivals.selectedRival('honey_run')?.id, b.id);
  rivals.selectRival('honey_run', a.id);
  assert.equal(rivals.selectedRival('honey_run')?.id, a.id);
  rivals.selectRival('honey_run', null);
  assert.equal(rivals.selectedRival('honey_run'), null);
  rivals.selectRival('honey_run', 'not-an-id');
  assert.equal(rivals.selectedRival('honey_run'), null);
  rivals.selectRival('honey_run', b.id);
  rivals.removeRival(b.id);
  assert.equal(rivals.selectedRival('honey_run'), null);
  assert.equal(rivals.listRivals('honey_run').length, 1);
});

test('junk in storage is dropped, never trusted', () => {
  store.setItem(
    'loamline_rivals_v1',
    JSON.stringify({
      list: [
        { code: 'ok_code-1', zoneId: 'red_mesa', name: '<img onerror=x>‮Bad', time: 61.2, bikeId: 'camber_ht', date: 1, added: 5 },
        { code: 'bad code!', zoneId: 'red_mesa', name: 'x', time: 10 },
        { code: 'abc', zoneId: 'red_mesa', name: 'x', time: Infinity },
        { code: 'abc', zoneId: 'red mesa', name: 'x', time: 10 },
        null,
        42,
      ],
      sel: { red_mesa: 'nope', honey_run: { x: 1 } },
    })
  );
  const l = rivals.listRivals();
  assert.equal(l.length, 1);
  assert.equal(l[0].name, 'img onerror=xBad');
  assert.equal(rivals.selectedRival('red_mesa'), null);
  store.setItem('loamline_rivals_v1', '{not json');
  assert.deepEqual(rivals.listRivals(), []);
  store.setItem('loamline_rivals_v1', '"string"');
  assert.deepEqual(rivals.listRivals(), []);
});

test('storage full: rivals give way; profile and own ghosts are never touched', () => {
  const profile = JSON.stringify({ mudCoins: 999, pad: 'p'.repeat(3000) });
  store.setItem('loamline_profile_v3', profile);
  store.quota = store.used + 9000;
  // Rivals fill what is left; adding more drops the oldest instead of failing.
  for (let i = 0; i < 12; i++) rivals.addRival(entry(i % 2 ? 'red_mesa' : 'honey_run', i, 1200));
  assert.ok(rivals.listRivals().length > 0);
  assert.ok(rivals.listRivals().length < 10);
  assert.equal(store.getItem('loamline_profile_v3'), profile);
  // The newest is always kept (memory-only if it cannot be stored at all).
  const big = rivals.addRival(entry('mossback', 99, 20000));
  assert.equal(big.stored, false);
  assert.equal(rivals.selectedRival('mossback')?.id, big.entry.id);
  assert.equal(store.getItem('loamline_profile_v3'), profile);

  // A new personal-best ghost needs room: rivals are dropped to make it fit.
  store.clear();
  store.quota = 5_000_000;
  store.setItem('loamline_profile_v3', profile);
  for (let i = 0; i < 6; i++) rivals.addRival(entry('whiteout', 200 + i, 3000));
  const rivalsBefore = rivals.listRivals().length;
  store.quota = store.used + 2000;
  ghost.saveGhost('red_mesa', 12.3, frames(250));
  const g = ghost.loadOwnGhost('red_mesa');
  assert.ok(g, 'own ghost saved after rivals made room');
  assert.equal(g!.time, 12.3);
  assert.ok(rivals.listRivals().length < rivalsBefore);
  assert.equal(store.getItem('loamline_profile_v3'), profile);
});

test('own ghost store: junk is dropped, metadata attaches to the matching run only', () => {
  store.setItem('loamline_ghosts_v1', JSON.stringify({ honey_run: { time: 'x', f: [] }, red_mesa: { time: 30, f: [1, 2, 3] }, mossback: { time: 40, f: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1] } }));
  assert.equal(ghost.loadOwnGhost('honey_run'), null);
  assert.equal(ghost.loadOwnGhost('red_mesa'), null);
  assert.equal(ghost.loadOwnGhost('mossback')?.hz, 10);
  const meta = { bikeId: 'kicker_dj', upgrades: { fork: 1, shock: 1, tires: 2, brakes: 3 }, livery: { primaryColor: '#000000', accentColor: '#ffffff', forkColor: '#111111', rimColor: '#222222', pattern: 'solid' as const }, score: 5, date: 0 };
  ghost.annotateOwnGhost('mossback', 41, meta);
  assert.equal(ghost.loadOwnGhost('mossback')?.meta, undefined);
  ghost.annotateOwnGhost('mossback', 40, meta);
  assert.equal(ghost.loadOwnGhost('mossback')?.meta?.bikeId, 'kicker_dj');
});

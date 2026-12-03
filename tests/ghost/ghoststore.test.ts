// Own-best ghost storage: generated-trail pruning, storage-full order, layout signatures.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

class QuotaStorage {
  public data = new Map<string, string>();
  constructor(public quota = 50_000_000) {}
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
    if (this.used - (before ? k.length + before.length : 0) + k.length + v.length > this.quota) {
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

const G = await import('../../src/engine/Ghost');
const R = await import('../../src/share/rivals');

const KEY = 'loamline_ghosts_v1';
const PROFILE = 'loamline_profile_v3';
/** A ~90 s run recorded at 20 Hz, like the replay recorder. */
const frames = (seconds: number, seed = 0) =>
  Array.from({ length: Math.round(seconds * 20) }, (_, i) => ({
    t: i * 0.05, x: i * 0.71 + seed, y: 100 - i * 0.05, z: i * 0.37, yaw: (i % 60) / 20, pitch: 0.05, roll: -0.03,
    steer: 0, lean: 0, fc: 0, rc: 0, ws: 0, bs: 0, whip: 0, tt: 0, crouch: 0, spd: 10, gnd: i % 9 !== 0, crash: false, pm: 0,
  }));
const keys = (): string[] => Object.keys(JSON.parse(store.getItem(KEY) ?? '{}')).sort();
const BUILTIN = ['honey_run', 'red_mesa', 'mossback', 'tinderbox', 'headland', 'slate_works', 'night_shift', 'whiteout', 'first_light'];

let recent: string[] = [];
let sig: string | null = null;
let stale: string[] = [];
G.configureGhostStore({
  keepGen: () => recent,
  signature: () => sig,
  onStale: (z) => stale.push(z),
});

beforeEach(() => {
  store.clear();
  store.quota = 50_000_000;
  recent = [];
  sig = null;
  stale = [];
});

test('a 90-second own ghost is about 15-25 KB of storage', () => {
  G.saveGhost('red_mesa', 90, frames(90));
  const n = store.getItem(KEY)!.length;
  console.log(`# one 90 s own ghost: ${n} characters`);
  assert.ok(n > 5000 && n < 40000);
});

test('generated-trail ghosts outside the recent list are pruned; built-in ghosts never', () => {
  for (const z of BUILTIN) G.saveGhost(z as never, 60, frames(20));
  recent = ['gen:1.a', 'gen:1.b', 'gen:1.c'];
  for (const z of recent) G.saveGhost(z as never, 60, frames(20));
  // gen:1.b and gen:1.c fall out of the recent list (the trails store prunes its records too).
  recent = ['gen:1.d', 'gen:1.a'];
  G.saveGhost('gen:1.d' as never, 60, frames(20));
  assert.deepEqual(keys(), [...BUILTIN, 'gen:1.a', 'gen:1.d'].sort());
  // The explicit prune (run at start-up) does the same, and the trail being saved is always kept.
  recent = [];
  assert.equal(G.pruneGenGhosts(), 2);
  assert.deepEqual(keys(), [...BUILTIN].sort());
  assert.equal(G.pruneGenGhosts(['x']), 0);
});

test('endless play: 200 generated trails never crowd out the built-in ghosts', () => {
  store.quota = 1_200_000; // a tight browser
  store.setItem(PROFILE, JSON.stringify({ mudCoins: 1, pad: 'p'.repeat(20000) }));
  const profile = store.getItem(PROFILE);
  for (const z of BUILTIN) G.saveGhost(z as never, 70, frames(70));
  for (let i = 0; i < 200; i++) {
    const id = `gen:1.s${i}`;
    recent = [id, ...recent.filter((x) => x !== id)].slice(0, 30); // like touchGenTrail
    G.saveGhost(id as never, 80, frames(80, i));
    assert.ok(G.loadOwnGhost(id as never), `ghost ${i} saved`);
  }
  const k = keys();
  const gens = k.filter((x) => x.startsWith('gen:'));
  console.log(`# after 200 generated trails: ${gens.length} generated ghosts kept, storage ${store.used} chars`);
  assert.ok(gens.length <= 30);
  for (const z of BUILTIN) assert.ok(k.includes(z), `${z} kept`);
  // A new best on a built-in trail still saves.
  G.saveGhost('honey_run', 50, frames(50));
  assert.equal(G.loadOwnGhost('honey_run')!.time, 50);
  assert.equal(store.getItem(PROFILE), profile);
});

test('storage full: old generated ghosts go before rivals, built-in ghosts and the profile never', () => {
  store.setItem(PROFILE, '{"mudCoins":5}');
  recent = ['gen:1.x', 'gen:1.y', 'gen:1.z'];
  let t = 0;
  for (const z of ['gen:1.x', 'gen:1.y', 'gen:1.z']) {
    G.saveGhost(z as never, 60, frames(60, t++));
  }
  for (let i = 0; i < 3; i++) R.addRival({ zoneId: 'red_mesa', name: `R${i}`, time: 60 + i, bikeId: 'camber_ht', date: 0, code: `code${i}`.padEnd(15000, 'q') });
  const rivalsBefore = R.listRivals().length;
  // Just enough room for one more ghost once a generated one is gone.
  store.quota = store.used + 2000;
  G.saveGhost('whiteout', 61, frames(60, 9));
  assert.ok(G.loadOwnGhost('whiteout'), 'built-in ghost saved');
  const k = keys();
  assert.ok(!k.includes('gen:1.x'), 'the oldest generated ghost went first');
  assert.equal(R.listRivals().length, rivalsBefore, 'rivals untouched while generated ghosts could make room');
  assert.equal(store.getItem(PROFILE), '{"mudCoins":5}');
  // With no generated ghosts left to drop, rivals make room; built-in ghosts are never dropped.
  store.quota = store.used + 100;
  G.saveGhost('night_shift', 150, frames(150, 3));
  const k2 = keys();
  assert.ok(k2.includes('whiteout'));
  assert.ok(G.loadOwnGhost('night_shift'), 'saved once rivals made room');
  assert.ok(!k2.some((x) => x.startsWith('gen:')), 'every generated ghost went before any rival');
  assert.ok(R.listRivals().length < rivalsBefore, 'then rivals made room');
  assert.equal(store.getItem(PROFILE), '{"mudCoins":5}');
});

test('layout signature: saved with the ghost; a different or missing one drops the ghost quietly', () => {
  sig = 'abc12';
  G.saveGhost('mossback', 55, frames(30));
  assert.equal(G.loadOwnGhost('mossback')!.sig, 'abc12');
  // Same layout: shown.
  assert.ok(G.loadMatchingGhost('mossback', 'abc12'));
  // Trail not built (no signature to compare): returned unchecked, nothing dropped.
  assert.ok(G.loadMatchingGhost('mossback', null));
  // Layout changed: dropped, and the game is told (it clears the old split times).
  assert.equal(G.loadMatchingGhost('mossback', 'zzz9'), null);
  assert.equal(G.loadOwnGhost('mossback'), null);
  assert.deepEqual(stale, ['mossback']);
  // A ghost saved before signatures existed is treated as not matching.
  store.setItem(KEY, JSON.stringify({ headland: { time: 70, f: Array(14).fill(0) } }));
  assert.equal(G.loadMatchingGhost('headland', 'abc12'), null);
  assert.equal(G.loadOwnGhost('headland'), null);
  assert.deepEqual(stale, ['mossback', 'headland']);
  // annotate fills in a missing signature on the matching run only.
  sig = null;
  G.saveGhost('tinderbox', 66, frames(30));
  assert.equal(G.loadOwnGhost('tinderbox')!.sig, undefined);
  const meta = { bikeId: 'camber_ht', upgrades: { fork: 1, shock: 1, tires: 1, brakes: 1 }, livery: { primaryColor: '#000000', accentColor: '#ffffff', forkColor: '#111111', rimColor: '#222222', pattern: 'solid' as const }, score: 1, date: 0 };
  G.annotateOwnGhost('tinderbox', 66, meta, 'q1');
  assert.equal(G.loadOwnGhost('tinderbox')!.sig, 'q1');
});

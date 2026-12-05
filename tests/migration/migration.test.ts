/**
 * Saved-data migration (src/data/migration.ts, run from loadProfile in src/data/storage.ts).
 *
 * Old profile shapes in, expected profile out: what players own is kept (credits, bikes, upgrades,
 * paint, settings, finished tasks, cowbells, intro and skills-park progress, name, streak), every
 * record of a ride on the old trails goes (times, scores, splits, level and condition records, own
 * ghosts, rival ghosts, replays of rebuilt trails), once, with one notice, and nothing ever throws.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProfile, loadProfile } from '../../src/data/storage';
import {
  clearRebuildNotice,
  DATA_EPOCH,
  GHOSTS_KEY,
  LEGACY_PROFILE_KEY,
  migrateProfile,
  migrateReplays,
  needsMigration,
  PROFILE_KEY,
  REPLAYS_KEY,
  RIVALS_KEY,
  SINGLETRACK_REBUILT,
  StorageLike,
} from '../../src/data/migration';

/** A Map-backed Storage, optionally failing on write or read. */
class MemStore implements StorageLike {
  map = new Map<string, string>();
  writes = 0;
  constructor(init: Record<string, unknown> = {}, private failWrite = false, private failRead = false) {
    for (const [k, v] of Object.entries(init)) this.map.set(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  getItem(k: string): string | null {
    if (this.failRead) throw new Error('SecurityError: storage blocked');
    return this.map.has(k) ? (this.map.get(k) as string) : null;
  }
  setItem(k: string, v: string): void {
    if (this.failWrite) throw new Error('QuotaExceededError');
    this.writes++;
    this.map.set(k, v);
  }
  removeItem(k: string): void {
    if (this.failWrite) throw new Error('SecurityError');
    this.map.delete(k);
  }
  json(k: string): unknown {
    const v = this.map.get(k);
    return v === undefined ? undefined : JSON.parse(v);
  }
}

/** A profile as the live (pre-overhaul) version saves it, with every optional block in use. */
function liveProfile(): Record<string, unknown> {
  return {
    mudCoins: 4875,
    selectedBikeId: 'kicker_dj',
    unlockedBikes: ['camber_ht', 'timber_150', 'kicker_dj'],
    upgrades: {
      camber_ht: { fork: 2, shock: 1, tires: 3, brakes: 2 },
      timber_150: { fork: 3, shock: 3, tires: 2, brakes: 1 },
      kicker_dj: { fork: 1, shock: 2, tires: 1, brakes: 3 },
    },
    liveries: {
      kicker_dj: { primaryColor: '#123456', accentColor: '#abcdef', forkColor: '#000000', rimColor: '#ffffff', pattern: 'camo' },
    },
    completedChallenges: { honey_run_speed: true, red_mesa_air: true, 'gen:1.d20261130#air': true, skills_park_hop: true },
    bestTimes: { honey_run: 58.12, red_mesa: 71.4, skills_park: 40.1, 'gen:1.d20261130': 63.2 },
    bestScores: { honey_run: 12450, red_mesa: 9800, 'gen:1.d20261130': 5100 },
    bestSplits: { honey_run: [20.1, 41.5], 'gen:1.d20261130': [30.3] },
    seenIntro: true,
    playerName: 'Dusty',
    skillsPark: { learned: { hop: true, pump: true, manual: true }, rewarded: false },
    genTrails: { streak: 4, bestStreak: 9, lastDaily: 20261130, rewardedDaily: 20261130, recent: ['gen:1.d20261130'], endless: { length: 'm', difficulty: 3, style: 'j', theme: 2 } },
    conditions: { picks: { honey_run: '120100' }, random: 'pick', randomPick: '110000' },
    condRecords: { 'honey_run|120100': { t: 61.2, s: 11000, d: 20261128 } },
    levelRecords: {
      normal: { bestTimes: { honey_run: 60.5 }, bestScores: { honey_run: 11800 }, bestSplits: { honey_run: [21, 43] }, cond: { 'red_mesa|110000': { t: 75, s: 9000, d: 20261129 } } },
      expert: { bestTimes: { slate_works: 80.2 }, bestScores: {}, bestSplits: {} },
    },
    levelNudged: true,
    collectedTags: { honey_run_bell_0: true, red_mesa_bell_2: true },
    settings: {
      cameraMode: 'chase',
      postFx: false,
      ghost: false,
      steeringSensitivity: 1.4,
      tiltSteering: true,
      touchControls: 'on',
      fov: 95,
      shadows: false,
      volume: 0.3,
      musicVolume: 0.1,
      soundtrack: 'generated',
      units: 'mph',
      showKeyHints: false,
      miniMap: false,
      difficulty: 'normal',
    },
  };
}

const ghostStore = { honey_run: { time: 58.1, hz: 10, f: [0, 0, 0, 0, 0, 0, 1], sig: 'abc123' }, 'red_mesa@expert': { time: 70, f: [], sig: 'zz' } };
const rivalStore = { list: [{ code: 'AbC_-1', zoneId: 'honey_run', name: 'Pal', time: 60, bikeId: 'camber_ht', date: 1, added: 2 }], sel: { honey_run: 'x' } };
const replays = [
  { id: 'r1', zoneId: 'honey_run', zoneName: 'Honey Run', bikeId: 'camber_ht', frames: [] },
  { id: 'r2', zoneId: 'gen:1.sK7MQXP.m3x0', zoneName: 'Generated', bikeId: 'camber_ht', frames: [] },
  { id: 'r3', zoneId: 'skills_park', zoneName: 'Skills Park', bikeId: 'camber_ht', frames: [] },
  null,
  'junk',
];

function liveStore(): MemStore {
  return new MemStore({ [PROFILE_KEY]: liveProfile(), [GHOSTS_KEY]: ghostStore, [RIVALS_KEY]: rivalStore, [REPLAYS_KEY]: replays });
}

test('a profile saved by the live version keeps what the player owns', () => {
  const store = liveStore();
  const p = loadProfile(store);
  assert.equal(p.mudCoins, 4875);
  assert.deepEqual(p.unlockedBikes, ['camber_ht', 'timber_150', 'kicker_dj']);
  assert.equal(p.selectedBikeId, 'kicker_dj');
  assert.deepEqual(p.upgrades.camber_ht, { fork: 2, shock: 1, tires: 3, brakes: 2 });
  assert.deepEqual(p.upgrades.timber_150, { fork: 3, shock: 3, tires: 2, brakes: 1 });
  assert.deepEqual(p.upgrades.ridge_dh200, { fork: 1, shock: 1, tires: 1, brakes: 1 });
  assert.equal(p.liveries.kicker_dj.pattern, 'camo');
  assert.equal(p.liveries.kicker_dj.primaryColor, '#123456');
  assert.ok(p.liveries.camber_ht && /^#[0-9a-f]{6}$/i.test(p.liveries.camber_ht.primaryColor));
  assert.deepEqual(p.completedChallenges, { honey_run_speed: true, red_mesa_air: true, 'gen:1.d20261130#air': true, skills_park_hop: true });
  assert.deepEqual(p.collectedTags, { honey_run_bell_0: true, red_mesa_bell_2: true });
  assert.equal(p.seenIntro, true);
  assert.equal(p.playerName, 'Dusty');
  assert.deepEqual(p.skillsPark, { learned: { hop: true, pump: true, manual: true }, rewarded: false });
  assert.equal(p.genTrails?.streak, 4);
  assert.equal(p.genTrails?.bestStreak, 9);
  assert.deepEqual(p.conditions, { picks: { honey_run: '120100' }, random: 'pick', randomPick: '110000' });
  assert.equal(p.levelNudged, true);
  assert.deepEqual(p.settings, liveProfile().settings);
});

test('a profile saved by the live version loses every record of a ride on the old trails', () => {
  const store = liveStore();
  const p = loadProfile(store);
  assert.deepEqual(p.bestTimes, {});
  assert.deepEqual(p.bestScores, {});
  assert.deepEqual(p.bestSplits, {});
  assert.equal(p.levelRecords, undefined);
  assert.equal(p.condRecords, undefined);
  assert.equal(p.dataEpoch, DATA_EPOCH);
  assert.equal(p.rebuildNotice, true);
  // own ghosts and rival ghosts are gone; replays of rebuilt trails are gone, generated ones stay
  assert.equal(store.map.has(GHOSTS_KEY), false);
  assert.equal(store.map.has(RIVALS_KEY), false);
  assert.deepEqual((store.json(REPLAYS_KEY) as { id: string }[]).map((r) => r.id), ['r2']);
  // and the migrated profile was written back, so it never runs again
  const saved = store.json(PROFILE_KEY) as Record<string, unknown>;
  assert.equal(saved.dataEpoch, DATA_EPOCH);
  assert.deepEqual(saved.bestTimes, {});
  assert.equal(saved.mudCoins, 4875);
});

test('the migration runs once: a second load changes nothing and keeps new records', () => {
  const store = liveStore();
  const first = loadProfile(store);
  // the player rides the new trails and sees the notice
  first.bestTimes.honey_run = 101.5;
  first.mudCoins += 40;
  clearRebuildNotice(first);
  store.setItem(PROFILE_KEY, JSON.stringify(first));
  store.setItem(GHOSTS_KEY, JSON.stringify({ honey_run: { time: 101.5, f: [], sig: 'new' } }));
  const writes = store.writes;
  const second = loadProfile(store);
  assert.equal(second.bestTimes.honey_run, 101.5);
  assert.equal(second.mudCoins, 4915);
  assert.equal(second.rebuildNotice, undefined);
  assert.ok(store.map.has(GHOSTS_KEY), 'new ghosts survive a reload');
  assert.equal(store.writes, writes, 'nothing is written on a normal load');
});

test('migrating twice gives the same profile (idempotent)', () => {
  const fresh = createDefaultProfile();
  const once = migrateProfile(JSON.parse(JSON.stringify({ ...fresh, ...liveProfile() })), createDefaultProfile());
  const twice = migrateProfile(JSON.parse(JSON.stringify(once)), createDefaultProfile());
  assert.deepEqual(twice, once);
  assert.equal(needsMigration(once), false);
  assert.equal(needsMigration(liveProfile()), true);
});

test('the notice stays until dismissed, then never comes back', () => {
  const store = liveStore();
  const p = loadProfile(store);
  assert.equal(p.rebuildNotice, true);
  assert.equal(loadProfile(store).rebuildNotice, true, 'not dismissed yet: shown again on reload');
  clearRebuildNotice(p);
  store.setItem(PROFILE_KEY, JSON.stringify(p));
  assert.equal(loadProfile(store).rebuildNotice, undefined);
});

test('a brand-new player sees no notice and nothing is written', () => {
  const store = new MemStore();
  const p = loadProfile(store);
  assert.equal(p.rebuildNotice, undefined);
  assert.equal(p.dataEpoch, DATA_EPOCH);
  assert.equal(p.mudCoins, 250);
  assert.equal(store.writes, 0);
});

test('a profile from a future version is left alone', () => {
  const future = { ...liveProfile(), dataEpoch: DATA_EPOCH + 1 };
  const store = new MemStore({ [PROFILE_KEY]: future, [GHOSTS_KEY]: ghostStore });
  const p = loadProfile(store);
  assert.equal(p.bestTimes.honey_run, 58.12);
  assert.equal(p.rebuildNotice, undefined);
  assert.ok(store.map.has(GHOSTS_KEY));
});

test('a v2 profile (before the v3 key) keeps credits, bikes and upgrades and shows the notice', () => {
  const store = new MemStore({
    [LEGACY_PROFILE_KEY]: { mudCoins: 900, unlockedBikes: ['camber_ht', 'enduro_170', 'old_bike'], selectedBikeId: 'enduro_170', upgrades: { enduro_170: { fork: 3, shock: 2, tires: 2, brakes: 2 } }, bestTimes: { honey_run: 30 } },
    [GHOSTS_KEY]: ghostStore,
  });
  const p = loadProfile(store);
  assert.equal(p.mudCoins, 900);
  assert.deepEqual(p.unlockedBikes, ['camber_ht', 'enduro_170']);
  assert.equal(p.selectedBikeId, 'enduro_170');
  assert.deepEqual(p.upgrades.enduro_170, { fork: 3, shock: 2, tires: 2, brakes: 2 });
  assert.deepEqual(p.bestTimes, {});
  assert.equal(p.rebuildNotice, true);
  assert.equal(store.map.has(GHOSTS_KEY), false);
  assert.equal((store.json(PROFILE_KEY) as { dataEpoch: number }).dataEpoch, DATA_EPOCH);
});

test('odd old data is repaired, never trusted, never thrown', () => {
  const odd = {
    mudCoins: '1200',
    selectedBikeId: 42,
    unlockedBikes: ['timber_150', 7, 'nope', 'timber_150'],
    upgrades: { timber_150: { fork: 9, shock: -3, tires: 'x', brakes: 2.4 }, camber_ht: null },
    liveries: { timber_150: { primaryColor: 'red', accentColor: '#00ff00', pattern: 'plaid' } },
    completedChallenges: { a: true, b: false, c: 'yes', __proto__x: true },
    collectedTags: ['not', 'a', 'map'],
    bestTimes: 'fast',
    bestScores: null,
    bestSplits: { honey_run: 'nope' },
    levelRecords: 12,
    condRecords: [1, 2],
    settings: { fov: 90 },
    seenIntro: 1,
  };
  const store = new MemStore({ [PROFILE_KEY]: odd, [REPLAYS_KEY]: '{not json', [GHOSTS_KEY]: '][', [RIVALS_KEY]: 'null' });
  const p = loadProfile(store);
  assert.equal(p.mudCoins, 1200);
  assert.deepEqual(p.unlockedBikes, ['timber_150']);
  assert.equal(p.selectedBikeId, 'timber_150');
  assert.deepEqual(p.upgrades.timber_150, { fork: 3, shock: 1, tires: 1, brakes: 2 });
  assert.deepEqual(p.upgrades.camber_ht, { fork: 1, shock: 1, tires: 1, brakes: 1 });
  assert.equal(p.liveries.timber_150.accentColor, '#00ff00');
  assert.match(p.liveries.timber_150.primaryColor, /^#[0-9a-fA-F]{6}$/);
  assert.notEqual(p.liveries.timber_150.pattern, 'plaid');
  assert.deepEqual(p.completedChallenges, { a: true, __proto__x: true });
  assert.deepEqual(p.collectedTags, {});
  assert.deepEqual(p.bestTimes, {});
  assert.equal(p.settings.fov, 90);
  assert.equal(p.settings.cameraMode, 'first_person');
  assert.equal(p.seenIntro, true);
  assert.equal(p.rebuildNotice, true);
  assert.equal(store.map.has(REPLAYS_KEY), false, 'unreadable replays are cleared');
  assert.equal(store.map.has(GHOSTS_KEY), false);
});

test('negative, huge or missing credits fall back safely', () => {
  for (const [coins, want] of [
    [-50, 250],
    [Number.NaN, 250],
    [1e15, 1e9],
    [undefined, 250],
    [123.9, 123],
  ] as const) {
    const p = migrateProfile({ ...createDefaultProfile(), mudCoins: coins as number }, createDefaultProfile());
    assert.equal(p.mudCoins, want, `coins ${coins}`);
  }
});

test('every odd top-level shape loads without throwing', () => {
  const shapes: unknown[] = ['null', '[]', '"text"', '42', 'true', '{', '{"settings":null}', '{"upgrades":[1,2]}', '{"liveries":"x","unlockedBikes":{}}', JSON.stringify({ dataEpoch: 'two' }), JSON.stringify({ dataEpoch: null, mudCoins: {} })];
  for (const raw of shapes) {
    const store = new MemStore({ [PROFILE_KEY]: raw as string });
    const p = loadProfile(store);
    assert.ok(p && typeof p === 'object', `shape ${raw}`);
    assert.ok(Number.isFinite(p.mudCoins) && p.mudCoins >= 0, `coins for ${raw}`);
    assert.ok(p.unlockedBikes.includes(p.selectedBikeId), `bike for ${raw}`);
    assert.ok(p.settings && typeof p.settings === 'object', `settings for ${raw}`);
  }
});

test('blocked or full storage never throws: the migration simply runs again next time', () => {
  const full = new MemStore({ [PROFILE_KEY]: liveProfile(), [GHOSTS_KEY]: ghostStore }, true);
  const p = loadProfile(full);
  assert.equal(p.mudCoins, 4875);
  assert.deepEqual(p.bestTimes, {});
  assert.equal(p.rebuildNotice, true);
  assert.equal(needsMigration(full.json(PROFILE_KEY)), true, 'still old on disk');
  const blocked = new MemStore({}, false, true);
  const q = loadProfile(blocked);
  assert.equal(q.mudCoins, 250);
});

test('replay filter keeps only generated trails', () => {
  assert.deepEqual(migrateReplays(null), []);
  assert.deepEqual(migrateReplays({ zoneId: 'gen:1.x' }), []);
  assert.deepEqual(
    (migrateReplays(replays) as { id: string }[]).map((r) => r.id),
    ['r2']
  );
});

// ------------------------------------------------------------- epoch 2 -> 3: the singletrack rebuild

/** A profile saved after the overhaul (epoch 2), with records on rebuilt and untouched trails. */
function epoch2Profile(): Record<string, unknown> {
  return {
    dataEpoch: 2,
    mudCoins: 3100,
    bestTimes: { honey_run: 101.2, slate_works: 82.4, mossback: 99.9, red_mesa: 80.1 },
    bestScores: { honey_run: 5200, whiteout: 4100 },
    bestSplits: { first_light: [30, 61, 95], tinderbox: [20, 40] },
    condRecords: { 'whiteout|120000': { t: 95, s: 3000, d: 1 }, 'headland|110000': { t: 88, s: 2500, d: 1 } },
    levelRecords: {
      expert: {
        bestTimes: { mossback: 97, night_shift: 74.5 },
        bestScores: { first_light: 7000, honey_run: 6100 },
        bestSplits: { slate_works: [20, 44] },
        cond: { 'first_light|110000': { t: 130, s: 1, d: 1 }, 'red_mesa|120000': { t: 81, s: 1, d: 1 } },
      },
    },
    completedChallenges: { sw_9: true },
    collectedTags: { mossback_bell_0: true },
  };
}

test('epoch 2 -> 3: only the four rebuilt trails lose their records, with the singletrack notice', () => {
  const ghosts = { slate_works: { time: 82.4, hz: 10, f: [], sig: 'old' }, honey_run: { time: 101.2, hz: 10, f: [], sig: 'h' } };
  const store = new MemStore({ [PROFILE_KEY]: epoch2Profile(), [GHOSTS_KEY]: ghosts, [RIVALS_KEY]: ['code'] });
  const p = loadProfile(store);
  assert.deepEqual(p.bestTimes, { honey_run: 101.2, red_mesa: 80.1 });
  assert.deepEqual(p.bestScores, { honey_run: 5200 });
  assert.deepEqual(p.bestSplits, { tinderbox: [20, 40] });
  assert.deepEqual(Object.keys(p.condRecords ?? {}), ['headland|110000']);
  const ex = p.levelRecords!.expert!;
  assert.deepEqual(ex.bestTimes, { night_shift: 74.5 });
  assert.deepEqual(ex.bestScores, { honey_run: 6100 });
  assert.deepEqual(ex.bestSplits, {});
  assert.deepEqual(Object.keys(ex.cond ?? {}), ['red_mesa|120000']);
  assert.equal(p.mudCoins, 3100);
  assert.equal(p.completedChallenges.sw_9, true, 'tasks already paid stay done');
  assert.equal(p.collectedTags.mossback_bell_0, true);
  assert.equal(p.rebuildNotice, 'singletrack');
  assert.equal(p.dataEpoch, DATA_EPOCH);
  // Ghost and rival stores are left alone: each ghost is checked against the layout when used.
  assert.deepEqual(store.json(GHOSTS_KEY), ghosts);
  assert.ok(store.map.has(RIVALS_KEY));
  assert.equal((store.json(PROFILE_KEY) as { dataEpoch: number }).dataEpoch, DATA_EPOCH, 'written back once');
  const writes = store.writes;
  assert.equal(loadProfile(store).rebuildNotice, 'singletrack');
  assert.equal(store.writes, writes, 'a second load changes nothing');
});

test('epoch 2 -> 3: a player with no records on the rebuilt trails sees no notice', () => {
  const store = new MemStore({ [PROFILE_KEY]: { dataEpoch: 2, bestTimes: { honey_run: 100 }, bestScores: {}, bestSplits: {} } });
  const p = loadProfile(store);
  assert.deepEqual(p.bestTimes, { honey_run: 100 });
  assert.equal(p.rebuildNotice, undefined);
  assert.equal(p.dataEpoch, DATA_EPOCH);
});

test('epoch 2 -> 3: an overhaul notice not yet dismissed is kept (it says more)', () => {
  const store = new MemStore({ [PROFILE_KEY]: { ...epoch2Profile(), rebuildNotice: true } });
  const p = loadProfile(store);
  assert.equal(p.rebuildNotice, true);
  assert.equal(p.bestTimes.slate_works, undefined);
});

test('the rebuilt list names real built-in trails', () => {
  assert.deepEqual([...SINGLETRACK_REBUILT].sort(), ['first_light', 'mossback', 'slate_works', 'whiteout']);
});

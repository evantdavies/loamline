// Rider levels (Easy / Normal / Expert): records cover-down, old saves, untrusted input, link format 4.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { beforeEach, test } from 'node:test';

class MemStorage {
  public data = new Map<string, string>();
  public quota = 50_000_000;
  getItem(k: string): string | null {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    let used = 0;
    for (const [kk, vv] of this.data) if (kk !== k) used += kk.length + vv.length;
    if (used + k.length + v.length > this.quota) {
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
const store = new MemStorage();
(globalThis as unknown as { localStorage: MemStorage }).localStorage = store;

const D = await import('../../src/physics/Difficulty');
const S = await import('../../src/data/storage');
const LR = await import('../../src/data/levelRecords');
const LS = await import('../../src/ui/levelsStore');
const G = await import('../../src/engine/Ghost');
const R = await import('../../src/share/rivals');
const C = await import('../../src/ui/conditionsStore');
const codec = await import('../../src/share/codec');
const { parseRoom } = await import('../../src/net/protocol');
const { NET_PROTOCOL } = await import('../../src/net/types');
const UI = await import('../../src/ui/LevelsUI');
const { pruneGenRecords } = await import('../../src/ui/trailsStore');
const { dailyZoneId } = await import('../../src/world/TrailGen');
type PlayerProfile = import('../../src/types').PlayerProfile;
type ReplayFrame = import('../../src/types').ReplayFrame;

const PROFILE_KEY = 'loamline_profile_v3';
const GHOST_KEY = 'loamline_ghosts_v1';
const RIVAL_KEY = 'loamline_rivals_v1';
const REPLAYS_KEY = 'loamline_replays_v2';

const frames = (seconds: number, seed = 0): ReplayFrame[] =>
  Array.from({ length: Math.round(seconds * 20) }, (_, i) => ({
    t: i * 0.05, x: i * 0.71 + seed, y: 100 - i * 0.05, z: i * 0.37, yaw: (i % 60) / 20, pitch: 0.05, roll: -0.03,
    steer: 0, lean: 0, fc: 0, rc: 0, ws: 0, bs: 0, whip: 0, tt: 0, crouch: 0, spd: 10, gnd: i % 9 !== 0, crash: false, pm: 0,
  }));

beforeEach(() => {
  store.clear();
  store.quota = 50_000_000;
});

const fresh = (): PlayerProfile => S.createDefaultProfile();

// ------------------------------------------------------------------ the rule

test('levels: order, cover-down rule, cleaning', () => {
  assert.deepEqual([...D.DIFFICULTIES], ['easy', 'normal', 'expert']);
  assert.deepEqual(D.levelsCoveredBy('easy'), ['easy']);
  assert.deepEqual(D.levelsCoveredBy('normal'), ['easy', 'normal']);
  assert.deepEqual(D.levelsCoveredBy('expert'), ['easy', 'normal', 'expert']);
  for (const bad of [undefined, null, '', 'EASY', 'hard', 0, 1, {}, [], 'expert ', '__proto__', NaN]) assert.equal(D.cleanDifficulty(bad), 'easy', String(bad));
  // Medal times at a level come from the trail's own (numbers not pinned: they are being tuned).
  const m = { gold: 50, silver: 60, bronze: 70 };
  assert.deepEqual(D.medalTimesFor(m, 'easy'), m);
  for (const lv of ['normal', 'expert'] as const) assert.deepEqual(LS.medalTimesAt('honey_run', lv), D.medalTimesFor(LS.medalTimesAt('honey_run', 'easy'), lv));
  const g = LS.medalTimesAt('honey_run', 'expert').gold;
  assert.equal(LS.medalAt('honey_run', g, 'expert'), 'gold');
  assert.equal(LS.medalAt('honey_run', undefined, 'expert'), null);
});

test('records: a run counts for its level and every easier one, never a harder one', () => {
  const p = fresh();
  // Expert run: all three levels get it, with a ghost each.
  let r = LS.recordLevelFinish(p, 'honey_run', 'expert', 70.123, [20, 40], 5000, frames(70));
  assert.equal(r.newRecord, true);
  assert.deepEqual(r.records, ['easy', 'normal', 'expert']);
  assert.deepEqual(r.ghosts, ['easy', 'normal', 'expert']);
  for (const lv of D.DIFFICULTIES) {
    assert.equal(LR.levelBest(p, 'honey_run', lv), 70.12);
    assert.deepEqual(LS.splitsAt(p, 'honey_run', lv), [20, 40]);
    assert.equal(LR.levelBestScore(p, 'honey_run', lv), 5000);
    assert.equal(G.loadOwnGhost('honey_run', lv)!.time, 70.123);
  }
  assert.equal(p.bestTimes.honey_run, 70.12, 'Easy is the profile’s own table');
  // Normal run, faster: Easy and Normal update, Expert does not.
  r = LS.recordLevelFinish(p, 'honey_run', 'normal', 65, [18, 36], 4000, frames(65, 1));
  assert.equal(r.newRecord, true);
  assert.deepEqual(r.records, ['easy', 'normal']);
  assert.equal(LR.levelBest(p, 'honey_run', 'easy'), 65);
  assert.equal(LR.levelBest(p, 'honey_run', 'normal'), 65);
  assert.equal(LR.levelBest(p, 'honey_run', 'expert'), 70.12);
  assert.equal(G.loadOwnGhost('honey_run', 'expert')!.time, 70.123);
  assert.equal(LR.levelBestScore(p, 'honey_run', 'easy'), 5000, 'a lower score never replaces a higher one');
  // Easy run, fastest: Easy only.
  r = LS.recordLevelFinish(p, 'honey_run', 'easy', 60, [15, 30], 9000, frames(60, 2));
  assert.deepEqual(r.records, ['easy']);
  assert.equal(LR.levelBest(p, 'honey_run', 'normal'), 65);
  assert.equal(LR.levelBestScore(p, 'honey_run', 'normal'), 5000, 'the Expert run’s score counted for Normal too');
  // Slower Expert run: no record anywhere; "new record" refers to the level ridden.
  r = LS.recordLevelFinish(p, 'honey_run', 'expert', 80, [25, 50], 100, frames(80, 3));
  assert.equal(r.newRecord, false);
  assert.deepEqual(r.records, []);
  assert.equal(LR.levelBest(p, 'honey_run', 'expert'), 70.12);
  // No stored ghost at a level (a layout change dropped it): this run becomes that level's ghost.
  G.dropOwnGhost('honey_run', 'normal');
  r = LS.recordLevelFinish(p, 'honey_run', 'expert', 75, [22, 44], 100, frames(75, 4));
  assert.deepEqual(r.ghosts, ['normal']);
  assert.equal(G.loadOwnGhost('honey_run', 'normal')!.time, 75);
  assert.equal(LR.levelBest(p, 'honey_run', 'normal'), 65, 'the best time stays');
  // Invariant: easier levels are never slower than harder ones.
  assert.ok(LR.levelBest(p, 'honey_run', 'easy')! <= LR.levelBest(p, 'honey_run', 'normal')!);
  assert.ok(LR.levelBest(p, 'honey_run', 'normal')! <= LR.levelBest(p, 'honey_run', 'expert')!);
});

test('records: an Easy-only player’s profile and ghost store come out exactly as before levels', () => {
  const p = fresh();
  LS.recordLevelFinish(p, 'red_mesa', 'easy', 61.5, [30], 1200, frames(61));
  LS.recordLevelFinish(p, 'red_mesa', 'easy', 63, [31], 1500, frames(63));
  assert.equal(p.levelRecords, undefined, 'no level tables appear');
  assert.deepEqual(p.bestTimes, { red_mesa: 61.5 });
  assert.deepEqual(p.bestScores, { red_mesa: 1500 });
  assert.deepEqual(p.bestSplits, { red_mesa: [30] });
  assert.deepEqual(Object.keys(JSON.parse(store.getItem(GHOST_KEY)!)), ['red_mesa'], 'ghost stored under the bare trail id');
});

test('ride level: setting, session (links, rivals), skills park', () => {
  const p = fresh();
  assert.equal(LS.selectedLevel(p), 'easy');
  assert.equal(LS.rideLevel(p, 'honey_run'), 'easy');
  LS.setSelectedLevel(p, 'expert');
  assert.equal(p.settings.difficulty, 'expert');
  assert.equal(LS.rideLevel(p, 'honey_run'), 'expert');
  assert.equal(LS.rideLevel(p, 'skills_park'), 'easy', 'the skills park always rides Easy');
  LS.setSessionLevel('honey_run', 'normal');
  assert.equal(LS.rideLevel(p, 'honey_run'), 'normal', 'a rival or link sets its trail’s level');
  assert.equal(LS.rideLevel(p, 'red_mesa'), 'expert');
  LS.setSessionLevel('red_mesa', 'bogus');
  assert.equal(LS.rideLevel(p, 'red_mesa'), 'easy', 'an unreadable session level is Easy');
  LS.clearSessionLevel('red_mesa');
  assert.equal(LS.rideLevel(p, 'red_mesa'), 'expert');
  LS.setSelectedLevel(p, 'normal');
  assert.equal(LS.sessionLevel('honey_run'), undefined, 'an explicit pick clears session levels');
  assert.equal(LS.setSelectedLevel(p, 'nonsense'), 'easy');
  p.settings.difficulty = 'garbage' as never;
  assert.equal(LS.selectedLevel(p), 'easy');
});

// ------------------------------------------------------------------ old saves

test('old saves: a profile from before levels loads unchanged and reads as Easy', () => {
  // Marked as already past the trail-rebuild migration (src/data/migration.ts), which would otherwise
  // clear its times: this test is about levels, the migration has its own tests in tests/migration.
  const old = {
    dataEpoch: 2,
    mudCoins: 812,
    selectedBikeId: 'camber_ht',
    unlockedBikes: ['camber_ht'],
    upgrades: { camber_ht: { fork: 2, shock: 1, tires: 1, brakes: 3 } },
    liveries: {},
    completedChallenges: { honey_run_t1: true },
    bestTimes: { honey_run: 58.2, 'gen:1.d20261201': 91 },
    bestScores: { honey_run: 4400 },
    bestSplits: { honey_run: [12, 30, 44] },
    collectedTags: {},
    condRecords: { 'honey_run|120000': { t: 66, s: 10, d: 5 } },
    settings: { cameraMode: 'chase', postFx: false, ghost: true, steeringSensitivity: 1.2, tiltSteering: false, touchControls: 'auto', fov: 80, shadows: true, volume: 0.4, units: 'mph', showKeyHints: false },
  };
  store.setItem(PROFILE_KEY, JSON.stringify(old));
  const p = S.loadProfile();
  assert.equal(p.settings.difficulty, undefined, 'no level written into an old profile');
  assert.equal(LS.selectedLevel(p), 'easy');
  assert.deepEqual(p.bestTimes, old.bestTimes);
  assert.deepEqual(p.bestScores, old.bestScores);
  assert.deepEqual(p.bestSplits, old.bestSplits);
  assert.equal(p.mudCoins, 812);
  assert.equal(p.settings.units, 'mph');
  assert.equal(p.levelRecords, undefined);
  assert.equal(LR.levelBest(p, 'honey_run', 'easy'), 58.2);
  assert.equal(LR.levelBest(p, 'honey_run', 'normal'), undefined);
  // Old condition records are Easy's.
  assert.equal(C.condRecord(p, 'honey_run', '120000')!.t, 66);
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'easy')!.t, 66);
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'normal'), null);
  // Saving and loading again changes nothing.
  S.saveProfile(p);
  const again = S.loadProfile();
  assert.deepEqual(again.bestTimes, old.bestTimes);
  assert.deepEqual(again.condRecords, old.condRecords);
  // The same save from before the trail rebuild: times reset, credits and settings kept, still Easy.
  const { dataEpoch: _e, ...preRebuild } = old;
  store.setItem(PROFILE_KEY, JSON.stringify(preRebuild));
  const migrated = S.loadProfile();
  assert.deepEqual(migrated.bestTimes, {});
  assert.equal(migrated.mudCoins, 812);
  assert.equal(migrated.settings.units, 'mph');
  assert.equal(LS.selectedLevel(migrated), 'easy');
});

test('old saves: ghosts, rivals and replays from before levels are Easy', () => {
  const f = Array(14).fill(1);
  store.setItem(GHOST_KEY, JSON.stringify({ honey_run: { time: 70, hz: 10, f, sig: 'a1' }, 'gen:1.x': { time: 80, hz: 10, f, at: 5 } }));
  assert.equal(G.loadOwnGhost('honey_run')!.time, 70);
  assert.equal(G.loadOwnGhost('honey_run', 'easy')!.time, 70);
  assert.equal(G.loadOwnGhost('honey_run', 'normal'), null);
  assert.equal(G.loadMatchingGhost('honey_run', 'a1')!.time, 70, 'signature matching still works');
  store.setItem(RIVAL_KEY, JSON.stringify({ list: [{ zoneId: 'red_mesa', name: 'Old', time: 61, bikeId: 'camber_ht', date: 0, added: 1, code: 'AbC-_123' }], sel: {} }));
  const rv = R.listRivals('red_mesa');
  assert.equal(rv.length, 1);
  assert.equal(rv[0].level, undefined);
  assert.equal(D.cleanDifficulty(rv[0].level), 'easy');
  store.setItem(REPLAYS_KEY, JSON.stringify([{ id: 'r1', zoneId: 'honey_run', zoneName: 'Honey Run', bikeId: 'camber_ht', livery: {}, dateStr: 'x', duration: 3, score: 1, finished: true, frames: [] }]));
  const reps = S.loadReplays();
  assert.equal(reps.length, 1);
  assert.equal(UI.levelTagHtml(reps[0].level), '', 'no tag for an Easy replay');
});

test('condition records: per level, cover-down, existing entries kept, cap respected', () => {
  const p = fresh();
  p.condRecords = { 'honey_run|120000': { t: 66, s: 10, d: 5 } };
  // A Normal run in the wet: Easy (better existing record kept) and Normal (new), not Expert.
  const r = C.recordConditionFinish(p, 'honey_run', '120000', 70, 300, 1000, 'normal');
  assert.equal(r.newBest, true, 'new best at the level ridden');
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'easy')!.t, 66);
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'easy')!.s, 300, 'score still counts down');
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'normal')!.t, 70);
  assert.equal(C.condRecord(p, 'honey_run', '120000', 'expert'), null);
  // An Expert run faster than everything: all three.
  C.recordConditionFinish(p, 'honey_run', '120000', 60, 10, 2000, 'expert');
  for (const lv of D.DIFFICULTIES) assert.equal(C.condRecord(p, 'honey_run', '120000', lv)!.t, 60);
  // Default (no level) is Easy, exactly as before levels.
  const p2 = fresh();
  C.recordConditionFinish(p2, 'red_mesa', '120000', 50, 1, 1);
  assert.equal(p2.levelRecords, undefined);
  assert.equal(C.condRecord(p2, 'red_mesa', '120000')!.t, 50);
  // The cap holds per level.
  for (let i = 0; i < C.MAX_COND_RECORDS + 15; i++) C.recordConditionFinish(p, `gen:1.t${i}` as never, '120000', 50, 1, 3000 + i, 'expert');
  for (const lv of D.DIFFICULTIES) assert.ok(C.condRecordsFor(p, 'honey_run', lv).length <= 1);
  assert.equal(Object.keys(p.condRecords!).length, C.MAX_COND_RECORDS);
  assert.equal(Object.keys(p.levelRecords!.expert!.cond!).length, C.MAX_COND_RECORDS);
});

test('generated trails: level records are pruned with the trail’s other records', () => {
  const p = fresh();
  const keep = dailyZoneId(Date.UTC(2026, 11, 1, 12));
  const gone = dailyZoneId(Date.UTC(2026, 11, 2, 12));
  p.genTrails = { streak: 0, bestStreak: 0, lastDaily: 0, rewardedDaily: 0, recent: [keep] };
  LS.recordLevelFinish(p, keep, 'expert', 50, [], 1, frames(50));
  LS.recordLevelFinish(p, gone, 'normal', 50, [], 1, frames(50, 1));
  pruneGenRecords(p);
  assert.equal(LR.levelBest(p, keep, 'expert'), 50);
  assert.equal(LR.levelBest(p, keep, 'easy'), 50);
  assert.equal(LR.levelBest(p, gone, 'normal'), undefined);
  assert.equal(LR.levelBest(p, gone, 'easy'), undefined);
});

// ------------------------------------------------------------------ untrusted input

test('untrusted: settings and level records in storage never throw and are cleaned', () => {
  const junkRecords: unknown[] = [
    null, 5, 'x', [], [1, 2], { normal: 5 }, { normal: [] }, { expert: { bestTimes: 'no' } },
    { normal: { bestTimes: { honey_run: -1, red_mesa: Infinity, mossback: '50', headland: 55 }, bestScores: { a: NaN, b: 12.6 }, bestSplits: { a: [1, 'x'], b: [1, 2], c: 'no', d: Array(500).fill(1) }, cond: { 'honey_run|120000': { t: 'x' }, 'honey_run|110000': { t: 40, s: -5, d: 'x' }, nobar: { t: 3 } } } },
    { __proto__: { normal: 1 } }, { normal: { bestTimes: { ['x'.repeat(5000)]: 50 } } }, { hard: {} },
  ];
  for (const j of junkRecords) {
    store.setItem(PROFILE_KEY, JSON.stringify({ dataEpoch: 2, bestTimes: { honey_run: 50 }, settings: { difficulty: 'hard' }, levelRecords: j }));
    const p = S.loadProfile();
    assert.equal(p.bestTimes.honey_run, 50);
    assert.equal(p.settings.difficulty, 'easy');
    for (const lv of D.DIFFICULTIES) {
      const b = LR.levelBest(p, 'honey_run', lv);
      assert.ok(b === undefined || (Number.isFinite(b) && b > 0));
    }
  }
  store.setItem(PROFILE_KEY, JSON.stringify({ dataEpoch: 2, levelRecords: junkRecords[8] }));
  const p = S.loadProfile();
  const n = p.levelRecords!.normal!;
  assert.deepEqual(n.bestTimes, { headland: 55 });
  assert.deepEqual(n.bestScores, { b: 13 });
  assert.deepEqual(n.bestSplits, { b: [1, 2] });
  assert.deepEqual(Object.keys(n.cond!), ['honey_run|110000']);
  assert.equal(n.cond!['honey_run|110000'].s, 0);
  for (const bad of [42, null, { a: 1 }, 'EXPERT', ['normal']]) {
    store.setItem(PROFILE_KEY, JSON.stringify({ settings: { difficulty: bad } }));
    assert.equal(LS.selectedLevel(S.loadProfile()), 'easy');
  }
  store.setItem(PROFILE_KEY, JSON.stringify({ settings: { difficulty: 'expert' } }));
  assert.equal(LS.selectedLevel(S.loadProfile()), 'expert');
  // Unreadable JSON: the default profile, as before.
  store.setItem(PROFILE_KEY, '{not json');
  assert.equal(LS.selectedLevel(S.loadProfile()), 'easy');
});

test('untrusted: rival and replay levels; the level tag never lets text through', () => {
  store.setItem(RIVAL_KEY, JSON.stringify({ list: [
    { zoneId: 'red_mesa', name: 'A', time: 61, bikeId: 'camber_ht', date: 0, added: 3, code: 'aaaa1', level: 'expert' },
    { zoneId: 'red_mesa', name: 'B', time: 62, bikeId: 'camber_ht', date: 0, added: 2, code: 'aaaa2', level: '<img src=x>' },
    { zoneId: 'red_mesa', name: 'C', time: 63, bikeId: 'camber_ht', date: 0, added: 1, code: 'aaaa3', level: 'easy' },
    { zoneId: 'red_mesa', name: 'D', time: 64, bikeId: 'camber_ht', date: 0, added: 0, code: 'aaaa4', level: { x: 1 } },
  ], sel: {} }));
  const byName = new Map(R.listRivals('red_mesa').map((r) => [r.name, r.level]));
  assert.equal(byName.get('A'), 'expert');
  assert.equal(byName.get('B'), undefined);
  assert.equal(byName.get('C'), undefined, 'Easy is stored as absent');
  assert.equal(byName.get('D'), undefined);
  for (const bad of ['<script>', 'Expert', 3, null, undefined, {}, 'easy']) assert.equal(UI.levelTagHtml(bad), '');
  assert.match(UI.levelTagHtml('normal'), /lvl-normal[^>]*>Normal</);
  assert.equal(UI.levelNoteHtml('<b>'), '');
  store.setItem(REPLAYS_KEY, JSON.stringify([{ id: 'r', level: '"><script>', frames: [] }]));
  assert.equal(UI.levelTagHtml(S.loadReplays()[0].level), '');
});

test('untrusted: a room snapshot reads any level value safely', () => {
  const base = { t: 'room', v: NET_PROTOCOL, e: 1, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [{ i: 'p1', n: 'Ann', b: 'camber_ht', u: [1, 1, 1, 1], l: ['#111111', '#222222', '#333333', '#444444', 'solid'], rd: 0, s: -1, g: 0, f: null, c: 0, rt: 0, lf: 0, pg: 0 }] };
  assert.equal(parseRoom(base)!.dl, 'easy');
  assert.equal(parseRoom({ ...base, dl: 'normal' })!.dl, 'normal');
  for (const bad of ['', 'x', 7, null, [], { toString: 1 }, 'EXPERT']) assert.equal(parseRoom({ ...base, dl: bad })!.dl, 'easy');
});

// ------------------------------------------------------------------ links

/** A fixed synthetic run (no physics), so its encoding can be pinned. */
function pinnedRun(): import('../../src/share/codec').SharedRun {
  const f: number[] = [];
  for (let i = 0; i < 300; i++) f.push(Math.round(i * 0.9 * 100) / 100, Math.round((200 - i * 0.12) * 100) / 100, Math.round(i * 0.4 * 100) / 100, Math.round(((i % 50) / 10 - 2.5) * 100) / 100, 0.05, -0.02, i % 7 === 0 ? 0 : 1);
  return { zoneId: 'honey_run', sig: 'k3x9a', time: 29.9, score: 4321, name: 'Pinned', bikeId: 'camber_ht', upgrades: { fork: 2, shock: 1, tires: 3, brakes: 2 }, livery: { primaryColor: '#c2452d', accentColor: '#f4f1ea', forkColor: '#1b1d21', rimColor: '#1b1d21', pattern: 'stripes' }, date: Date.UTC(2026, 10, 20), hz: 10, f };
}
const sha = (s: string): string => createHash('sha256').update(s).digest('hex');
const NOW = Date.UTC(2026, 11, 4);

test('links: Easy runs encode byte for byte as before levels (hashes taken with the pre-level codec)', async () => {
  const run = pinnedRun();
  for (const level of [undefined, 'easy'] as const) {
    assert.equal(sha(await codec.encodeRun({ ...run, level }, { compress: false })), 'bd3ec0a8fb18c27fe0cd43425e8ca6c0f059b2e31292faa6ea0b45898bfc552c', 'standard: version 2');
    assert.equal(sha(await codec.encodeRun({ ...run, level, cond: '122200' }, { compress: false })), '1a9c254097f85dcfe9bfc21f7000fab1ca3758eecad68efee7d332adc376aa74', 'wet: version 3');
  }
});

test('links: format 4 round trip; formats 1 to 3 decode as Easy; junk never throws', async () => {
  const run = pinnedRun();
  for (const level of ['normal', 'expert'] as const) {
    for (const cond of ['100000', '122200']) {
      for (const compress of [false, true]) {
        const code = await codec.encodeRun({ ...run, level, cond }, { compress });
        assert.equal(codec.fromBase64Url(code)![0] >> 1, 4);
        const d = await codec.decodeRun(code, NOW);
        assert.ok(d.ok, d.ok ? '' : d.reason);
        if (d.ok) {
          assert.equal(d.run.level, level);
          assert.equal(d.run.cond, cond);
          assert.equal(d.run.time, run.time);
          assert.equal(d.run.f.length, run.f.length);
        }
      }
    }
  }
  for (const version of [1, 2, 3]) {
    const d = await codec.decodeRun(await codec.encodeRun(run, { version, compress: false }), NOW);
    assert.ok(d.ok && d.run.level === undefined, `v${version} is Easy`);
  }
  // A format-4 code with its level byte flipped to every possible value: only known levels decode.
  const body = codec.packRun({ ...run, level: 'normal' }, 4);
  const v3 = codec.packRun(run, 3);
  let at = 0;
  while (body[at] === v3[at]) at++;
  let accepted = 0;
  for (let b = 0; b < 256; b++) {
    const x = body.slice();
    x[at] = b;
    const len = x.length - 4;
    const crc = codec.crc32(x.subarray(0, len));
    x[len] = crc & 255;
    x[len + 1] = (crc >>> 8) & 255;
    x[len + 2] = (crc >>> 16) & 255;
    x[len + 3] = (crc >>> 24) & 255;
    const res = codec.unpackRun(x, NOW, 4);
    if (res.ok) {
      accepted++;
      assert.ok(res.run.level === undefined || res.run.level === 'normal' || res.run.level === 'expert');
    }
  }
  assert.equal(accepted, 3, 'bytes 0 (Easy), 1 and 2 only');
  // A rival saved from a link remembers its level.
  const code = await codec.encodeRun({ ...run, level: 'expert' }, { compress: false });
  R.addRival({ zoneId: 'honey_run', name: 'Kim', time: run.time, bikeId: run.bikeId, date: run.date, code, level: 'expert' });
  assert.equal(R.listRivals('honey_run')[0].level, 'expert');
});

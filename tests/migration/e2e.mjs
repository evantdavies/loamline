#!/usr/bin/env node
// Headless check of the saved-data migration on a profile as the live (pre-overhaul) version saves it.
//   node tests/migration/e2e.mjs http://127.0.0.1:<port>/ [shots dir]
// Serve a build of the tree first (npx vite build --outDir <dir> && npx vite preview --outDir <dir> --port <port>).
//  1. seed localStorage with realistic old data (profile v3 without a data epoch, own ghosts, rivals,
//     replays of a built-in and a generated trail), load the game;
//  2. the menu shows the "trails rebuilt" notice once; the saved profile keeps credits, bikes,
//     upgrades, paint, settings and tasks and has no times; ghosts and rivals are gone; only the
//     generated trail's replay is left;
//  3. "Got it" clears the notice for good (reload: no notice, nothing else changes);
//  4. an old `gen:1` trail link opens with the one-line "old physics" note;
//  5. a `gen:2` trail loads and the autopilot rides it to the finish;
//  6. the stuck rule: stopped on the trail, the hint comes up, then an automatic rewind (solo, Easy);
//  and no page errors at any point.
import { launch } from '../nav/lib.mjs';

const URL0 = process.argv[2] || 'http://127.0.0.1:5288/';
const SHOTS = process.argv[3] || '';
let failed = 0;
const ok = (cond, what) => {
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${what}`);
  if (!cond) failed++;
};

const oldProfile = {
  mudCoins: 4875,
  selectedBikeId: 'kicker_dj',
  unlockedBikes: ['camber_ht', 'timber_150', 'kicker_dj'],
  upgrades: { camber_ht: { fork: 2, shock: 1, tires: 3, brakes: 2 }, timber_150: { fork: 3, shock: 3, tires: 2, brakes: 1 }, kicker_dj: { fork: 1, shock: 2, tires: 1, brakes: 3 }, enduro_170: { fork: 1, shock: 1, tires: 1, brakes: 1 }, ridge_dh200: { fork: 1, shock: 1, tires: 1, brakes: 1 } },
  liveries: { kicker_dj: { primaryColor: '#123456', accentColor: '#abcdef', forkColor: '#000000', rimColor: '#ffffff', pattern: 'camo' } },
  completedChallenges: { hr_logs: true, rm_air: true, 'gen:1.d20261203#finish': true },
  bestTimes: { honey_run: 58.12, red_mesa: 71.4, 'gen:1.d20261203': 63.2 },
  bestScores: { honey_run: 12450, red_mesa: 9800, 'gen:1.d20261203': 5100 },
  bestSplits: { honey_run: [20.1, 41.5] },
  seenIntro: true,
  playerName: 'Dusty',
  skillsPark: { learned: { hop: true, pump: true }, rewarded: false },
  genTrails: { streak: 4, bestStreak: 9, lastDaily: 20261203, rewardedDaily: 20261203, recent: ['gen:1.d20261203'], endless: { length: 'm', difficulty: 3, style: 'j', theme: 2 } },
  conditions: { picks: { honey_run: '120100' }, random: 'pick', randomPick: '110000' },
  condRecords: { 'honey_run|120100': { t: 61.2, s: 11000, d: 20261128 } },
  levelRecords: { normal: { bestTimes: { honey_run: 60.5 }, bestScores: { honey_run: 11800 }, bestSplits: {} } },
  collectedTags: { honey_run_bell_0: true },
  settings: { cameraMode: 'chase', postFx: false, ghost: true, steeringSensitivity: 1.4, tiltSteering: false, touchControls: 'auto', fov: 95, shadows: false, volume: 0.3, musicVolume: 0, soundtrack: 'generated', units: 'mph', showKeyHints: true, miniMap: false, difficulty: 'easy' },
};
const frames = [];
for (let i = 0; i < 40; i++) frames.push(i * 0.8, 40 - i * 0.3, i * 0.5, 0.1, -0.05, 0, 1);
const seed = {
  loamline_profile_v3: oldProfile,
  loamline_ghosts_v1: { honey_run: { time: 58.12, hz: 10, f: frames, sig: '1b0wgu6', at: 1764800000000 }, 'gen:1.d20261203': { time: 63.2, hz: 10, f: frames, sig: '1xz819r', at: 1764800000000 } },
  loamline_rivals_v1: { list: [{ code: 'AbCdEf_-123', zoneId: 'honey_run', name: 'Pal', time: 60, bikeId: 'camber_ht', date: 1764800000000, added: 1764800000000 }], sel: { honey_run: 'x' } },
  loamline_replays_v2: [
    { id: 'r1', zoneId: 'honey_run', zoneName: 'Honey Run', bikeId: 'camber_ht', livery: { primaryColor: '#111111', accentColor: '#222222', forkColor: '#333333', rimColor: '#444444', pattern: 'solid' }, dateStr: '2026-12-01', duration: 58, score: 1000, finished: true, frames: [] },
    { id: 'r2', zoneId: 'gen:1.d20261203', zoneName: 'TANSY SWEEP', bikeId: 'camber_ht', livery: { primaryColor: '#111111', accentColor: '#222222', forkColor: '#333333', rimColor: '#444444', pattern: 'solid' }, dateStr: '2026-12-03', duration: 63, score: 900, finished: true, frames: [] },
  ],
};

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
await ctx.addInitScript((data) => {
  try {
    if (!localStorage.getItem('__mig_seeded')) {
      for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v));
      localStorage.setItem('__mig_seeded', '1');
    }
  } catch {
    // storage blocked
  }
}, seed);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
const ready = () => page.waitForFunction(() => window.loamline && window.loamlineUi && document.querySelector('.menu-shell'), null, { timeout: 120000 });
const stored = (k) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), k);

// 1-2: first load of the new version
await page.goto(URL0, { waitUntil: 'domcontentloaded' });
await ready();
const notice = await page.evaluate(() => document.querySelector('.rb-notice')?.textContent?.replace(/\s+/g, ' ').trim() ?? null);
ok(!!notice && /rebuilt/i.test(notice) && /credits/i.test(notice), `menu notice shown: "${notice}"`);
const p = await stored('loamline_profile_v3');
ok(p.dataEpoch === 3 && p.rebuildNotice === true, 'profile migrated to epoch 3 with the overhaul notice pending');
ok(p.mudCoins === 4875 && p.unlockedBikes.join() === 'camber_ht,timber_150,kicker_dj' && p.selectedBikeId === 'kicker_dj', 'credits and bikes kept');
ok(p.upgrades.timber_150.fork === 3 && p.liveries.kicker_dj.pattern === 'camo', 'upgrades and paint kept');
ok(p.settings.cameraMode === 'chase' && p.settings.units === 'mph' && p.settings.fov === 95, 'settings kept');
ok(p.completedChallenges.hr_logs === true && p.collectedTags.honey_run_bell_0 === true && p.seenIntro === true && p.playerName === 'Dusty', 'tasks, cowbells, intro and name kept');
ok(p.skillsPark?.learned?.hop === true && p.genTrails?.bestStreak === 9 && p.conditions?.random === 'pick', 'skills park, streak and condition picks kept');
ok(Object.keys(p.bestTimes).length === 0 && Object.keys(p.bestScores).length === 0 && Object.keys(p.bestSplits ?? {}).length === 0, 'best times, scores and splits cleared');
ok(p.levelRecords === undefined && p.condRecords === undefined, 'level and condition records cleared');
ok((await stored('loamline_ghosts_v1')) === null || Object.keys(await stored('loamline_ghosts_v1')).length === 0, 'own ghosts cleared');
ok((await stored('loamline_rivals_v1')) === null, 'rival ghosts cleared');
const reps = await stored('loamline_replays_v2');
ok(Array.isArray(reps) && reps.length === 1 && reps[0].id === 'r2', 'only the generated trail replay is kept');
const menuSub = await page.evaluate(() => document.querySelector('.nav-btn.primary .nav-sub')?.textContent ?? '');
ok(/tasks/.test(menuSub), `menu still lists tasks: "${menuSub}"`);
if (SHOTS) await page.screenshot({ path: `${SHOTS}/migration-notice.png` });

// 3: dismiss; reload shows nothing and changes nothing
await page.click('[data-rebuild-ok]');
await page.waitForFunction(() => !document.querySelector('.rb-notice'));
ok((await stored('loamline_profile_v3')).rebuildNotice === undefined, 'Got it clears the notice in storage');
await page.reload({ waitUntil: 'domcontentloaded' });
await ready();
await page.waitForTimeout(500);
ok(!(await page.$('.rb-notice')), 'no notice after a reload');
const p2 = await stored('loamline_profile_v3');
ok(p2.mudCoins === 4875 && Object.keys(p2.bestTimes).length === 0 && p2.dataEpoch === 3, 'reload: migration did not run again');

// 4: an old generated-trail link
await page.goto(`${URL0}?trail=${encodeURIComponent('gen:1.d20261203')}`, { waitUntil: 'domcontentloaded' });
await ready();
await page.waitForSelector('.tg-veil-card', { timeout: 60000 });
const veil = await page.evaluate(() => ({ name: document.querySelector('.tg-veil-card .tg-name')?.textContent, note: document.querySelector('.tg-veil-card .tg-old')?.textContent }));
ok(veil.name === 'TANSY SWEEP' && /old physics/.test(veil.note ?? ''), `gen:1 link: "${veil.name}" with note "${veil.note}"`);
await page.click('[data-tg-act="dismiss"]');

// 5: a version-2 trail rides to the finish with the autopilot
const ride = await page.evaluate(async () => {
  const e = window.loamline;
  e.startZone('gen:2.sK7MQXP.m3x0');
  for (let i = 0; i < 600 && !(e.world && e.world.zoneId === 'gen:2.sK7MQXP.m3x0' && e.mode === 'riding'); i++) await new Promise((r) => setTimeout(r, 100));
  let g = 0;
  while (!e.runStats.finished && g++ < 220) e.debugSim(1, {}, 9);
  return { finished: e.runStats.finished, time: e.runStats.finishTime ?? e.runStats.elapsedTime, zone: e.world?.zoneId };
});
ok(ride.finished && ride.zone === "gen:2.sK7MQXP.m3x0", `gen:2 trail ridden to the finish by the autopilot in ${Number(ride.time).toFixed(1)} s (${JSON.stringify(ride)})`);

// 6: the stuck rule on a built-in trail (solo, Easy)
const stuck = await page.evaluate(async () => {
  const e = window.loamline;
  e.openMenu();
  e.startZone('honey_run');
  for (let i = 0; i < 600 && !(e.world && e.world.zoneId === 'honey_run' && e.mode === 'riding' && e.runStats.elapsedTime === 0); i++) await new Promise((r) => setTimeout(r, 100));
  let rewinds = 0;
  e.events.on((ev) => {
    if (ev.type === 'rewind') rewinds++;
  });
  e.debugSim(6, {}, 9); // roll out of the gate: the run starts
  const s0 = e.physics.state.trailS;
  e.debugSim(2.5, { throttle: 0, brake: 1, steer: 0, lean: 0 });
  const early = e.stuck.hint;
  e.debugSim(2, { throttle: 0, brake: 1, steer: 0, lean: 0 });
  const hint = e.stuck.hint;
  const countdown = e.stuck.rewindIn;
  e.debugSim(4, { throttle: 0, brake: 1, steer: 0, lean: 0 });
  return { started: s0 > 10, early, hint, countdown, rewinds, banner: document.querySelector('.h2-banner')?.textContent ?? '' };
});
ok(stuck.started && !stuck.early && stuck.hint && stuck.countdown !== null, `stuck: hint after a few seconds stopped (countdown ${stuck.countdown?.toFixed?.(1)} s)`);
ok(stuck.rewinds >= 1, `stuck: automatic rewind on Easy (${stuck.rewinds})`);

ok(errors.length === 0, `no page errors${errors.length ? `:\n  ${errors.join('\n  ')}` : ''}`);
await browser.close();
console.log(failed ? `${failed} check(s) failed` : 'all checks passed');
process.exitCode = failed ? 1 : 0;

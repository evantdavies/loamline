#!/usr/bin/env node
// Riding conditions in a real page (production build). Usage:
//   node tests/conditions/e2e.mjs <baseUrl> [shotsDir]
// 1. a standard ride on Honey Run (the standard record), 2. pick "Wet and windy" on its trail card
// with the real <select>, ride to the finish with the autopilot: standard records untouched, the
// condition record saved and shown, 3. share that run and open the ghost link in a fresh page: it
// opens in the wet, 4. the trail of the day shows and rides in today's condition, 5. screenshots.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const HOME = process.env.HOME;
const require = createRequire(path.join(HOME, '.t3/projects/operating-system/node_modules/'));
const { chromium } = require('playwright-core');
const url = process.argv[2] || 'http://127.0.0.1:5271/';
const SHOTS = process.argv[3] || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({
  executablePath: path.join(HOME, '.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let fails = 0;
const check = (name, ok, extra) => {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra !== undefined ? ' ' + JSON.stringify(extra) : ''}`);
};
const errors = [];
async function open(ctx, href) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 200)); });
  await page.goto(href, { timeout: 240000 });
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
  return page;
}
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 240000 }); };
const rideToFinish = (page, cap = 12) => page.evaluate((cap) => {
  const e = window.loamline;
  let guard = 0;
  while (!e.runStats.finished && guard++ < 200) e.debugSim(1, {}, cap);
  return { finished: e.runStats.finished, time: +e.runStats.finishTime.toFixed(2), crashes: e.runStats.crashes, cond: e.condition, home: e.conditionHome };
}, cap);
const waitRiding = (page, zone) => page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.world?.zoneId === z, zone, { timeout: 90000 });

const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
const page = await open(ctx, url);
await page.evaluate(() => { const e = window.loamline; e.profile.seenIntro = true; e.profile.settings.postFx = false; e.profile.settings.shadows = false; e.profile.settings.cameraMode = 'chase'; e.applySettings(); });

// ---- 1. standard ride: the standard record ----
await page.evaluate(() => window.loamline.startZone('honey_run'));
await waitRiding(page, 'honey_run');
check('a plain ride is standard', (await page.evaluate(() => window.loamline.condition)) === '100000');
const std = await rideToFinish(page);
check('standard ride finishes', std.finished, std);
const before = await page.evaluate(() => { const p = window.loamline.profile; return JSON.stringify({ t: p.bestTimes.honey_run, s: p.bestSplits?.honey_run, sc: p.bestScores.honey_run, ch: p.completedChallenges, g: (JSON.parse(localStorage.loamline_ghosts_v1 || '{}').honey_run || {}).time }); });

// ---- 2. pick wet + crosswind on the trail card, ride it ----
await page.evaluate(() => window.loamline.openMenu());
await page.click('[data-action="open-zones"]');
await page.waitForSelector('select[data-cond-zone="honey_run"]', { timeout: 60000 });
await page.selectOption('select[data-cond-zone="honey_run"]', '122200');
await page.waitForFunction(() => document.querySelector('select[data-cond-zone="honey_run"]')?.value === '122200', null, { timeout: 30000 });
const desc = await page.evaluate(() => document.querySelector('[data-start-zone="honey_run"] .cond-desc')?.textContent ?? '');
check('trail card describes the pick', /Wet, strong crosswind from the left/.test(desc), desc);
check('picking did not start a ride', (await page.evaluate(() => window.loamline.mode)) === 'menu');
await page.click('[data-start-zone="honey_run"] h3');
await waitRiding(page, 'honey_run');
const rideInfo = await page.evaluate(() => {
  const e = window.loamline;
  const w = e.world;
  const sp = w.spawn;
  const g = w.sampleGround(sp.x, sp.z + 0.01, 1e6);
  return { cond: e.condition, home: e.conditionHome, wind: !!w.wind, windMean: w.wind ? +w.wind.mean.toFixed(2) : 0, grip: +g.grip.toFixed(3), surface: g.surface, fogFar: e.view.scene.fog.far };
});
check('ride is in wet + strong crosswind, not home', rideInfo.cond === '122200' && !rideInfo.home && rideInfo.wind, rideInfo);
await page.evaluate(() => window.loamline.debugSim(22, {}, 12));
await page.waitForTimeout(3000);
await shot(page, 'cond-wet-wind-chase');
await page.evaluate(() => { const e = window.loamline; e.profile.settings.cameraMode = 'first_person'; e.applySettings(); });
await page.waitForTimeout(3000);
await shot(page, 'cond-wet-wind-helmet');
const hud = await page.evaluate(() => ({ chip: document.querySelector('.cond-hud')?.textContent?.trim(), hidden: document.querySelector('.cond-hud')?.hidden, target: document.querySelector('.h2-target')?.textContent?.trim() }));
check('HUD shows the condition chip and its own target', !!hud.chip && !hud.hidden && /WET/.test(hud.target || ''), hud);
await page.evaluate(() => { const e = window.loamline; e.profile.settings.cameraMode = 'chase'; e.applySettings(); });
const wet = await rideToFinish(page);
check('wet + windy ride finishes with the autopilot', wet.finished && wet.cond === '122200', wet);
await page.waitForSelector('.cond-fin', { timeout: 60000 });
const fin = await page.evaluate(() => ({ text: document.querySelector('.cond-fin')?.textContent?.replace(/\s+/g, ' ').trim(), medalRows: !!document.querySelector('.fin-targets'), sub: document.querySelector('.fin-sub')?.textContent }));
check('finish card names the condition and its own best', /Wet, strong crosswind from the left/.test(fin.text || '') && /Best in these conditions/.test(fin.text || '') && !fin.medalRows, fin);
await shot(page, 'cond-finish');
const after = await page.evaluate(() => { const p = window.loamline.profile; return JSON.stringify({ t: p.bestTimes.honey_run, s: p.bestSplits?.honey_run, sc: p.bestScores.honey_run, ch: p.completedChallenges, g: (JSON.parse(localStorage.loamline_ghosts_v1 || '{}').honey_run || {}).time }); });
check('standard best, splits, score, tasks and ghost untouched', before === after, { before: JSON.parse(before).t, after: JSON.parse(after).t });
const rec = await page.evaluate(() => { const p = JSON.parse(localStorage.loamline_profile_v3 || '{}'); return p.condRecords?.['honey_run|122200'] ?? null; });
check('condition record saved', !!rec && Math.abs(rec.t - wet.time) < 0.02, rec);
const replayCond = await page.evaluate(() => window.loamline.replays[0]?.cond);
check('replay remembers the condition', replayCond === '122200', replayCond);

// ---- 3. share the wet run; the link opens in the wet ----
await page.click('[data-gs="share-run"]');
await page.waitForFunction(() => /#g=/.test(document.querySelector('#gs-linkbox')?.value || ''), null, { timeout: 60000 });
const link = await page.evaluate(() => document.querySelector('#gs-linkbox').value);
check('share link made', /#g=/.test(link), link.length);
await page.evaluate(() => document.querySelector('[data-gso="close"]')?.click());

// Records shown on the card.
await page.evaluate(() => window.loamline.openMenu());
await page.click('[data-action="open-zones"]');
await page.waitForSelector('[data-start-zone="honey_run"] .cond-rec', { timeout: 60000 });
const recText = await page.evaluate(() => document.querySelector('[data-start-zone="honey_run"] .cond-rec')?.textContent?.trim());
check('trail card shows the condition record', /Wet · Strong wind/.test(recText || ''), recText);

// ---- 4. trail of the day ----
const daily = await page.evaluate(() => ({ text: document.querySelector('.cond-daily b')?.textContent, id: document.querySelector('.tg-daily [data-tg-ride]')?.getAttribute('data-tg-ride') }));
console.log('daily card:', daily);
check('daily card shows a condition', !!daily.text, daily);
await page.click('.tg-daily [data-tg-ride]');
await waitRiding(page, daily.id);
const dInfo = await page.evaluate(() => ({ cond: window.loamline.condition, home: window.loamline.conditionHome, fogFar: window.loamline.view.scene.fog.far }));
check("daily rides in today's condition, as its home", dInfo.home && dInfo.cond !== undefined, dInfo);
const dRide = await rideToFinish(page);
check('daily finishes', dRide.finished, dRide);
const dState = await page.evaluate((id) => { const p = window.loamline.profile; return { best: p.bestTimes[id], streak: p.genTrails?.streak, rewarded: p.genTrails?.rewardedDaily }; }, daily.id);
check('daily best and streak recorded in its condition', dState.best !== undefined && dState.streak === 1, dState);
await page.waitForTimeout(1500);
await shot(page, 'cond-daily-finish');

// ---- 5. the ghost link in a fresh browser profile ----
const ctx2 = await browser.newContext({ viewport: { width: 1120, height: 630 } });
const p2 = await open(ctx2, link.replace(/^https?:\/\/[^/]+\//, url));
await p2.waitForSelector('.gs-chal-title', { timeout: 60000 });
const note = await p2.evaluate(() => document.querySelector('.cond-note')?.textContent?.replace(/\s+/g, ' ').trim());
check('challenge card says the ghost was set in the wet', /Wet, strong crosswind/.test(note || ''), note);
await p2.evaluate(() => { window.loamline.profile.seenIntro = true; });
await p2.click('[data-gso="ride"]');
await waitRiding(p2, 'honey_run');
await p2.waitForTimeout(2500);
const g2 = await p2.evaluate(() => ({ cond: window.loamline.condition, wind: !!window.loamline.world.wind }));
check('ghost link opens and rides in the wet', g2.cond === '122200' && g2.wind, g2);
await p2.close();

// ---- 6. screenshots: strong wind at a jump, dusk + fog, phone trail cards ----
if (SHOTS) {
  await page.evaluate(() => { const e = window.loamline; e.profile.conditions = { picks: { red_mesa: '102200', first_light: '100012' }, random: 'standard', randomPick: '100000' }; e.startZone('red_mesa'); });
  await waitRiding(page, 'red_mesa');
  await page.evaluate(() => { const e = window.loamline; const w = e.world; const f = w.trail.feats.find((x) => x.lipAt !== undefined && x.s0 > 120); e.placeAt(f.s0 + f.lipAt - 26, 10); e.debugSim(0.5, {}, 11); });
  await page.waitForTimeout(3500);
  await shot(page, 'cond-strong-wind');
  await page.evaluate(() => window.loamline.startZone('first_light'));
  await waitRiding(page, 'first_light');
  await page.evaluate(() => window.loamline.debugSim(30, {}, 12));
  await page.waitForTimeout(3500);
  await shot(page, 'cond-dusk-fog');
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const phone = await open(pctx, url);
  await phone.evaluate(() => { window.loamline.profile.seenIntro = true; });
  await phone.click('[data-action="open-zones"]');
  await phone.waitForSelector('select[data-cond-zone="honey_run"]', { timeout: 60000 });
  await phone.evaluate(() => document.querySelector('.tg-daily')?.scrollIntoView());
  await phone.waitForTimeout(1500);
  await shot(phone, 'cond-phone-daily');
  await phone.evaluate(() => document.querySelector('[data-start-zone="honey_run"]')?.scrollIntoView());
  await phone.waitForTimeout(1500);
  await shot(phone, 'cond-phone-card');
}

console.log(errors.length ? errors.slice(0, 10).join('\n') : 'no page errors');
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close();
process.exitCode = fails ? 1 : 0;

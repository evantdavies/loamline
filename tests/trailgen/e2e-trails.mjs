#!/usr/bin/env node
// End-to-end check of generated trails in a real headless page, as a brand-new player:
// trail select -> trail of the day -> ride it (autopilot) -> result recorded -> random trail ->
// ride it -> "Next" -> trail builder (three pieces) -> test ride -> copy link -> open the link in
// a fresh page. Usage: URL=http://127.0.0.1:5210/ SHOTS=dir node tests/trailgen/e2e-trails.mjs
import { createRequire } from 'node:module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const shots = process.env.SHOTS || '';
const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const out = {};
const errors = [];
const check = (name, ok, detail = '') => { out[name] = ok ? 'ok' : `FAIL ${detail}`; if (!ok) console.log('FAIL', name, detail); };

async function newPage(viewport = { width: 1120, height: 630 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'], ...extra });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 300)); });
  return page;
}
const ready = (page) => page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
const click = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return false; el.click(); return true; }, sel);
const lowFx = (page) => page.evaluate(() => { const e = window.loamline; e.profile.settings.postFx = false; e.profile.settings.shadows = false; e.applySettings(); });
async function rideToFinish(page) {
  return page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 200) e.debugSim(1, {}, 12);
    return { finished: e.runStats.finished, time: +e.runStats.finishTime.toFixed(2), crashes: e.runStats.crashes, zone: e.currentZoneId };
  });
}
const shot = async (page, name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, timeout: 180000 }); };

// ---------------------------------------------------------------- 1. new player, daily trail
const page = await newPage();
await page.goto(url, { timeout: 180000, waitUntil: 'domcontentloaded' });
await ready(page);
await lowFx(page);
check('opens trail select', await click(page, '[data-action="open-zones"]'));
await page.waitForSelector('.tg-daily', { timeout: 30000 });
const daily = await page.evaluate(() => ({ name: document.querySelector('.tg-daily .tg-name')?.textContent, countdown: document.querySelector('[data-tg-countdown]')?.textContent, mapW: document.querySelector('.tg-daily canvas')?.width }));
check('daily card', !!daily.name && !!daily.countdown && daily.mapW > 10, JSON.stringify(daily));
out.daily = daily;
await page.waitForTimeout(400);
await shot(page, 'zones');
await click(page, '.tg-daily [data-tg-ride]');
await page.waitForTimeout(400);
check('briefing for a new player', await click(page, '[data-action="intro-go"]'));
await page.waitForFunction(() => window.loamline.mode === 'riding' && window.loamline.currentZoneId.startsWith('gen:1.d'), null, { timeout: 120000 });
const coinsBefore = await page.evaluate(() => window.loamline.profile.mudCoins);
const r1 = await rideToFinish(page);
out.dailyRide = r1;
check('daily finished', r1.finished, JSON.stringify(r1));
await page.waitForSelector('.fin-time', { timeout: 30000 });
const fin1 = await page.evaluate(() => ({
  name: document.querySelector('.fin-zone')?.textContent,
  daily: document.querySelector('.tg-fin.daily .tg-fin-txt')?.textContent?.trim(),
  next: document.querySelector('[data-finish-act="next"]')?.textContent?.trim(),
  best: window.loamline.profile.bestTimes[window.loamline.currentZoneId],
  streak: window.loamline.profile.genTrails?.streak,
  coins: window.loamline.profile.mudCoins,
  recent: window.loamline.profile.genTrails?.recent,
}));
out.dailyFinish = { ...fin1, coinsGained: fin1.coins - coinsBefore };
check('daily result recorded', fin1.best > 0 && fin1.streak === 1 && /\+\d+ CR/.test(fin1.daily ?? ''), JSON.stringify(fin1));
await shot(page, 'finish-daily');

// ---------------------------------------------------------------- 2. random trail
await page.evaluate(() => window.loamline.openMenu());
await page.waitForFunction(() => window.loamline.mode === 'menu');
await page.waitForTimeout(300);
await click(page, '[data-action="open-zones"]');
await page.waitForSelector('.tg-endless');
const dailyAgain = await page.evaluate(() => ({ best: document.querySelector('.tg-daily .tg-stats strong')?.textContent, reward: document.querySelector('.tg-reward')?.textContent }));
check('daily card shows best and collected reward', /\d:\d\d/.test(dailyAgain.best ?? '') && /collected/.test(dailyAgain.reward ?? ''), JSON.stringify(dailyAgain));
await click(page, '[data-tg-opt="length"][data-tg-val="s"]');
await click(page, '[data-tg-opt="difficulty"][data-tg-val="2"]');
await click(page, '[data-tg-opt="style"][data-tg-val="j"]');
await click(page, '[data-tg-act="reroll"]');
const code = await page.evaluate(() => document.querySelector('[data-tg-code]')?.textContent);
check('seed code shown', /^[A-Z2-9]{6}-S2J\d$/.test(code ?? ''), code);
out.code = code;
// Paste the code back in: must select the same trail.
await page.fill('[data-tg-input]', code.toLowerCase());
await click(page, '[data-tg-act="enter"]');
const code2 = await page.evaluate(() => document.querySelector('[data-tg-code]')?.textContent);
check('code round trip', code2 === code, `${code2} vs ${code}`);
await click(page, '.tg-endless [data-tg-ride]');
await page.waitForFunction(() => window.loamline.mode === 'riding' && window.loamline.currentZoneId.startsWith('gen:1.s'), null, { timeout: 120000 });
const r2 = await rideToFinish(page);
out.randomRide = r2;
check('random finished', r2.finished && r2.zone.endsWith('.s2j0'), JSON.stringify(r2));
await page.waitForSelector('[data-finish-act="next"]');
const nextName = await page.evaluate(() => document.querySelector('[data-finish-act="next"]').textContent);
await click(page, '[data-finish-act="next"]');
await page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.currentZoneId !== z && window.loamline.world.zoneId !== z, r2.zone, { timeout: 120000 });
const nextZone = await page.evaluate(() => ({ id: window.loamline.currentZoneId, hud: document.querySelector('#ui-layer')?.textContent?.slice(0, 0) }));
check('next trail keeps options', nextZone.id.endsWith('.s2j0') && nextZone.id !== r2.zone, `${nextName} ${nextZone.id}`);
out.next = { button: nextName.trim(), id: nextZone.id };

// ---------------------------------------------------------------- 3. builder
await page.evaluate(() => window.loamline.openMenu());
await page.waitForFunction(() => window.loamline.mode === 'menu');
await page.waitForTimeout(300);
await click(page, '[data-action="open-zones"]');
await page.waitForSelector('[data-tg-act="builder"]');
await click(page, '[data-tg-act="builder"]');
await page.waitForSelector('.tb-window', { timeout: 30000 });
await click(page, '[data-tb-act="new"]');
for (const k of ['S', 'A', 'L']) await click(page, `[data-tb-add="${k}"]`);
const b1 = await page.evaluate(() => ({ rows: document.querySelectorAll('.tb-row').length, warn: [...document.querySelectorAll('.tb-warn li')].map((l) => l.textContent), stats: document.querySelector('.tb-stats')?.textContent?.replace(/\s+/g, ' ') }));
check('builder has three pieces', b1.rows === 3, JSON.stringify(b1));
out.builder = b1;
// Make a bad one on purpose: tabletop straight after a corner -> warning.
await click(page, '[data-tb-up="2"]');
const badWarn = await page.evaluate(() => [...document.querySelectorAll('.tb-warn li')].map((l) => l.textContent).join(' | '));
check('run-in warning', /no run-in/.test(badWarn), badWarn);
await click(page, '[data-tb-down="1"]');
const order = await page.evaluate(() => [...document.querySelectorAll('.tb-row .tb-name')].map((n) => n.textContent).join(','));
check('reorder', order === 'Straight,Tabletop,Left turn', order);
await shot(page, 'builder');
await click(page, '[data-tb-act="copy"]');
await page.waitForTimeout(300);
const link = await page.evaluate(async () => { try { return await navigator.clipboard.readText(); } catch { return document.querySelector('.tb-link')?.value ?? ''; } });
check('copy link', /\?trail=gen%3A1\.c/.test(link), link);
out.link = link;
const draft = await page.evaluate(() => localStorage.getItem('loamline_trail_drafts_v1'));
check('draft saved', /gen:1\.c/.test(draft ?? ''), draft);
await click(page, '[data-tb-act="ride"]');
await page.waitForFunction(() => window.loamline.mode === 'riding' && window.loamline.currentZoneId.startsWith('gen:1.c'), null, { timeout: 120000 });
const r3 = await rideToFinish(page);
out.builderRide = r3;
check('test ride finished', r3.finished, JSON.stringify(r3));
await page.waitForSelector('[data-tg-fin="builder"]', { timeout: 30000 });
await click(page, '[data-tg-fin="builder"]');
await page.waitForSelector('.tb-window', { timeout: 30000 });
check('back to builder', (await page.evaluate(() => document.querySelectorAll('.tb-row').length)) === 3);
await click(page, '[data-tb-act="close"]');
out.storageBytes = await page.evaluate(() => Object.keys(localStorage).map((k) => `${k}=${localStorage[k].length}`).join(', '));
out.replays = await page.evaluate(() => window.loamline.replays.map((r) => `${r.zoneName}:${r.zoneId.slice(0, 12)}`));
// Watch the replay saved on the builder trail.
await page.evaluate(() => window.loamline.startReplay(window.loamline.replays[0]));
await page.waitForFunction(() => window.loamline.mode === 'replay', null, { timeout: 120000 });
check('replay of a generated trail', await page.evaluate(() => window.loamline.world.zoneId.startsWith('gen:1.c')));
await page.evaluate(() => window.loamline.openMenu());

await page.context().close();

// ---------------------------------------------------------------- 4. open the link in a fresh page
const page2 = await newPage();
await page2.goto(link.replace(/^https?:\/\/[^/]+\//, url), { timeout: 180000, waitUntil: 'domcontentloaded' });
await ready(page2);
await page2.waitForSelector('.tg-veil', { timeout: 30000 });
const veil = await page2.evaluate(() => ({ name: document.querySelector('.tg-veil .tg-name')?.textContent, ride: !!document.querySelector('.tg-veil [data-tg-act="ride"]') }));
check('link card', !!veil.name && veil.ride, JSON.stringify(veil));
await shot(page2, 'link-card');
await click(page2, '.tg-veil [data-tg-act="ride"]');
await page2.waitForTimeout(400);
await click(page2, '[data-action="intro-go"]');
await page2.waitForFunction(() => window.loamline.mode === 'riding' && window.loamline.currentZoneId.startsWith('gen:1.c'), null, { timeout: 120000 });
check('link rides the same trail', (await page2.evaluate(() => window.loamline.currentZoneId)) === r3.zone);
out.urlAfter = await page2.evaluate(() => location.search);
await page2.context().close();

// ---------------------------------------------------------------- 5. a broken link must not crash
const page3 = await newPage();
await page3.goto(url + '?trail=gen:1.cZZZ.bogus', { timeout: 180000, waitUntil: 'domcontentloaded' });
await ready(page3);
await page3.waitForSelector('.tg-veil', { timeout: 30000 });
check('broken link message', /broken/.test(await page3.evaluate(() => document.querySelector('.tg-veil')?.textContent ?? '')));
await page3.context().close();
const page4 = await newPage();
await page4.goto(url + '?trail=gen:9.d20261203', { timeout: 180000, waitUntil: 'domcontentloaded' });
await ready(page4);
await page4.waitForSelector('.tg-veil', { timeout: 30000 });
check('newer-version message', /newer version/.test(await page4.evaluate(() => document.querySelector('.tg-veil')?.textContent ?? '')));
await page4.context().close();

// ---------------------------------------------------------------- 6. phone
if (process.env.PHONE !== '0') {
  const phone = await newPage({ width: 390, height: 844 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await phone.goto(url, { timeout: 180000, waitUntil: 'domcontentloaded' });
  await ready(phone);
  await lowFx(phone);
  await click(phone, '[data-action="open-zones"]');
  await phone.waitForSelector('.tg-endless');
  await phone.waitForTimeout(400);
  const overflow = await phone.evaluate(() => [...document.querySelectorAll('.tg-card')].map((c) => c.scrollWidth - c.clientWidth));
  check('phone cards fit', overflow.every((x) => x <= 1), JSON.stringify(overflow));
  await shot(phone, 'phone-zones');
  await click(phone, '[data-tg-act="builder"]');
  await phone.waitForSelector('.tb-window');
  await phone.waitForTimeout(300);
  const ov2 = await phone.evaluate(() => document.querySelector('.tb-body').scrollWidth - document.querySelector('.tb-body').clientWidth);
  check('phone builder fits', ov2 <= 1, String(ov2));
  await shot(phone, 'phone-builder');
}

out.errors = errors;
console.log(JSON.stringify(out, null, 1));
await browser.close();
process.exitCode = Object.values(out).some((v) => typeof v === 'string' && v.startsWith('FAIL')) || errors.length ? 1 : 0;

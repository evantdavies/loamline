#!/usr/bin/env node
// Results card fit + rivals on generated cards. Rides the trail of the day as a returning player
// at 1120x630 and at 390x844 (touch), checks every finish row is present, the primary actions are
// on screen, and the daily card shows "Share my best". URL=... SHOTS=dir node tests/trailgen/finish-fit.mjs
import { createRequire } from 'node:module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const shots = process.env.SHOTS || '';
const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const results = {};
let fail = false;
for (const [name, vp, extra] of [
  ['desktop', { width: 1120, height: 630 }, {}],
  ['phone', { width: 390, height: 844 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
]) {
  const ctx = await browser.newContext({ viewport: vp, ...extra });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { timeout: 180000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
  await page.evaluate(() => { const e = window.loamline; e.profile.seenIntro = true; e.profile.settings.postFx = false; e.profile.settings.shadows = false; e.applySettings(); });
  const id = await page.evaluate(() => { const ids = [...document.querySelectorAll('*')]; void ids; return 'gen:1.d' + new Date().toISOString().slice(0, 10).replace(/-/g, ''); });
  await page.evaluate((z) => window.loamline.startZone(z), id);
  await page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.world.zoneId === z, id, { timeout: 120000 });
  await page.evaluate(() => { const e = window.loamline; let g = 0; while (!e.runStats.finished && g++ < 200) e.debugSim(1, {}, 12); });
  await page.waitForSelector('.fin-time', { timeout: 30000 });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const vis = (el) => { if (!el) return false; const b = el.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth; };
    const body = document.querySelector('.fin-fit > .panel-body');
    return {
      rows: { ghost: !!document.querySelector('.gs-fin'), trails: !!document.querySelector('.tg-fin'), highlight: !!document.querySelector('[data-capture="highlight"]'), replay: !!document.querySelector('[data-finish-act="watch-replay"]') },
      nextVisible: vis(document.querySelector('[data-finish-act="next"]')),
      menuVisible: vis(document.querySelector('[data-finish-act="menu"]')),
      retryVisible: vis(document.querySelector('[data-finish-act="retry"]')),
      bodyOverflow: body ? body.scrollHeight - body.clientHeight : null,
      lastRowVisible: vis(document.querySelector('.tg-fin')),
      winH: Math.round(document.querySelector('.fin-fit').getBoundingClientRect().height),
    };
  });
  if (shots) await page.screenshot({ path: `${shots}/finish-${name}.png`, timeout: 180000 });
  // Phone: scroll the body to the end, every row reachable.
  if (name === 'phone') {
    r.scrolledLastRowVisible = await page.evaluate(() => { const b = document.querySelector('.fin-fit > .panel-body'); b.scrollTop = b.scrollHeight; const el = document.querySelector('.tg-fin').getBoundingClientRect(); return el.bottom <= innerHeight; });
  }
  // Rivals on the daily card: we now own a best, so "Share my best" shows.
  await page.evaluate(() => window.loamline.openMenu());
  await page.waitForFunction(() => window.loamline.mode === 'menu');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('[data-action="open-zones"]').click());
  await page.waitForSelector('.tg-daily');
  r.dailyShareBest = await page.evaluate(() => !!document.querySelector('.tg-daily [data-gs="share-best"]'));
  // Changing an endless option redraws our cards; the daily share button must still work (bound again).
  await page.evaluate(() => document.querySelector('[data-tg-opt="length"][data-tg-val="l"]').click());
  await page.evaluate(() => document.querySelector('.tg-daily [data-gs="share-best"]').click());
  await page.waitForTimeout(800);
  r.shareOpened = await page.evaluate(() => document.body.innerText.includes('Share your best run'));
  r.errors = errors;
  results[name] = r;
  const ok = r.rows.ghost && r.rows.trails && r.nextVisible && r.menuVisible && r.retryVisible && r.dailyShareBest && r.shareOpened && !errors.length && (name === 'phone' ? r.scrolledLastRowVisible : r.bodyOverflow <= 0);
  if (!ok) fail = true;
  await ctx.close();
}
console.log(JSON.stringify(results, null, 1));
await browser.close();
process.exitCode = fail ? 1 : 0;

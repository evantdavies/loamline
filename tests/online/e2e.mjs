// World boards, end to end in headless Chromium: a finish posts to the board (asking for a rider
// name first), the finish card shows the world row, the board panel opens with the rider's own row,
// Race loads a ghost from the board and starts the trail against it, the pending queue survives a
// reload while the server is down and posts once it is back, and posting switched off sends nothing.
//
//   npx vite build --outDir <dir> && npx vite preview --outDir <dir> --port 5293 --strictPort --host 127.0.0.1
//   node tests/online/e2e.mjs http://127.0.0.1:5293/
//
// By default it starts a fake API (tests/online/fake-server.ts: it reads proofs but does not re-run
// them) on LB_PORT and points the page at it through the `loamline_lb_base` storage hook.
// Env: LB_BASE   a real API base instead, e.g. https://loamline-relay.onrender.com (the build's rules
//                hash must match that server's; nothing is faked, the down phase blocks requests)
//      LB_NAME   rider name to post under (default "Trail Tester"; on a real server the entry is
//                public until removed with the admin API)
//      LB_PORT   port for the fake API (default 5294)
//      SHOTS     directory for screenshots (finish-row.png, board-panel.png, trail-card.png)
//      ZONE      trail to ride (default honey_run)
//      CHROME, PW_MODULES as in tests/e2e/multiplayer.mjs
// Exit code 0 only if every check passed.
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, waitFrames } from '../nav/lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const GAME = process.argv[2] || process.env.URL || 'http://127.0.0.1:5293/';
const REAL = (process.env.LB_BASE || '').replace(/\/+$/, '');
const PORT = Number(process.env.LB_PORT || 5294);
const SHOTS = process.env.SHOTS || '';
const ZONE = process.env.ZONE || 'honey_run';
const NAME = process.env.LB_NAME || 'Trail Tester';

const T0 = Date.now();
const ts = () => ((Date.now() - T0) / 1000).toFixed(1).padStart(6);
const log = (...a) => console.log(ts(), ...a);
let failures = 0;
let total = 0;
function check(name, ok, detail) {
  total++;
  console.log(ts(), (ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' ' + JSON.stringify(detail).slice(0, 400) : ''));
  if (!ok) failures++;
  return !!ok;
}

// ---- the API: fake (default) or real ---------------------------------------------------------
let fake = null;
let tmp = null;
if (!REAL) {
  tmp = mkdtempSync(path.join(tmpdir(), 'loamline-online-e2e-'));
  await build({ entryPoints: [path.join(here, 'fake-server.ts')], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: path.join(tmp, 'fake.mjs'), logLevel: 'error', loader: { '.css': 'empty' } });
  const { startFakeServer } = await import(pathToFileURL(path.join(tmp, 'fake.mjs')).href);
  fake = await startFakeServer({
    port: PORT,
    rules: 'unset',
    seed: [
      { zone: ZONE, level: 'easy', name: 'Grit Fox', timeCs: 5231 },
      { zone: ZONE, level: 'easy', name: 'Ash Wren', timeCs: 5877 },
      { zone: ZONE, level: 'easy', name: 'Moss Kid', timeCs: 9944 },
      { zone: ZONE, level: 'expert', name: 'Rut Runner', timeCs: 6120 },
      { zone: 'red_mesa', level: 'easy', name: 'Dune Pilot', timeCs: 6012 },
    ],
  });
  log('fake API on', fake.url);
}
const BASE = REAL || fake.url;

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
const errors = [];
let quietNet = false;
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`));
page.on('console', (m) => {
  const t = m.text();
  if (m.type() === 'warning' && t.includes('[world board]')) errors.push(`WARN ${t}`);
  if (m.type() !== 'error') return;
  if (/GPU stall|WebGL|GL_|swiftshader|ReadPixels/i.test(t)) return;
  // Requests we block on purpose fail loudly in the console.
  if (quietNet && /Failed to load resource|net::ERR|CORS/i.test(t)) return;
  errors.push(`CONSOLE ${t.slice(0, 300)}`);
});
await page.addInitScript(([base]) => {
  try {
    if (!sessionStorage.getItem('e2e-own-base')) localStorage.setItem('loamline_lb_base', base);
    if (!localStorage.getItem('loamline_profile_v3')) localStorage.setItem('loamline_profile_v3', JSON.stringify({ seenIntro: true }));
  } catch {}
}, [BASE]);

const wait = (fn, arg, timeout = 120000) => page.waitForFunction(fn, arg, { timeout, polling: 150 });
async function shot(name, sel) {
  if (!SHOTS) return;
  await waitFrames(page, 2, 250);
  const file = path.join(SHOTS, `${name}.png`);
  try {
    if (sel) await page.locator(sel).first().screenshot({ path: file, timeout: 120000 });
    else await page.screenshot({ path: file, timeout: 120000 });
    log('screenshot', file);
  } catch (e) {
    log('screenshot failed', name, e.message);
  }
}
async function ready() {
  await wait(() => !!window.loamline?.world && !!window.loamlineUi && !!window.loamlineNav, null, 180000);
  await page.evaluate(() => {
    const e = window.loamline;
    e.profile.settings.postFx = false;
    e.profile.settings.shadows = false;
    e.applySettings();
    e.debugWorldPost = true; // let the autopilot's runs post (test hook)
  });
}
async function ride(zone) {
  await page.evaluate((z) => window.loamline.startZone(z), zone);
  await wait((z) => window.loamline.mode === 'riding' && window.loamline.world?.zoneId === z && !document.querySelector('.load-veil') && !window.loamline.runStats.finished, zone);
  await page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 400) e.debugSim(1, {}, 12);
  });
  await wait(() => !!document.querySelector('.fin-time'), null, 60000);
}
const rowText = () => page.evaluate(() => document.querySelector('[data-wb-row]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null);
const audit = async (label) => {
  await waitFrames(page, 2, 150);
  const a = await page.evaluate(() => window.loamlineNav.audit());
  check(`nav audit ${label}: ${a.reached}/${a.total} reachable`, a.total > 0 && a.unreachable.length === 0, a.unreachable.length ? a.unreachable : undefined);
};

try {
  await page.goto(GAME, { timeout: 180000 });
  await ready();
  const hook = await page.evaluate(() => window.loamlineBoards && { rules: window.loamlineBoards.rules, base: window.loamlineBoards.base });
  check('boards enabled and pointed at the API', !!hook && hook.base === BASE, hook);
  if (fake) fake.setRules(hook.rules);
  log('rules hash of this build:', hook?.rules);

  // ---- trail card: the world record line, fetched once for the list --------------------------
  await page.evaluate(() => document.querySelector('[data-action="open-zones"]')?.click());
  await wait((z) => /World record/.test(document.querySelector(`.wb-card[data-wb-zone="${z}"]`)?.textContent ?? '') && !/…/.test(document.querySelector(`.wb-card[data-wb-zone="${z}"]`)?.textContent ?? ''), ZONE, 30000).catch(() => {});
  const card = await page.evaluate((z) => document.querySelector(`.wb-card[data-wb-zone="${z}"]`)?.textContent?.replace(/\s+/g, ' ').trim() ?? '', ZONE);
  check('trail card shows the world record', fake ? /World record\s*0:52\.31 · Grit Fox/.test(card) : /World record/.test(card), card);
  const cards = await page.evaluate(() => document.querySelectorAll('.wb-card').length);
  check('a record line on every board trail (nine + the trail of the day)', cards === 10, cards);
  if (fake) check('records fetched once for the whole list', fake.log.filter((l) => l.startsWith('GET /api/lb/records')).length === 1, fake.log);
  await audit('trail select with record lines');
  await page.evaluate((z) => document.querySelector(`.wb-card[data-wb-zone="${z}"]`)?.scrollIntoView({ block: 'center' }), ZONE);
  await shot('trail-card', `.zone-card[data-start-zone="${ZONE}"]`);
  await page.evaluate(() => document.querySelector('[data-action="close-sub"]')?.click());

  // ---- finish: the name prompt, then the world row ---------------------------------------------
  await ride(ZONE);
  await wait(() => !!document.querySelector('#wb-name') || /World #/.test(document.querySelector('[data-wb-row]')?.textContent ?? ''), null, 30000).catch(() => {});
  check('first post asks for a rider name (the default one is not used)', await page.evaluate(() => !!document.querySelector('#wb-name')), await rowText());
  check('nothing sent before the name', !fake || fake.submits.length === 0, fake?.submits);
  await shot('finish-name', '[data-wb-row]');
  await page.fill('#wb-name', 'Sh1t Rider');
  await page.click('[data-wb="post-name"]');
  await waitFrames(page, 2, 100);
  check('a refused name says why and sends nothing', /can.t go on the world boards/i.test((await rowText()) ?? '') && (!fake || fake.submits.length === 0), await rowText());
  await page.fill('#wb-name', NAME);
  await page.press('#wb-name', 'Enter');
  await wait(() => /World #\d+ of \d+/.test(document.querySelector('[data-wb-row]')?.textContent ?? '') || /Update the game|could not|Couldn/.test(document.querySelector('[data-wb-row]')?.textContent ?? ''), null, 90000).catch(() => {});
  const row1 = await rowText();
  check('finish card world row: rank and personal best', /World #\d+ of \d+ · new personal best/.test(row1 ?? ''), row1);
  check('the rider name was saved', (await page.evaluate(() => window.loamline.profile.playerName)) === NAME);
  if (fake) {
    const s = fake.submits[0];
    check('submit carried the name, a 32-hex player id and the livery', !!s && s.name === NAME && /^[0-9a-f]{32}$/.test(s.player) && /^[0-9a-f]{26}$/.test(s.livery ?? ''), s);
    check('the server time equals the game time (no warning)', !errors.some((e) => e.startsWith('WARN')), errors);
    const ent = fake.entries.find((e) => e.name === NAME);
    const shown = await page.evaluate(() => document.querySelector('.fin-time')?.textContent ?? '');
    log('time shown', shown, 'server timeCs', ent?.timeCs);
  }
  await audit('finish card with the world row');
  await shot('finish-row', '.panel-window.fin');

  // ---- the board panel ------------------------------------------------------------------------
  await page.click('[data-wb-row] [data-wb="open"]');
  await wait(() => !!document.querySelector('.wb-window .wb-row.you'), null, 30000).catch(() => {});
  const panel = await page.evaluate(() => ({
    rows: Array.from(document.querySelectorAll('.wb-window .wb-row')).map((r) => r.textContent.replace(/\s+/g, ' ').trim()),
    you: document.querySelector('.wb-window .wb-row.you')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    tab: document.querySelector('.wb-tab.on')?.textContent ?? '',
  }));
  check('board panel: own row highlighted', panel.you.includes(NAME), panel);
  check('board panel: opens on the level ridden', panel.tab === 'Easy', panel.tab);
  if (fake) check('board panel: top entries in order with bike and date', panel.rows.length === 4 && /^1 Grit Fox/.test(panel.rows[0]) && /Enduro|170|Race/.test(panel.rows[0]), panel.rows);
  await audit('board panel');
  await shot('board-panel', '.wb-window');
  // Level tabs with the keyboard (E / Q, as on every tabbed screen).
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('e');
  await wait(() => document.querySelector('.wb-tab.on')?.textContent === 'Normal' && !document.querySelector('.wb-spin'), null, 20000).catch(() => {});
  const normal = await page.evaluate(() => document.querySelector('.wb-window .wb-state')?.textContent?.replace(/\s+/g, ' ').trim() ?? document.querySelectorAll('.wb-window .wb-row').length);
  check('level tab switches the board (empty board says "Be the first")', fake ? /Be the first/.test(String(normal)) : true, normal);
  await page.keyboard.press('q');
  await wait(() => document.querySelector('.wb-tab.on')?.textContent === 'Easy' && !!document.querySelector('.wb-window .wb-row'), null, 20000).catch(() => {});

  // ---- Race a ghost from the board ------------------------------------------------------------
  const target = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('.wb-window .wb-row'));
    const r = rows.find((x) => !x.classList.contains('you')) ?? rows[0];
    return r ? { id: r.querySelector('[data-wb="race"]')?.getAttribute('data-wb-id'), name: r.querySelector('.wb-name-txt')?.childNodes[0]?.textContent?.trim() } : null;
  });
  await page.click(`.wb-window [data-wb="race"][data-wb-id="${target?.id}"]`);
  await wait((z) => window.loamline.mode === 'riding' && window.loamline.world?.zoneId === z && !window.loamline.runStats.finished && !document.querySelector('.fin-time'), ZONE, 60000).catch(() => {});
  await wait(() => !!window.loamlineUi.ghostShare.race.rival, null, 30000).catch(() => {});
  const raced = await page.evaluate(() => ({ panel: !!document.querySelector('.wb-window'), active: window.loamlineUi.ghostShare.race.active, rival: window.loamlineUi.ghostShare.race.rival?.run.name ?? null, zone: window.loamline.currentZoneId }));
  check('Race closes the panel and starts the trail against that ghost', !raced.panel && raced.active && raced.rival === target?.name && raced.zone === ZONE, { raced, target });

  // ---- the server goes down: the run waits, survives a reload, then posts --------------------
  quietNet = true;
  const block = (route) => route.abort('internetdisconnected');
  await page.route(`${BASE}/api/lb/**`, block);
  const submitsBefore = fake ? fake.submits.length : 0;
  await page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 400) e.debugSim(1, {}, 12);
  });
  await wait(() => !!document.querySelector('.fin-time'), null, 60000);
  await wait(() => /later|back online/.test(document.querySelector('[data-wb-row]')?.textContent ?? ''), null, 30000).catch(() => {});
  const down = await rowText();
  check('server down: the row says it will post later', /will post later|back online/.test(down ?? ''), down);
  check('server down: the proof is kept', (await page.evaluate(() => window.loamlineBoards.pending().length)) === 1);
  await page.reload({ timeout: 180000 });
  await ready();
  await waitFrames(page, 3, 4000); // the start-up retry runs (and fails: still down)
  const afterReload = await page.evaluate(() => window.loamlineBoards.pending());
  check('the pending proof survives a reload', afterReload.length === 1 && afterReload[0].zoneId === ZONE, afterReload);
  await page.unroute(`${BASE}/api/lb/**`, block);
  quietNet = false;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await wait(() => window.loamlineBoards.pending().length === 0, null, 60000).catch(() => {});
  check('back online: the pending proof posts and leaves the queue', (await page.evaluate(() => window.loamlineBoards.pending().length)) === 0);
  if (fake) check('the server got it', fake.submits.length === submitsBefore + 1 && fake.submits.at(-1).status === 200, fake.submits.slice(submitsBefore));

  // ---- posting switched off: nothing is sent ----------------------------------------------------
  await page.evaluate(() => {
    window.loamline.profile.settings.worldPost = false;
    window.loamline.applySettings();
  });
  const n0 = fake ? fake.submits.length : 0;
  await ride(ZONE);
  await waitFrames(page, 3, 1500);
  const off = await rowText();
  check('posting off: the row says so and nothing is sent', /off/.test(off ?? '') && (!fake || fake.submits.length === n0), off);
  await page.evaluate(() => window.loamline.openMenu());
  await page.evaluate(() => document.querySelector('[data-action="open-settings"]')?.click());
  const setting = await page.evaluate(() => {
    const box = document.querySelector('#set-worldpost');
    return box ? { checked: box.checked, text: box.closest('.setting-row')?.textContent?.replace(/\s+/g, ' ').trim() } : null;
  });
  check('settings row: the switch and the privacy line', !!setting && setting.checked === false && /shown publicly\. Nothing else is sent/.test(setting.text), setting);
  await page.evaluate(() => {
    window.loamline.profile.settings.worldPost = true;
    window.loamline.applySettings();
  });

  // ---- a phone held sideways: the panel fits; Esc closes it ---------------------------------------
  await page.setViewportSize({ width: 640, height: 360 });
  await page.evaluate((z) => window.loamlineBoards.open(z, 'easy'), ZONE);
  await wait(() => !!document.querySelector('.wb-window .wb-row'), null, 20000).catch(() => {});
  const fit = await page.evaluate(() => {
    const w = document.querySelector('.wb-window');
    const b = w?.querySelector('.wb-body');
    const r = w?.getBoundingClientRect();
    return r && b ? { w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, sideways: b.scrollWidth > b.clientWidth + 1 } : null;
  });
  check('phone: the panel fits the screen, no sideways scroll', !!fit && fit.w <= fit.vw && fit.h <= fit.vh && !fit.sideways, fit);
  await shot('board-panel-phone');
  await page.keyboard.press('Escape');
  await waitFrames(page, 2, 100);
  check('Esc closes the panel', !(await page.evaluate(() => !!document.querySelector('.wb-window'))));

  // ---- no relay configured: the feature hides itself ---------------------------------------------
  await page.setViewportSize({ width: 1120, height: 630 });
  await page.evaluate(() => {
    sessionStorage.setItem('e2e-own-base', '1');
    localStorage.setItem('loamline_lb_base', 'off');
  });
  await page.reload({ timeout: 180000 });
  await ready();
  await page.evaluate(() => document.querySelector('[data-action="open-zones"]')?.click());
  await waitFrames(page, 3, 500);
  const hidden = await page.evaluate(() => ({ cards: document.querySelectorAll('.wb-card').length, hook: !!window.loamlineBoards, zones: document.querySelectorAll('.zone-card').length }));
  await page.evaluate(() => document.querySelector('[data-action="close-sub"]')?.click());
  await page.evaluate(() => document.querySelector('[data-action="open-settings"]')?.click());
  hidden.setting = await page.evaluate(() => !!document.querySelector('#set-worldpost'));
  check('no relay: no record lines, no setting, nothing running', hidden.zones === 9 && hidden.cards === 0 && !hidden.hook && !hidden.setting, hidden);

  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (err) {
  check('e2e ran to the end', false, String(err?.stack || err).slice(0, 600));
} finally {
  await browser.close().catch(() => {});
  if (fake) await fake.close();
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}
console.log(`\n${total - failures}/${total} checks passed`);
process.exit(failures ? 1 : 0);

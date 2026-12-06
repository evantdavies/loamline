// Installable + offline, tested for real in headless Chromium.
//
//   node tests/pwa/run.mjs            (builds three versions into a temp folder, ~1-2 minutes of builds)
//   PWA_PORT=5276 LAN_PORT=5277 PWA_TMP=/some/dir node tests/pwa/run.mjs
//
// What it does, like a GitHub Pages deploy under a sub-path (/loamline/, max-age=600 on every file):
//   1. build A, serve it, load it: manifest + icons + worker checked (installability), precache complete
//   2. offline: reload, menu, a full built-in trail, today's trail, garage, settings, lazy chunks,
//      a room create and a room invite say they need a connection
//   3. deploy B (a visible change: the build label): a normal revisit gets B at once; an old tab that
//      stays open gets the "Updated" notice (only in the menu, not in a ride) and can still load its
//      lazy chunks; offline still serves a complete B
//   4. deploy the kill switch: the worker unregisters and the caches are gone
//   5. the LAN host serves the same build over plain http: relay meta injected, content types right,
//      no worker registered (not a secure context)
import { spawnSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, waitFrames } from '../nav/lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const PORT = Number(process.env.PWA_PORT || 5276);
const LAN_PORT = Number(process.env.LAN_PORT || 5277);
const TMP = process.env.PWA_TMP || fs.mkdtempSync(path.join(os.tmpdir(), 'loamline-pwa-'));
const SITE = path.join(TMP, 'site');
const LIVE = path.join(SITE, 'loamline');
const BASE = `http://127.0.0.1:${PORT}/loamline/`;

let failed = 0;
let total = 0;
function check(name, ok, detail = '') {
  total++;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail !== '' ? `  (${typeof detail === 'string' ? detail : JSON.stringify(detail)})` : ''}`);
}

function build(label, extraEnv = {}) {
  const out = path.join(TMP, `build-${label}`);
  if (fs.existsSync(out) && !process.env.REBUILD) return out;
  const t0 = Date.now();
  const r = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir'], {
    cwd: root,
    env: { ...process.env, LOAMLINE_BUILD: label, ...extraEnv },
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    console.log(r.stdout, r.stderr);
    throw new Error(`build ${label} failed`);
  }
  console.log(`built ${label} in ${Math.round((Date.now() - t0) / 1000)} s`);
  return out;
}

/** "Deploy": replace the served folder, like a Pages push (old hashed files are gone). */
function deploy(dir) {
  fs.rmSync(LIVE, { recursive: true, force: true });
  fs.mkdirSync(SITE, { recursive: true });
  fs.cpSync(dir, LIVE, { recursive: true });
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
};
const hits = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  if (p === '/loamline') {
    res.writeHead(301, { location: '/loamline/' }).end();
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(SITE, p);
  if (!file.startsWith(SITE) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    hits.push(`404 ${p}`);
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
    return;
  }
  hits.push(p);
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=600' });
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const A = build('test-A');
const B = build('test-B');
const K = build('test-K', { LOAMLINE_SW: 'off' });
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
const errors = [];
const watch = (page, tag) => {
  page.on('pageerror', (e) => errors.push(`${tag} PAGEERROR ${e.message}`));
};

const ready = (page) => page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
const buildOf = (page) => page.evaluate(() => document.documentElement.dataset.build);
const swInfo = (page) =>
  page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const keys = await caches.keys();
    return { controlled: !!navigator.serviceWorker.controller, scope: reg?.scope ?? null, active: reg?.active?.state ?? null, keys };
  });
const swVersion = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const c = navigator.serviceWorker.controller;
        if (!c) return res(null);
        const on = (e) => {
          if (e.data?.type === 'll-version') {
            navigator.serviceWorker.removeEventListener('message', on);
            res(e.data.version);
          }
        };
        navigator.serviceWorker.addEventListener('message', on);
        c.postMessage('ll-version');
        setTimeout(() => res('timeout'), 4000);
      })
  );

async function rideToFinish(page, zone) {
  await page.evaluate((z) => {
    window.loamline.profile.seenIntro = true;
    window.loamline.startZone(z);
  }, zone);
  await page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.currentZoneId === z && !document.querySelector('.load-veil'), zone, { timeout: 120000 });
  return page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 200) e.debugSim(1, {}, 12);
    return { finished: e.runStats.finished, time: +e.runStats.finishTime.toFixed(2) };
  });
}

try {
  // ======================================================== 1. version A, installability
  deploy(A);
  const page = await ctx.newPage();
  watch(page, 'A');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(page);
  check('A loads', (await buildOf(page)) === 'test-A');
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    return !!reg?.active && reg.active.state === 'activated';
  }, null, { timeout: 60000 });
  const man = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    const url = new URL(link.getAttribute('href'), document.baseURI).href;
    const res = await fetch(url);
    const json = await res.json();
    const icons = [];
    for (const ic of json.icons) {
      const r = await fetch(new URL(ic.src, url));
      const blob = await r.blob();
      let size = null;
      if (ic.type === 'image/png') {
        const bmp = await createImageBitmap(blob);
        size = `${bmp.width}x${bmp.height}`;
      }
      icons.push({ src: ic.src, sizes: ic.sizes, purpose: ic.purpose, ok: r.ok, type: r.headers.get('content-type'), size });
    }
    return {
      type: res.headers.get('content-type'),
      json,
      start: new URL(json.start_url, url).href,
      scope: new URL(json.scope, url).href,
      icons,
      apple: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),
      appleOk: (await fetch(new URL(document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'), document.baseURI))).ok,
      theme: document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
      iosCapable: document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.getAttribute('content'),
    };
  });
  check('manifest served as JSON manifest', /manifest\+json/.test(man.type), man.type);
  check('manifest name / short_name', !!man.json.name && man.json.short_name === 'Loamline');
  check('start_url and scope are the sub-path', man.start === BASE && man.scope === BASE, { start: man.start, scope: man.scope });
  check('display fullscreen / standalone', ['fullscreen', 'standalone'].includes(man.json.display), man.json.display);
  check('theme + background colours', man.json.theme_color === '#0d0e11' && man.json.background_color === '#0d0e11' && man.theme === '#0d0e11');
  check('192 and 512 PNG icons, real sizes', man.icons.some((i) => i.size === '192x192' && i.purpose === 'any') && man.icons.some((i) => i.size === '512x512' && i.purpose === 'any'), man.icons);
  check('maskable icon', man.icons.some((i) => i.purpose === 'maskable' && i.size === '512x512' && i.ok));
  check('every icon fetches', man.icons.every((i) => i.ok && (i.size === null || i.sizes === i.size)));
  check('apple touch icon + iOS meta', man.appleOk && man.iosCapable === 'yes');
  const cdp = await ctx.newCDPSession(page);
  try {
    const inst = await cdp.send('Page.getInstallabilityErrors');
    check('Chromium installability check: no errors', inst.installabilityErrors.length === 0, inst.installabilityErrors);
  } catch (err) {
    check('Chromium installability check ran', false, String(err).slice(0, 120));
  }
  try {
    const am = await cdp.send('Page.getAppManifest');
    check('Chromium parsed the manifest without errors', am.errors.length === 0, am.errors);
  } catch (err) {
    check('Chromium manifest parse ran', false, String(err).slice(0, 120));
  }
  await cdp.detach().catch(() => {});
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready(page);
  let sw = await swInfo(page);
  check('worker controls the page, scope = sub-path', sw.controlled && sw.scope === BASE, sw);
  const pre = await page.evaluate(async () => {
    const key = (await caches.keys()).find((k) => k.startsWith('loamline-shell-'));
    const c = await caches.open(key);
    const urls = (await c.keys()).map((r) => new URL(r.url).pathname);
    return { key, count: urls.length, chunks: urls.filter((u) => /\/assets\/.*\.js$/.test(u)).map((u) => u.split('/').pop().replace(/-[\w-]{8}\.js$/, '')), music: urls.filter((u) => u.includes('/music/')).length, index: urls.some((u) => u.endsWith('/index.html')), sfx: urls.filter((u) => u.includes('/sfx/')).map((u) => u.split('/').pop().split('.')[0]).sort() };
  });
  check('precache: index + every lazy chunk, no music', pre.index && ['p2p', 'relay', 'local', 'PhotoMode', 'ClipExport', 'TrailBuilderUI', 'MusicEngine'].every((n) => pre.chunks.includes(n)) && pre.music === 0, pre);
  check('precache: the bike and weather sounds, no theme ambience (cached on first use)', pre.sfx.join(',') === 'bike,weather', pre.sfx);

  // Install entry: the browser's prompt is kept for the menu (simulated: headless never offers one).
  await page.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => {
      window.__prompted = true;
      return Promise.resolve();
    };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
  });
  await waitFrames(page, 2, 200);
  check('install prompt offered: Install entry in the main menu', await page.evaluate(() => !!document.querySelector('.menu-shell [data-pwa="install"]')));
  const instAudit = await page.evaluate(() => window.loamlineNav.audit());
  check('Install entry reachable on a pad / keys', instAudit.unreachable.length === 0 && instAudit.total >= 9, `${instAudit.reached}/${instAudit.total}`);
  await page.evaluate(() => document.querySelector('[data-pwa="install"]').click());
  await waitFrames(page, 2, 300);
  check('Install calls the browser prompt, then the entry goes', await page.evaluate(() => window.__prompted === true && !document.querySelector('[data-pwa="install"]')));
  {
    // Chromium here cannot emulate display-mode, so the installed window is faked for one page: the
    // media query answers "standalone", as it does in an installed app.
    const inst = await browser.newContext({ viewport: { width: 1120, height: 630 } });
    await inst.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q) => (/display-mode:\s*(standalone|fullscreen)/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false } : real(q));
    });
    const ip = await inst.newPage();
    await ip.goto(BASE, { waitUntil: 'domcontentloaded' });
    await ready(ip);
    await ip.evaluate(() => {
      const e = new Event('beforeinstallprompt', { cancelable: true });
      e.prompt = () => Promise.resolve();
      e.userChoice = Promise.resolve({ outcome: 'dismissed' });
      window.dispatchEvent(e);
    });
    await waitFrames(ip, 2, 200);
    check('running installed: no Install entry, no hint', await ip.evaluate(() => !document.querySelector('.menu-shell [data-pwa], .pwa-ios')));
    await inst.close();
  }
  {
    const ios = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    });
    const ip = await ios.newPage();
    await ip.goto(BASE, { waitUntil: 'domcontentloaded' });
    await ready(ip);
    const hint = await ip.evaluate(() => document.querySelector('.pwa-ios')?.textContent?.replace(/\s+/g, ' ').trim() ?? '');
    check('iOS Safari: one-line Add to Home Screen hint', /Add to Home Screen/.test(hint), hint);
    await ios.close();
  }
  // Recorded music: cached on first play, not before; offline, an uncached track fails as it always did.
  const mus = await page.evaluate(async () => {
    const m = await (await fetch('music/manifest.json')).json();
    const files = [];
    for (const th of Object.values(m.themes ?? {})) for (const v of Object.values(th)) if (typeof v === 'string' && v.endsWith('.mp3')) files.push(v);
    return { files: files.slice(0, 1), raw: JSON.stringify(m).match(/[\w/.-]+\.mp3/g)?.slice(0, 2) ?? [] };
  });
  const tracks = mus.raw.map((f) => (f.startsWith('music/') ? f : `music/${f.replace(/^\/+/, '')}`));
  if (tracks.length === 2) {
    const got = await page.evaluate(async (u) => (await fetch(u)).ok, tracks[0]);
    const inCache = await page.evaluate(async (u) => !!(await (await caches.open('loamline-music-v1')).match(new URL(u, location.href).href)), tracks[0]);
    check('a played track is kept in the music cache', got && inCache, tracks[0]);
  } else console.log('     (music manifest lists no tracks: music cache not checked)', mus);

  // ======================================================== 2. offline with A
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready(page);
  check('offline: reload serves the game', (await buildOf(page)) === 'test-A');
  check('offline: main menu drawn', await page.evaluate(() => !!document.querySelector('.menu-shell .nav-btn')));
  const r1 = await rideToFinish(page, 'honey_run');
  check('offline: full ride on Honey Run', r1.finished, r1);
  check('offline: the recorded bike sounds played (from the precache)', await page.evaluate(() => window.loamline.sound.soundscapeState.bike === true));
  check('offline: finish card shown', await page.evaluate(() => !!document.querySelector('.fin-time')));
  const daily = await page.evaluate(() => {
    const d = new Date();
    // Today's trail is a version-2 id since the realism overhaul (src/world/gen/codec.ts).
    return `gen:2.d${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  });
  const r2 = await rideToFinish(page, daily);
  check(`offline: full ride on today's trail (${daily})`, r2.finished, r2);
  await page.evaluate(() => window.loamline.openGarage());
  await page.waitForFunction(() => window.loamline.mode === 'garage', null, { timeout: 30000 });
  check('offline: garage', await page.evaluate(() => document.querySelectorAll('[data-gtab]').length === 3));
  await page.evaluate(() => window.loamline.openMenu());
  await page.waitForFunction(() => window.loamline.mode === 'menu');
  await page.evaluate(() => document.querySelector('[data-action="open-settings"]').click());
  check('offline: settings', await page.evaluate(() => !!document.querySelector('#set-fov')));
  await page.evaluate(() => document.querySelector('[data-action="close-sub"]').click());
  // Lazy chunks: the trail builder and photo mode load from the cache.
  await page.evaluate(() => document.querySelector('[data-action="open-zones"]').click());
  await page.evaluate(() => document.querySelector('[data-tg-act="builder"]')?.click());
  const builder = await page.waitForFunction(() => !!document.querySelector('.tb-veil'), null, { timeout: 30000 }).then(() => true, () => false);
  check('offline: trail builder chunk loads', builder);
  await page.evaluate(() => document.querySelector('[data-tb-act="close"]')?.click());
  await page.evaluate(() => document.querySelector('[data-action="close-sub"]')?.click());
  // Multiplayer: says it needs a connection.
  await page.evaluate(() => document.querySelector('[data-action="open-mp"]').click());
  await page.waitForFunction(() => !!document.querySelector('[data-mp="create"]'), null, { timeout: 20000 });
  await page.evaluate(() => document.querySelector('[data-mp="create"]').click());
  await waitFrames(page, 3, 300);
  const mpMsg = await page.evaluate(() => ({ alert: document.querySelector('.mp-alert')?.textContent ?? '', status: window.loamline.net.state.status, onLine: navigator.onLine }));
  check('offline: Create room says it needs a connection, does not hang', /offline/i.test(mpMsg.alert) && mpMsg.status === 'idle', mpMsg);
  await page.goto(`${BASE}?room=K7MQX`, { waitUntil: 'domcontentloaded' });
  await ready(page);
  await waitFrames(page, 3, 300);
  const invite = await page.evaluate(() => document.querySelector('.mp-alert')?.textContent ?? document.querySelector('.panel-backdrop')?.textContent?.slice(0, 200) ?? '');
  check('offline: a room invite says it needs a connection', /offline/i.test(invite), invite.slice(0, 120));
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(page);
  if (tracks.length === 2) {
    const off = await page.evaluate(async ([a, b]) => {
      const one = await fetch(a).then((r) => r.ok, () => false);
      const two = await fetch(b).then((r) => (r.ok ? 'served' : 'http ' + r.status), () => 'failed');
      return { cached: one, uncached: two };
    }, tracks);
    check('offline: the cached track plays, an uncached one fails like before', off.cached && off.uncached === 'failed', off);
  }
  check('offline: music fetches fail over to the generated score (no page errors)', errors.length === 0, errors.slice(0, 3));
  await ctx.setOffline(false);

  // A second tab that stays open on A (in the menu) and a third in a ride.
  const old = await ctx.newPage();
  watch(old, 'oldtab');
  await old.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(old);
  const riding = await ctx.newPage();
  watch(riding, 'ridetab');
  await riding.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(riding);
  await riding.evaluate(() => {
    window.loamline.profile.seenIntro = true;
    window.loamline.startZone('honey_run');
  });
  await riding.waitForFunction(() => window.loamline.mode === 'riding');
  const vA = await swVersion(page);

  // ======================================================== 3. deploy B
  deploy(B);
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(page);
  check('normal revisit after the deploy gets B at once', (await buildOf(page)) === 'test-B', await buildOf(page));
  await page.waitForFunction(async (vA) => {
    const reg = await navigator.serviceWorker.getRegistration();
    return !!reg?.active && reg.active.state === 'activated' && !reg.waiting && !reg.installing && !!navigator.serviceWorker.controller;
  }, vA, { timeout: 90000 });
  let vB = await swVersion(page);
  for (let i = 0; i < 40 && vB === vA; i++) {
    await page.waitForTimeout(500);
    vB = await swVersion(page);
  }
  check('the new worker took over without any player action', vB && vB !== vA && vB !== 'timeout', { vA, vB, ms: Date.now() - t0 });
  await old.waitForFunction(() => document.querySelector('.pwa-update')?.classList.contains('on'), null, { timeout: 30000 }).catch(() => {});
  check('old tab in the menu: "Updated" notice shown', await old.evaluate(() => document.querySelector('.pwa-update')?.classList.contains('on')));
  check('old tab is still A (never reloaded for the player)', (await buildOf(old)) === 'test-A');
  check('tab in a ride: no notice mid-ride', await riding.evaluate(() => !document.querySelector('.pwa-update')?.classList.contains('on') && window.loamline.mode === 'riding'));
  await riding.evaluate(() => window.loamline.openMenu());
  await riding.waitForFunction(() => document.querySelector('.pwa-update')?.classList.contains('on'), null, { timeout: 10000 }).catch(() => {});
  check('ride over, back in the menu: notice appears', await riding.evaluate(() => document.querySelector('.pwa-update')?.classList.contains('on')));
  // The old tab's lazy chunk is no longer on the server: it must come from the previous cache.
  await old.evaluate(() => document.querySelector('[data-action="open-zones"]').click());
  await old.evaluate(() => document.querySelector('[data-tg-act="builder"]')?.click());
  const oldLazy = await old.waitForFunction(() => !!document.querySelector('.tb-veil'), null, { timeout: 30000 }).then(() => true, () => false);
  check('old tab can still load its lazy chunks after the deploy', oldLazy);
  await old.evaluate(() => {
    document.querySelector('[data-tb-act="close"]')?.click();
    document.querySelector('[data-action="close-sub"]')?.click();
  });
  await waitFrames(old, 2, 200);
  await old.evaluate(() => document.querySelector('.pwa-update [data-pwa="reload"]')?.click());
  await old.waitForFunction(() => document.documentElement.dataset.build === 'test-B' && !!window.loamline?.world, null, { timeout: 120000 }).catch(() => {});
  check('Reload on the notice brings the old tab to B', (await buildOf(old)) === 'test-B');
  sw = await swInfo(page);
  check('old caches deleted on activate (current + one previous kept)', sw.keys.filter((k) => k.startsWith('loamline-shell-')).length <= 2, sw.keys);
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready(page);
  check('offline after the update: B, complete', (await buildOf(page)) === 'test-B');
  const r3 = await rideToFinish(page, 'red_mesa');
  check('offline B: full ride on Red Mesa', r3.finished, r3);
  await ctx.setOffline(false);
  await old.close();
  await riding.close();

  // ======================================================== 4. kill switch
  deploy(K);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ready(page);
  check('kill-switch build served on revisit', (await buildOf(page)) === 'test-K');
  const gone = await page
    .waitForFunction(async () => {
      const regs = await navigator.serviceWorker.getRegistrations();
      const keys = (await caches.keys()).filter((k) => k.startsWith('loamline-'));
      return regs.length === 0 && keys.length === 0;
    }, null, { timeout: 60000, polling: 500 })
    .then(() => true, () => false);
  check('kill switch: worker unregistered and caches deleted', gone, await swInfo(page));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready(page);
  check('kill switch: page no longer controlled', !(await page.evaluate(() => !!navigator.serviceWorker.controller)));
  await ctx.setOffline(true);
  const offlineNow = await page.reload({ timeout: 15000, waitUntil: 'domcontentloaded' }).then(() => 'loaded', (e) => 'failed');
  check('kill switch: nothing left to serve offline (expected)', offlineNow === 'failed', offlineNow);
  await ctx.setOffline(false);
  check('no page errors', errors.length === 0, errors.slice(0, 5));
  await page.close();
} catch (err) {
  check('pwa test completed', false, String(err?.stack ?? err).split('\n').slice(0, 4).join(' | '));
}
await ctx.close();

// ======================================================== 5. LAN host, plain http
const lan = spawn(process.execPath, [path.join(root, 'relay/lan-host.mjs'), B, '--port', String(LAN_PORT), '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
try {
  await new Promise((r) => setTimeout(r, 1500));
  const get = async (p) => {
    const res = await fetch(`http://127.0.0.1:${LAN_PORT}/${p}`);
    return { type: res.headers.get('content-type'), body: p.endsWith('.html') || p === '' ? await res.text() : '' , status: res.status };
  };
  const idx = await get('');
  check('LAN host: relay meta injected', idx.body.includes('name="loamline-relay"') && idx.body.includes('rel="manifest"'));
  const types = {
    'manifest.webmanifest': /application\/manifest\+json/,
    'sw.js': /javascript/,
    'icons/icon-192.png': /image\/png/,
    'icons/icon.svg': /image\/svg\+xml/,
  };
  const mp3 = fs.readdirSync(path.join(B, 'music')).flatMap((d) => (fs.statSync(path.join(B, 'music', d)).isDirectory() ? fs.readdirSync(path.join(B, 'music', d)).filter((f) => f.endsWith('.mp3')).map((f) => `music/${d}/${f}`) : []))[0];
  if (mp3) types[mp3] = /audio\/mpeg/;
  for (const [p, re] of Object.entries(types)) {
    const r = await get(p);
    check(`LAN host: ${p} served as ${r.type}`, r.status === 200 && re.test(r.type ?? ''));
  }
  // A real device on the LAN sees http://<ip>: not a secure context, so no worker.
  const b2 = await launch({ args: [`--host-resolver-rules=MAP lan.test 127.0.0.1`] });
  const p2 = await b2.newPage();
  await p2.goto(`http://lan.test:${LAN_PORT}/`);
  await p2.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
  await p2.waitForTimeout(2000);
  const lanSw = await p2.evaluate(async () => ({ secure: window.isSecureContext, regs: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : 'no api', relay: !!document.querySelector('meta[name="loamline-relay"]') }));
  check('LAN host over plain http: game runs, no worker registers', !lanSw.secure && (lanSw.regs === 0 || lanSw.regs === 'no api') && lanSw.relay, lanSw);
  await b2.close();
} catch (err) {
  check('LAN host test completed', false, String(err).slice(0, 200));
} finally {
  lan.kill();
}

await browser.close();
server.close();
console.log(`\n${total - failed}/${total} checks passed${process.env.PWA_TMP ? '' : ` (builds in ${TMP})`}`);
process.exit(failed ? 1 : 0);

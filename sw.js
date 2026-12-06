const LL_VERSION = "be0bffe573b6";
const LL_PRECACHE = ["assets/ClipExport-BRWd5d8b.js","assets/MusicEngine-FBDA2ybW.js","assets/MusicScore-Ds4nSOQ3.js","assets/PhotoMode-kZWwcOg0.js","assets/RecordedMusic-CO8lK35x.js","assets/TrailBuilderUI-DpK8vCNv.js","assets/TrailBuilderUI-hLLMEanR.css","assets/captureShared-DtNtvcLn.js","assets/common-BokmEV9Y.js","assets/index-BSPmXOGA.css","assets/index-T_4cuUba.js","assets/local-_tXoY66v.js","assets/p2p-CvWZ0K6i.js","assets/relay-CrNXZNkt.js","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-192.png","icons/maskable-512.png","index.html","manifest.webmanifest","sfx/bike.0c4cae7daf.mp3","sfx/weather.21a63125e1.mp3"];
/* Loamline service worker. Hand-written, no dependencies.
 *
 * The build (tools/pwa/swPlugin.ts) prepends two constants to this file:
 *   LL_VERSION   a hash of everything precached: a new build always means a new worker
 *   LL_PRECACHE  the app shell: index.html, the manifest, icons and every built asset (lazy chunks too)
 *
 * Strategy
 *   page loads (navigations), index.html, the manifest   network first, 3.5 s timeout, then cache
 *   built assets (hashed names)                          cache first, then network (and keep it)
 *   music/*.mp3                                          cache on first play, bounded (MUSIC_LIMIT)
 *   music/manifest.json                                  network first, then cache
 *   sfx/* (sound bundles, content-hashed names)          cache first; bike and weather are precached,
 *                                                        a theme's ambience is kept once heard
 *   Google Fonts                                         cache first, refreshed in the background
 *   everything else (multiplayer, other sites)           not touched
 *
 * Updates: a new worker precaches its version, takes over at once (skipWaiting + claim) and deletes
 * every older Loamline shell cache except the one before it, so a tab still running the previous
 * version can load its lazy chunks. The page decides when to tell the player (never mid-ride).
 *
 * Kill switch: building with LOAMLINE_SW=off ships a different sw.js (see swPlugin.ts) that deletes
 * the caches and unregisters itself, and a page that unregisters any worker it finds.
 */
/* global LL_VERSION, LL_PRECACHE */
const SHELL = `loamline-shell-${LL_VERSION}`;
const MUSIC = 'loamline-music-v1';
const FONTS = 'loamline-fonts-v1';
const SFX = 'loamline-sfx-v1';
const META = 'loamline-meta';
const MUSIC_LIMIT = 48 * 1024 * 1024;
const NET_TIMEOUT = 3500;

const scopeUrl = new URL(self.registration.scope);
const inScope = (url) => url.origin === scopeUrl.origin && url.pathname.startsWith(scopeUrl.pathname);
const rel = (url) => url.pathname.slice(scopeUrl.pathname.length);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      // Straight from the network, never from the HTTP cache: a stale file here would be kept for good.
      await Promise.all(
        LL_PRECACHE.map(async (path) => {
          const url = new URL(path, scopeUrl).href;
          const res = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
          if (!res.ok) throw new Error(`precache ${path}: ${res.status}`);
          await cache.put(url, res);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Keep this version and the one before it; drop everything older.
      const meta = await caches.open(META);
      const histRes = await meta.match('history');
      let history = [];
      try {
        history = histRes ? await histRes.json() : [];
      } catch {
        history = [];
      }
      if (!Array.isArray(history)) history = [];
      history = history.filter((v) => typeof v === 'string' && v !== SHELL);
      history.push(SHELL);
      history = history.slice(-2);
      await meta.put('history', new Response(JSON.stringify(history), { headers: { 'content-type': 'application/json' } }));
      for (const key of await caches.keys()) {
        if (key.startsWith('loamline-shell-') && !history.includes(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

async function networkFirst(request, cacheName, fallbackPath) {
  const cache = await caches.open(cacheName);
  try {
    // Revalidate past the HTTP cache (GitHub Pages sends max-age=600): a deploy shows up at once.
    const fresh = new Request(request.url, { cache: 'no-cache', credentials: 'same-origin' });
    let res = await Promise.race([fetch(fresh), timeout(NET_TIMEOUT)]);
    const isHtml = (res && res.headers.get('content-type') || '').includes('text/html');
    if (res && res.ok && res.type === 'basic' && !res.redirected && (fallbackPath !== 'index.html' || isHtml)) {
      const key = fallbackPath ? new URL(fallbackPath, scopeUrl).href : request;
      cache.put(key, res.clone()).catch(() => {});
    }
    // A page load may not be answered with a followed redirect: hand the browser the redirect instead.
    if (res.redirected && request.mode === 'navigate') res = Response.redirect(res.url, 302);
    return res;
  } catch (err) {
    const hit =
      (fallbackPath && (await cache.match(new URL(fallbackPath, scopeUrl).href))) ||
      (await cache.match(request, { ignoreSearch: true })) ||
      (fallbackPath && (await caches.match(new URL(fallbackPath, scopeUrl).href))) ||
      (await caches.match(request, { ignoreSearch: true }));
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.type === 'basic') {
    const cache = await caches.open(SHELL);
    cache.put(request, res.clone()).catch(() => {});
  }
  return res;
}

/**
 * Recorded soundtrack: kept after the first play, oldest dropped past MUSIC_LIMIT. Offline misses fail as before.
 * Tracks are requested as `…mp3?v=<manifest version>`: the cache key is the whole URL, so a re-cut track
 * (new version) is fetched again and never answered with the old audio, whose loop points would not match.
 */
async function music(request) {
  const cache = await caches.open(MUSIC);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.type === 'basic' && res.status === 200) {
    const body = await res.clone().arrayBuffer();
    if (body.byteLength <= MUSIC_LIMIT / 2) {
      await cache.put(request.url, new Response(body, { headers: res.headers }));
      queueTrim(cache, request.url, body.byteLength);
    }
  }
  return res;
}

// Stems are fetched in parallel: the size list is read, changed and written one request at a time.
let trimChain = Promise.resolve();
function queueTrim(cache, url, size) {
  trimChain = trimChain.then(() => trimMusic(cache, url, size)).catch(() => {});
}

async function trimMusic(cache, url, size) {
  const meta = await caches.open(META);
  const r = await meta.match('music');
  let list = [];
  try {
    list = r ? await r.json() : [];
  } catch {
    list = [];
  }
  if (!Array.isArray(list)) list = [];
  list = list.filter((e) => e && typeof e.url === 'string');
  // Other versions of the same file are dead weight: drop them.
  const samePath = (a, b) => {
    try {
      const ua = new URL(a);
      const ub = new URL(b);
      return ua.origin === ub.origin && ua.pathname === ub.pathname;
    } catch {
      return false;
    }
  };
  for (const e of list) if (e.url !== url && samePath(e.url, url)) await cache.delete(e.url);
  list = list.filter((e) => !samePath(e.url, url));
  list.push({ url, size });
  let total = list.reduce((s, e) => s + (Number(e.size) || 0), 0);
  while (total > MUSIC_LIMIT && list.length > 1) {
    const old = list.shift();
    total -= Number(old.size) || 0;
    await cache.delete(old.url);
  }
  // Anything in the cache the list does not know about (a lost entry) is removed, so nothing grows unseen.
  const known = new Set(list.map((e) => e.url));
  for (const req of await cache.keys()) {
    if (!known.has(req.url) && !req.url.endsWith('/music/manifest.json')) await cache.delete(req);
  }
  await meta.put('music', new Response(JSON.stringify(list), { headers: { 'content-type': 'application/json' } }));
}

/**
 * Sound bundles. The name carries a content hash, so a cached copy is never stale. The precached
 * ones (bike, weather) are found in the shell cache; a theme's ambience is kept in its own cache on
 * first use, and older versions of the same set are dropped then.
 */
async function sfx(request, path) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.type === 'basic' && res.status === 200) {
    const cache = await caches.open(SFX);
    const set = path.slice('sfx/'.length).split('.')[0];
    for (const req of await cache.keys()) {
      if (req.url !== request.url && rel(new URL(req.url)).startsWith(`sfx/${set}.`)) await cache.delete(req);
    }
    await cache.put(request, res.clone());
  }
  return res;
}

async function fonts(request) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(request);
  const refresh = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  if (hit) return hit;
  const res = await refresh;
  if (res) return res;
  return Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(fonts(req));
    return;
  }
  if (!inScope(url)) return;
  const path = rel(url);
  if (path === '' || path === 'index.html') {
    event.respondWith(networkFirst(req, SHELL, 'index.html'));
    return;
  }
  // Any other file opened as a page (the manifest, an icon, a track) is not the app: leave it to the browser,
  // so it can never be stored as, or answered with, index.html.
  if (req.mode === 'navigate') return;
  if (path === 'manifest.webmanifest' || path === 'sw.js') {
    if (path === 'manifest.webmanifest') event.respondWith(networkFirst(req, SHELL, null));
    return;
  }
  if (path.startsWith('music/')) {
    if (path === 'music/manifest.json') event.respondWith(networkFirst(req, MUSIC, null));
    else if (req.headers.has('range')) return;
    else event.respondWith(music(req));
    return;
  }
  if (path.startsWith('sfx/')) {
    if (!req.headers.has('range')) event.respondWith(sfx(req, path));
    return;
  }
  if (path.startsWith('assets/') || path.startsWith('icons/')) {
    event.respondWith(cacheFirst(req));
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'll-version' && event.source) event.source.postMessage({ type: 'll-version', version: LL_VERSION });
});

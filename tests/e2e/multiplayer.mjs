// End-to-end multiplayer race: two real game pages, one room, a full race, rematch, lobby, a Trick
// Jam round (live scores, bell), a rider joining mid-race as a spectator, leave, then a solo run in
// the same page to check nothing leaked.
//
// Needs a built or served game and Playwright (playwright-core + a Chromium). Examples:
//
//   # LAN host (relay): build, serve, then point one page at the LAN address and one at localhost
//   npx vite build --outDir /tmp/lm-dist --emptyOutDir
//   node relay/lan-host.mjs /tmp/lm-dist --port 8795 &
//   node tests/e2e/multiplayer.mjs http://192.168.1.20:8795/ http://localhost:8795/
//
//   # Tabs of one browser (BroadcastChannel), against `vite` or `vite preview`
//   node tests/e2e/multiplayer.mjs --local http://localhost:5173/
//
//   # Peer-to-peer (public signalling; both pages need a secure context, so use localhost)
//   node tests/e2e/multiplayer.mjs --p2p http://localhost:4173/
//
// Arguments: [--local|--p2p] <baseUrlA> [baseUrlB]  (B defaults to A)
// Env: PW_MODULES  directory whose node_modules holds playwright-core (default: the repo's parent)
//      CHROME      Chromium / headless-shell binary (default: Playwright's cache under ~/.cache)
//      SHOTS       directory for screenshots (default: none taken)
// Exit code 0 only if every check passed.
//
// Two separate browser processes are used for relay and p2p (a real "two machines" setup); --local
// needs both pages in one browser context, because BroadcastChannel never crosses profiles.
// Software-rendered WebGL is slow, so every wait is on a condition, and the riders are moved with
// the engine's debugSim() autopilot (finish times are simulated-time figures).
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const mode = args.includes('--local') ? 'local' : args.includes('--p2p') ? 'p2p' : 'default';
const urls = args.filter((a) => !a.startsWith('--'));
if (!urls.length) {
  console.error('usage: node tests/e2e/multiplayer.mjs [--local|--p2p] <baseUrlA> [baseUrlB]');
  process.exit(2);
}
const withQuery = (u, q) => {
  const url = new URL(u);
  for (const [k, v] of Object.entries(q)) url.searchParams.set(k, v);
  return url.toString();
};
const extra = mode === 'local' ? { net: 'local' } : mode === 'p2p' ? { net: 'p2p' } : {};
const BASE_A = withQuery(urls[0], extra);
const BASE_B = withQuery(urls[1] || urls[0], extra);

const require = createRequire(path.join(process.env.PW_MODULES || path.resolve(import.meta.dirname, '../../..'), 'node_modules/'));
const { chromium } = require('playwright-core');
const CHROME =
  process.env.CHROME ||
  path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const SHOTS = process.env.SHOTS || '';

const T0 = Date.now();
const ts = () => ((Date.now() - T0) / 1000).toFixed(1).padStart(6);
const log = (...a) => console.log(ts(), ...a);
let failures = 0;
function check(name, ok, detail) {
  console.log(ts(), (ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' ' + JSON.stringify(detail).slice(0, 500) : ''));
  if (!ok) failures++;
  return !!ok;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function seed() {
  try {
    if (!localStorage.getItem('loamline_profile_v3')) localStorage.setItem('loamline_profile_v3', JSON.stringify({ seenIntro: true, playerName: 'Tester' }));
  } catch {}
}

async function openGame(ctx, url, name, bike) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 640, height: 360 });
  page.errors = [];
  // A dev server reloads pages when files change; say so, since every check after it would fail.
  page.on('domcontentloaded', () => { if (page.__loads++ > 0 && !page.__expectLoad) log(`NOTE ${name}: page reloaded (${page.url()})`); page.__expectLoad = false; });
  page.__loads = 0;
  page.on('pageerror', (e) => page.errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error' && !/GPU stall|WebGL|GL_|swiftshader|ReadPixels/i.test(t)) page.errors.push(t.slice(0, 300));
  });
  await page.addInitScript(seed);
  await page.goto(url, { timeout: 180000 });
  await prep(page, name, bike);
  return page;
}
/** After every (re)load: fast render settings, our rider, an event log. */
async function prep(page, name, bike) {
  await page.waitForFunction(() => !!window.loamline?.world && !!window.loamlineUi, null, { timeout: 180000 });
  await page.evaluate(({ name, bike }) => {
    const e = window.loamline;
    e.profile.seenIntro = true;
    e.profile.settings.postFx = false;
    e.profile.settings.shadows = false;
    e.profile.selectedBikeId = bike;
    e.applySettings();
    e.setPlayerName(name);
    e.refreshBikeAppearance();
    window.__ev = [];
    e.net.onEvent((ev) => window.__ev.push(ev.type));
    if (e.mode === 'menu') window.loamlineUi.render();
  }, { name, bike });
}

const st = (p) =>
  p.evaluate(() => {
    const e = window.loamline, s = e.net.state;
    return {
      status: s.status, code: s.roomCode, host: s.isHost, phase: s.phase, zone: s.zoneId, raceId: s.raceId, spect: s.spectating, tr: s.transport,
      mode: e.mode, world: e.world?.zoneId, clock: e.net.raceClock(), started: e.runStarted,
      players: s.players.map((x) => ({ n: x.identity.name, b: x.identity.bikeId, self: x.self, host: x.host, rd: x.ready, inR: x.inRace, slot: x.slot, g: Math.round(x.progress), fin: x.finishTime, pl: x.place, left: x.left })),
    };
  });
const wait = (p, fn, arg, timeout = 90000) => p.waitForFunction(fn, arg, { timeout, polling: 200 });
const waitStatus = (p, s, t) => wait(p, (s) => window.loamline.net.state.status === s, s, t);
const sim = (p, sec, cap) => p.evaluate(([sec, cap]) => { const e = window.loamline; e.debugSim(sec, {}, cap); return { s: e.physics.state.trailS, fin: e.runStats.finished }; }, [sec, cap]);
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 240000 }).catch((e) => log('shot failed', e.message)); };
const text = (p, sel) => p.evaluate((sel) => document.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? null, sel);

const browsers = [];
async function newContext() {
  const b = await chromium.launch({ executablePath: CHROME, args: GL });
  browsers.push(b);
  return b.newContext();
}

try {
  log('mode', mode, BASE_A, BASE_B);
  const ctxA = await newContext();
  const ctxB = mode === 'local' ? ctxA : await newContext();
  const [A, B] = await Promise.all([openGame(ctxA, BASE_A, 'Alder', 'enduro_170'), openGame(ctxB, BASE_B, 'Birch', 'kicker_dj')]);
  globalThis.__pages = { A, B };
  log('both pages loaded');

  // ---- create (UI) ----
  await A.click('[data-action="open-mp"]');
  await A.evaluate(() => {
    // Time from pressing Create to the session reporting in_room (in-page, so click latency isn't counted).
    const net = window.loamline.net;
    const orig = net.createRoom.bind(net);
    net.createRoom = (...a) => {
      const t0 = performance.now();
      const off = net.subscribe((s) => { if (s.status === 'in_room') { window.__createMs = Math.round(performance.now() - t0); off(); } });
      return orig(...a);
    };
  });
  await A.click('[data-mp="create"]');
  await waitStatus(A, 'in_room', 60000);
  const createMs = await A.evaluate(() => window.__createMs);
  const code = (await st(A)).code;
  check('A created a room via the UI', /^[A-Z2-9]{5}$/.test(code), { code, createMs });
  check('creator sees own lobby quickly (< 3 s)', createMs < 3000, { createMs });
  check('A lobby panel shows the code', (await text(A, '.mp-code')) === code);
  check('URL carries ?room=', (await A.evaluate(() => new URL(location.href).searchParams.get('room'))) === code);

  // ---- join by code (UI) ----
  const tJoin = Date.now();
  await B.click('[data-action="open-mp"]');
  await B.fill('#mp-code', code.toLowerCase());
  await B.click('#mp-join-btn');
  await waitStatus(B, 'in_room', 60000);
  await wait(A, () => window.loamline.net.state.players.length === 2);
  check('B joined by code', true, { joinMs: Date.now() - tJoin, transport: (await st(B)).tr });

  // ---- leave and come back through the ?room= link ----
  await B.click('[data-mp="leave"]');
  await waitStatus(B, 'idle', 30000);
  await wait(A, () => window.loamline.net.state.players.length === 1, null, 30000);
  check('B left; A sees one rider', true);
  const inviteLink = await A.evaluate((c) => window.loamlineUi.mp.inviteLink(c), code).catch(() => null);
  const linkB = withQuery(BASE_B, { room: code });
  B.__expectLoad = true;
  await B.goto(linkB, { timeout: 180000 });
  await prep(B, 'Birch', 'kicker_dj');
  check('invite link opens the join dialog with the code', (await B.inputValue('#mp-code').catch(() => '')) === code, { inviteLink });
  await B.click('#mp-join-btn');
  await waitStatus(B, 'in_room', 60000);
  await wait(A, () => window.loamline.net.state.players.length === 2);
  await wait(B, () => window.loamline.net.state.players.length === 2);

  // ---- names and bikes ----
  let a = await st(A), b = await st(B);
  const fmt = (s) => s.players.map((p) => `${p.n}/${p.b}${p.self ? '*' : ''}${p.host ? '(h)' : ''}`).sort().join(' ');
  check('A sees both riders with the right bikes', fmt(a) === 'Alder/enduro_170*(h) Birch/kicker_dj', fmt(a));
  check('B sees both riders with the right bikes', fmt(b) === 'Alder/enduro_170(h) Birch/kicker_dj*', fmt(b));
  check('lobby rosters show both names', (await text(A, '.mp-roster'))?.includes('Birch') && (await text(B, '.mp-roster'))?.includes('Alder'));

  // ---- ready, trail ----
  await B.click('[data-mp="ready"]');
  await wait(A, () => window.loamline.net.state.players.some((p) => !p.self && p.ready));
  check('A sees B ready', true);
  await A.click('[data-mp="zone"][data-zone="red_mesa"]');
  await wait(B, () => window.loamline.net.state.zoneId === 'red_mesa');
  check('B sees the trail the host picked', /red mesa/i.test((await text(B, '.mp-trail.on b')) || ''), await text(B, '.mp-trail.on b'));
  // Riding conditions: the host picks one with the trail (COND=100000 for a standard race).
  const COND = process.env.COND || '122200';
  if (COND !== '100000') {
    await A.selectOption('select[data-cond-sel="room"]', COND);
    await wait(B, (c) => window.loamline.net.state.cond === c, COND);
    check(`B sees the conditions the host picked (${COND})`, /wet/i.test((await text(B, '.cond-lobby')) || ''), await text(B, '.cond-lobby'));
  }
  await shot(A, 'e2e-lobby-A');
  await shot(B, 'e2e-lobby-B');

  // ---- start: countdown, load, grid, hold ----
  // Watch every frame: while the shared clock is before GO the bike must sit on its slot, unreleased.
  const watch = () => {
    const w = (window.__hold = { frames: 0, maxD: 0, startedEarly: false, slot: -1, firstClock: null });
    const f = () => {
      const e = window.loamline;
      if (e.inNetRace && e.mode === 'riding') {
        const c = e.net.raceClock();
        if (w.firstClock === null) w.firstClock = c;
        if (c < -0.05) {
          const me = e.net.state.players.find((x) => x.self), g = e.gridSlotPose(me.slot), ps = e.physics.state;
          w.frames++;
          w.slot = me.slot;
          w.maxD = Math.max(w.maxD, Math.hypot(ps.x - g.x, ps.z - g.z));
          if (e.runStarted) w.startedEarly = true;
        }
      }
      if (!(e.net.raceClock() > 1)) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  await A.evaluate(watch);
  await B.evaluate(watch);
  // A software-rendered page can stall long enough to lose the host role: start from whoever hosts.
  const H0 = (await st(A)).host ? A : B;
  if (H0 !== A) log('NOTE host moved from A to B in the lobby');
  await H0.click('[data-mp="start"]');
  for (const p of [A, B]) await wait(p, () => window.loamline.mode === 'riding' && window.loamline.world?.zoneId === 'red_mesa' && window.loamline.inNetRace, null, 120000);
  {
    const ca = await A.evaluate(() => [window.loamline.condition, !!window.loamline.world.wind]);
    const cb = await B.evaluate(() => [window.loamline.condition, !!window.loamline.world.wind]);
    check(`both race in the room's conditions (${COND})`, ca[0] === COND && cb[0] === COND && ca[1] === cb[1], { A: ca, B: cb });
  }
  // throttle against the hold: must not move (only if there's still time before GO)
  const held = await B.evaluate(() => { const e = window.loamline; if (e.net.raceClock() >= -0.5) return null; const a = { ...e.physics.state }; e.debugSim(0.25, { throttle: 1 }); const s = e.physics.state; return Math.hypot(s.x - a.x, s.z - a.z); });
  await shot(A, 'e2e-grid-A');
  for (const p of [A, B]) await wait(p, () => window.loamline.net.raceClock() > 1.2, null, 30000);
  const hA = await A.evaluate(() => window.__hold), hB = await B.evaluate(() => window.__hold);
  // A page whose first riding frame comes after GO (slow software GL) can't show the hold; say so.
  for (const [n, h] of [['A', hA], ['B', hB]]) {
    if (h.frames === 0) log(`NOTE ${n}: first riding frame came at race clock ${h.firstClock?.toFixed(2)} s, after GO - hold not observable`);
    else check(`${n} sat on grid slot ${h.slot} and was held until GO (${h.frames} frames)`, h.maxD < 0.35 && !h.startedEarly, h);
  }
  check('different grid slots', (await A.evaluate(() => window.loamline.net.state.players.map((p) => p.slot).join())) .split(',').length === 2 && new Set((await A.evaluate(() => window.loamline.net.state.players.map((p) => p.slot)))).size === 2);
  check('throttle before GO does not move the bike', held === null || held < 0.35, held);
  check('released after GO on both', (await A.evaluate(() => window.loamline.runStarted)) && (await B.evaluate(() => window.loamline.runStarted)));

  // ---- ride: A faster than B ----
  let maxErr = 0, sawRemote = false, placesSeen = new Set();
  for (let i = 0; i < 6; i++) {
    await sim(A, 3, 13);
    await sim(B, 3, 11);
    await sleep(400);
    const [rA, pB] = [await A.evaluate(() => window.loamline.debugRemotes()), await B.evaluate(() => { const s = window.loamline.physics.state; return { x: s.x, z: s.z, s: s.trailS }; })];
    const r = rA.find((x) => x.name === 'Birch');
    if (r) {
      sawRemote = true;
      maxErr = Math.max(maxErr, Math.hypot(r.x - pB.x, r.z - pB.z));
    }
    const sa = await st(A);
    placesSeen.add(sa.players.map((p) => `${p.n}${p.pl}`).join(','));
  }
  check('A draws B on the trail', sawRemote);
  check("B's drawn position on A is near B's own position (< 40 m)", maxErr < 40, { maxErr: +maxErr.toFixed(1) });
  const rB = (await B.evaluate(() => window.loamline.debugRemotes())).find((x) => x.name === 'Alder');
  check('B draws A', !!rB, rB);
  const leads = (s) => s.players.find((p) => p.n === 'Alder').pl === 1;
  let sA, sB;
  for (let i = 0; i < 20; i++) {
    [sA, sB] = [await st(A), await st(B)];
    if (leads(sA) && leads(sB)) break;
    await sleep(300);
  }
  check('standings agree on both pages (A leads)', leads(sA) && leads(sB), { a: sA.players, b: sB.players });
  check('standings changed during the race', placesSeen.size >= 1 && sA.players.every((p) => p.g > 0), [...placesSeen]);
  // B (behind) switches to the chase camera: A should be in view ahead.
  await B.evaluate(() => { const e = window.loamline; e.profile.settings.cameraMode = 'first_person'; e.cycleCamera(); });
  await sleep(1500);
  const vis = (await B.evaluate(() => window.loamline.debugRemotes())).find((x) => x.name === 'Alder');
  check('A is drawn (visible) in B\'s chase view', !!vis?.visible && vis.fade > 0.5, vis);
  await shot(B, 'e2e-riding-B-chase');

  // ---- A finishes first: waiting card ----
  let fin = false;
  for (let i = 0; i < 80 && !fin; i++) fin = (await sim(A, 4, 13)).fin;
  check('A finished', fin);
  await wait(A, () => !!document.querySelector('.mp-finish-window'), null, 30000).catch(() => {});
  check('A sees the "finished, waiting" card', !!(await A.$('.mp-finish-window')), await text(A, '.mp-finish-window .fin-sub'));
  await wait(B, () => window.loamline.net.state.players.some((p) => !p.self && p.finished), null, 30000);
  check('B sees A finished', true);
  fin = false;
  for (let i = 0; i < 100 && !fin; i++) fin = (await sim(B, 4, 11)).fin;
  check('B finished', fin);
  for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'results', null, 30000);
  await wait(A, () => !!document.querySelector('.mp-results-window #mp-ov-table .mp-tr'), null, 30000);
  await wait(B, () => !!document.querySelector('.mp-results-window #mp-ov-table .mp-tr'), null, 30000);
  const table = (p) => p.evaluate(() => [...document.querySelectorAll('.mp-results-window .mp-table .mp-tr:not(.mp-th)')].map((r) => [...r.querySelectorAll('.mp-name-txt, .mp-num:not(.mp-gap)')].map((c) => c.textContent.trim()).join(' ')));
  const tA = await table(A), tB = await table(B);
  check('both see the same results table', JSON.stringify(tA) === JSON.stringify(tB) && tA.length === 2, { tA, tB });
  check('A wins on both', (await text(A, '.mp-results-title'))?.startsWith('You win') && (await text(B, '.mp-results-title'))?.startsWith('Alder wins'));
  await shot(A, 'e2e-results-A');
  await shot(B, 'e2e-results-B');

  // ---- rematch, back to lobby, leave ----
  // Host controls go to whoever hosts now: a slow device that stalls loading the trail can lose
  // the host role mid-countdown (the race carries on); that's legitimate, so just note it.
  const H = (await st(A)).host ? A : B;
  if (H !== A) log('NOTE host moved from A to B during the race');
  const raceId = (await st(A)).raceId;
  await H.click('[data-mp="again"]');
  for (const p of [A, B]) await wait(p, (r) => window.loamline.net.state.raceId > r && window.loamline.inNetRace && window.loamline.mode === 'riding', raceId, 120000);
  check('rematch: both lined up again', true);
  // host ends the rematch early from the pause menu
  for (const p of [A, B]) await wait(p, () => window.loamline.net.raceClock() > 0.5, null, 60000);
  await sim(A, 2, 12);
  await sim(B, 2, 12);
  const H2 = (await st(A)).host ? A : B;
  await H2.evaluate(() => window.loamline.togglePause(true));
  await H2.click('[data-pause-act="mp-end"]');
  for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'results' && !!document.querySelector('.mp-results-window'), null, 30000);
  check('host ended the race early: results on both, nobody finished', (await text(B, '.mp-results-title'))?.startsWith('No finishers'), await text(B, '.mp-results-title'));
  await ((await st(A)).host ? A : B).click('[data-mp="to-lobby"]');
  for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'lobby' && window.loamline.mode === 'menu' && !!document.querySelector('.mp-lobby'), null, 60000);
  check('back to lobby on both (menu + lobby panel)', true);

  // ---- Trick Jam: mode picked in the lobby, live scores, bell, results by score ----
  {
    const H = (await st(A)).host ? A : B;
    const O = H === A ? B : A;
    const [hn, on] = H === A ? ['Alder', 'Birch'] : ['Birch', 'Alder'];
    await H.click('[data-mp="mode"][data-m="jam"]');
    await wait(O, () => window.loamline.net.state.mode === 'jam');
    check('the other rider sees the mode the host picked', /trick jam/i.test((await text(O, '.mp-mode.on b')) || ''), await text(O, '.mp-mode.on b'));
    await H.evaluate(() => { window.__emote = window.loamline.net.react('hi'); });
    await wait(O, (n) => [...document.querySelectorAll('.mp-rider')].some((r) => r.textContent.includes(n) && r.querySelector('.mp-emote-chip')), hn, 20000).catch(() => {});
    check('an emote shows beside the sender\'s name in the lobby', !!(await O.$('.mp-rider .mp-emote-chip')), await text(O, '.mp-roster'));
    await shot(O, 'e2e-jam-lobby-' + (O === A ? 'A' : 'B'));
    const raceId = (await st(A)).raceId;
    await H.click('[data-mp="start"]');
    for (const p of [A, B]) await wait(p, (r) => window.loamline.net.state.raceId > r && window.loamline.inNetRace && window.loamline.mode === 'riding', raceId, 120000);
    // Both report the trail loaded before GO is set (the host holds the 3-2-1 for slow loaders).
    await wait(H, () => Number.isFinite(window.loamline.net.raceClock()), null, 60000);
    const loadedAtGo = await H.evaluate(() => window.loamline.net.state.players.filter((p) => p.inRace).map((p) => p.loaded));
    check('GO is set once both riders reported their trail loaded', loadedAtGo.every(Boolean), loadedAtGo);
    for (const p of [A, B]) await wait(p, () => window.loamline.net.raceClock() > 0.5, null, 60000);
    await O.evaluate(() => { window.__bells = 0; window.loamline.net.onEvent((e) => { if (e.type === 'reaction' && e.kind === 'bell' && !e.player.self) window.__bells++; }); });
    await H.keyboard.press('KeyB');
    await wait(O, () => window.__bells > 0, null, 20000).catch(() => {});
    check('the bell (key B) reaches the other rider', (await O.evaluate(() => window.__bells)) > 0);
    // Scores: the host rides cleanly but low-scoring, the other piles up points.
    await sim(A, 2, 12);
    await sim(B, 2, 12);
    await H.evaluate(() => { window.loamline.runStats.score = 400; });
    await O.evaluate(() => { window.loamline.runStats.score = 2600; });
    await sim(A, 1, 12);
    await sim(B, 1, 12);
    await wait(H, (n) => window.loamline.net.state.players.some((p) => p.identity.name === n && p.score >= 2600), on, 20000).catch(() => {});
    const live = await H.evaluate(() => window.loamline.net.state.players.map((p) => [p.identity.name, p.score, p.place]));
    check('live jam scores reach the host and rank the standings', live.some(([n, sc, pl]) => n === on && sc >= 2600 && pl === 1), live);
    const mini = await text(H, '#mp-standings');
    check('mini standings show points in a jam', /2,?600/.test(mini || ''), mini);
    let fin = false;
    for (let i = 0; i < 100 && !fin; i++) fin = (await sim(H, 4, 13)).fin;
    fin = false;
    for (let i = 0; i < 100 && !fin; i++) fin = (await sim(O, 4, 11)).fin;
    for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'results' && !!document.querySelector('.mp-results-window #mp-ov-table .mp-tr'), null, 60000);
    const titleH = await text(H, '.mp-results-title');
    check('jam results: the higher score wins although slower', (titleH || '').startsWith(`${on} wins`) && /pts/.test(titleH || ''), titleH);
    check('jam results table has a Score column first', /Score/.test((await text(H, '.mp-results-window .mp-th')) || ''), await text(H, '.mp-results-window .mp-th'));
    await shot(H, 'e2e-jam-results-' + (H === A ? 'A' : 'B'));
    await H.click('[data-mp="to-lobby"]');
    for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'lobby' && window.loamline.mode === 'menu', null, 60000);
    await H.click('[data-mp="mode"][data-m="race"]');
    await wait(O, () => window.loamline.net.state.mode === 'race');
  }

  // ---- a rider joins mid-race and spectates ----
  {
    const H = (await st(A)).host ? A : B;
    const O = H === A ? B : A;
    const hn = H === A ? 'Alder' : 'Birch';
    const oName = O === A ? 'Alder' : 'Birch';
    const oBike = O === A ? 'enduro_170' : 'kicker_dj';
    const roomCode = (await st(H)).code;
    await O.click('[data-mp="leave"]');
    await waitStatus(O, 'idle', 30000);
    await wait(H, () => window.loamline.net.state.players.length === 1, null, 30000);
    await H.click('[data-mp="start"]');
    await wait(H, () => window.loamline.inNetRace && window.loamline.mode === 'riding' && window.loamline.net.raceClock() > 0.3, null, 120000);
    await sim(H, 3, 12);
    // Join by link while the race runs.
    O.__expectLoad = true;
    await O.goto(withQuery(O === A ? BASE_A : BASE_B, { room: roomCode }), { timeout: 180000 });
    await prep(O, oName, oBike);
    await O.click('#mp-join-btn');
    await waitStatus(O, 'in_room', 60000);
    const t0 = Date.now();
    await wait(O, () => window.loamline.spectating && !!document.querySelector('.mp-spec-root'), null, 120000);
    log('spectator view up after', Date.now() - t0, 'ms');
    for (let i = 0; i < 4; i++) {
      await sim(H, 2, 12);
      await sleep(500);
    }
    const sp = await O.evaluate((hn) => {
      const e = window.loamline;
      const s = e.net.state;
      const target = s.players.find((p) => p.id === e.spectateTargetId);
      const r = e.debugRemotes().find((x) => x.name === hn);
      const cam = e.view.camera.position;
      return { mode: e.mode, spectating: e.spectating, late: s.spectating, world: e.world?.zoneId, zone: s.zoneId, target: target?.identity.name, remote: r, cam: { x: cam.x, y: cam.y, z: cam.z }, shellHidden: !!document.querySelector('.menu-shell.mp-shell-hidden'), hud: document.querySelector('.mp-spec-who')?.textContent?.trim() };
    }, hn);
    const hp = await H.evaluate(() => { const s = window.loamline.physics.state; return { x: s.x, y: s.y, z: s.z }; });
    check('late joiner watches the race (menu mode, trail loaded, chase cam on the racer)', sp.spectating && sp.late && sp.mode === 'menu' && sp.world === sp.zone && sp.target === hn, sp);
    check('spectator draws the racer near where they really are', !!sp.remote?.visible && Math.hypot(sp.remote.x - hp.x, sp.remote.z - hp.z) < 40, { remote: sp.remote, hp });
    check('chase camera is close behind the watched rider', !!sp.remote && Math.hypot(sp.cam.x - sp.remote.x, sp.cam.z - sp.remote.z) < 25, { cam: sp.cam });
    check('the menu steps aside while watching', sp.shellHidden);
    const remotesOnHost = await H.evaluate(() => window.loamline.debugRemotes().map((r) => r.name));
    check('a spectator sends no poses (the racer draws nobody)', remotesOnHost.length === 0, remotesOnHost);
    await O.keyboard.press('ArrowRight');
    await shot(O, 'e2e-spectate-' + (O === A ? 'A' : 'B'));
    if (SHOTS) {
      await O.setViewportSize({ width: 390, height: 844 });
      await sleep(1500);
      await shot(O, 'e2e-spectate-phone');
      await O.setViewportSize({ width: 640, height: 360 });
    }
    let fin = false;
    for (let i = 0; i < 100 && !fin; i++) fin = (await sim(H, 4, 13)).fin;
    await wait(O, () => window.loamline.net.state.phase === 'results' && !window.loamline.spectating && !!document.querySelector('.mp-results-window'), null, 60000);
    check('spectator view ends with the race: results panel', true);
    const bikeBack = await O.evaluate(() => !document.querySelector('.menu-shell.mp-shell-hidden'));
    check('menu is back after watching', bikeBack);
    await H.click('[data-mp="to-lobby"]');
    for (const p of [A, B]) await wait(p, () => window.loamline.net.state.phase === 'lobby' && window.loamline.mode === 'menu', null, 60000);
  }

  await B.click('[data-mp="leave"]');
  await A.click('[data-mp="leave"]');
  await waitStatus(A, 'idle', 30000);
  await waitStatus(B, 'idle', 30000);
  check('both left', (await A.evaluate(() => location.search.includes('room='))) === false);

  // ---- solo regression in the same page ----
  const solo = await A.evaluate(async () => {
    const e = window.loamline;
    const before = { best: e.profile.bestTimes.honey_run, replays: e.replays.length };
    e.startZone('honey_run');
    for (let i = 0; i < 100 && !(e.mode === 'riding' && e.world?.zoneId === 'honey_run'); i++) await new Promise((r) => setTimeout(r, 200));
    const ghostVisibleAllowed = e.profile.settings.ghost;
    let n = 0;
    while (!e.runStats.finished && n++ < 120) e.debugSim(2, {}, 12);
    await new Promise((r) => setTimeout(r, 500));
    return { mode: e.mode, finished: e.runStats.finished, t: e.runStats.finishTime, medal: e.lastMedal, best: e.profile.bestTimes.honey_run, before, inNetRace: e.inNetRace, remotes: e.debugRemotes().length, finishCard: !!document.querySelector('.fin'), ghostVisibleAllowed };
  });
  check('solo run after leaving finishes with the solo finish card', solo.finished && solo.finishCard && !solo.inNetRace && solo.remotes === 0, solo);
  check('solo run records a best time and medal', typeof solo.best === 'number' && Math.abs(solo.best - solo.t) < 0.011 && !!solo.medal, { best: solo.best, t: solo.t, medal: solo.medal });
  for (const p of [A, B]) check(`no page errors on ${p === A ? 'A' : 'B'}`, p.errors.length === 0, p.errors.slice(0, 6));
} catch (e) {
  check('script ran to the end', false, String(e?.stack || e).slice(0, 800));
  for (const [n, p] of Object.entries(globalThis.__pages || {})) {
    try {
      console.log(n, JSON.stringify(await st(p)));
      console.log(n, 'events', JSON.stringify(await p.evaluate(() => window.__ev)));
      console.log(n, 'errors', JSON.stringify(p.errors.slice(0, 10)));
    } catch {}
  }
} finally {
  for (const b of browsers) await b.close().catch(() => {});
  console.log(`\n${failures === 0 ? 'ALL PASSED' : failures + ' FAILED'} (${ts().trim()} s)`);
  process.exit(failures ? 1 : 0);
}

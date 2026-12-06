// Pad and keyboard navigation, end to end, with no mouse events at all.
//
//   URL=http://127.0.0.1:5275/ node tests/nav/run.mjs            (both paths + the screen walk)
//   MODES=pad node tests/nav/run.mjs                               (one path)
//   SHOTS=/some/dir node tests/nav/run.mjs                         (also save a few screenshots)
//
// Serve a production build first (npx vite build --outDir <dir> && npx vite preview --outDir <dir>).
// Each path starts from a fresh profile and goes: first-run briefing, ride, pause, a settings
// slider, resume (the resuming press must not hop), finish, Ride Again, next trail, garage paint,
// multiplayer name + room code on the on-screen keyboard (pad) or the keyboard, create a room and
// use a lobby control, the skills-park checklist (menu and in-ride), a random-trail option and its
// ride. Every screen visited is audited: each visible control must be reachable by directional
// moves from the default focus.
import { launch, PAD_INIT, padApi, BTN, waitFrames } from './lib.mjs';

const BASE = process.env.URL || 'http://127.0.0.1:5275/';
const URL = BASE + (BASE.includes('?') ? '&' : '?') + 'net=local';
const MODES = (process.env.MODES || 'pad,keys').split(',').filter(Boolean);
const SHOTS = process.env.SHOTS || '';

const results = [];
let failed = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `  (${typeof detail === 'string' ? detail : JSON.stringify(detail)})` : ''}`);
}

const audits = new Map();
async function audit(page, label) {
  await waitFrames(page, 2, 120);
  const a = await page.evaluate(() => window.loamlineNav.audit());
  audits.set(label, a);
  check(`audit ${label}: ${a.reached}/${a.total} reachable`, a.total > 0 && a.unreachable.length === 0, a.unreachable.length ? a.unreachable : '');
  return a;
}

function driver(page, mode) {
  const pad = padApi(page);
  const key = async (k) => {
    await page.keyboard.press(k);
    await waitFrames(page, 2, 40);
  };
  const dirKey = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  const dirBtn = { up: BTN.UP, down: BTN.DOWN, left: BTN.LEFT, right: BTN.RIGHT };
  return {
    mode,
    pad,
    dir: (d) => (mode === 'pad' ? pad.press(dirBtn[d]) : key(dirKey[d])),
    ok: () => (mode === 'pad' ? pad.press(BTN.A) : key('Enter')),
    back: () => (mode === 'pad' ? pad.press(BTN.B) : key('Escape')),
    pause: () => (mode === 'pad' ? pad.press(BTN.START) : key('Escape')),
    tab: (n) => (mode === 'pad' ? pad.press(n < 0 ? BTN.LB : BTN.RB) : key(n < 0 ? 'q' : 'e')),
    key,
  };
}

const navState = (page) => page.evaluate(() => window.loamlineNav.state());
const waitFor = async (page, fn, arg, timeout = 120000) => {
  try {
    return await page.waitForFunction(fn, arg, { timeout, polling: 100 });
  } catch (err) {
    const st = await page.evaluate(() => ({ nav: window.loamlineNav?.state(), mode: window.loamline?.mode, paused: window.loamline?.paused })).catch(() => null);
    console.log('  waitFor timed out:', String(fn).slice(0, 140), JSON.stringify(st));
    throw err;
  }
};

/**
 * Steer focus to the element matching `sel` with directional presses only. The route comes from the
 * navigation layer's own move model (loamlineNav.route); each press is a real key / pad press, and
 * the route is re-planned after every press, so a move that goes somewhere else is caught.
 */
async function goTo(page, drv, sel, label = sel) {
  for (let i = 0; i < 80; i++) {
    const info = await page.evaluate((sel) => {
      const t = document.querySelector(sel);
      const cur = document.querySelector('[data-fnav-cur]');
      if (!t) return { err: 'target not found' };
      const st = window.loamlineNav.state();
      if (cur && st.ring && (cur === t || (cur.tagName === 'LABEL' && cur.contains(t)))) return { done: true };
      if (!cur || !st.ring) return { reveal: true };
      return { route: window.loamlineNav.route(sel) };
    }, sel);
    if (info.err) {
      check(`reach ${label}`, false, info.err);
      return false;
    }
    if (info.done) return true;
    if (info.reveal) {
      await drv.dir('down');
      continue;
    }
    if (!info.route || !info.route.length) {
      check(`reach ${label}`, false, 'no directional route from the current focus');
      return false;
    }
    await drv.dir(info.route[0]);
  }
  check(`reach ${label}`, false, 'gave up after 80 presses');
  return false;
}

async function press(page, drv, sel, label) {
  if (!(await goTo(page, drv, sel, label))) return false;
  await drv.ok();
  await waitFrames(page, 2, 120);
  return true;
}

async function finishRun(page) {
  await page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 160) e.debugSim(1, {}, 12);
  });
  await waitFor(page, () => !!document.querySelector('.fin-time') || window.loamline.mode !== 'riding', null, 30000);
}

async function shot(page, name) {
  if (!SHOTS) return;
  await waitFrames(page, 2, 200);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

async function typeOnOsk(page, drv, text) {
  for (const ch of text) {
    if (ch === ' ') {
      await drv.pad.press(BTN.Y);
      continue;
    }
    if (!(await goTo(page, drv, `.fnav-osk [data-osk-ch="${ch}"]`, `key ${ch}`))) return false;
    await drv.ok();
  }
  return true;
}

async function runPath(browser, mode) {
  console.log(`\n===== ${mode} path =====`);
  const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text()) && errors.push(`CONSOLE ${m.text()}`));
  await page.addInitScript(PAD_INIT);
  await page.goto(URL);
  await waitFor(page, () => !!window.loamline && !!window.loamline.world && !!window.loamlineNav);
  await page.evaluate(() => {
    window.__hops = 0;
    window.loamline.events.on((e) => {
      if (e.type === 'hop') window.__hops++;
    });
  });
  const drv = driver(page, mode);
  if (mode === 'pad') await drv.pad.on();

  // ---- first input only reveals focus, on the primary action
  check('fresh profile', !(await page.evaluate(() => window.loamline.profile.seenIntro)));
  await drv.dir('down');
  await waitFrames(page, 3, 200);
  let st = await navState(page);
  check('first press reveals focus on Ride', st.ring && /open-zones/.test(st.currentKey), st.current);
  check(`legend shows ${mode} prompts`, mode === 'pad' ? /ASelect/.test(st.legend) : /EnterSelect/.test(st.legend), st.legend);
  await audit(page, 'main menu');

  // ---- trail select, briefing, ride
  await drv.ok();
  await waitFor(page, () => window.loamlineNav.layer()?.includes('Select Trail'));
  check('trail select open', true);
  await audit(page, 'trail select');
  await press(page, drv, '[data-start-zone="honey_run"]', 'Honey Run card');
  await waitFor(page, () => window.loamlineNav.layer()?.includes('Before You Drop In'), null, 20000).catch(() => {});
  st = await navState(page);
  check('first-run briefing open', /Before You Drop In/.test(st.layer ?? ''), st.layer);
  check('briefing default is Start Ride', /intro-go/.test(st.currentKey), st.current);
  await audit(page, 'briefing');
  await drv.ok();
  await waitFor(page, () => window.loamline.mode === 'riding' && window.loamline.world?.zoneId === 'honey_run' && !document.querySelector('.load-veil'));
  check('riding Honey Run', true);
  await waitFrames(page, 3, 300);
  st = await navState(page);
  check('menu layer stands down in a run', !st.active && !st.ring, st);

  // ---- riding input reaches the bike, not the menus
  const hopsBefore = await page.evaluate(() => window.__hops);
  if (mode === 'pad') {
    await drv.pad.down(BTN.A);
    await waitFrames(page, 4, 300);
    check('pad A held = hop preload in a run', await page.evaluate(() => window.loamline.input.getLastState().hopHeld));
    await drv.pad.up(BTN.A);
  } else {
    await page.keyboard.down('Space');
    await waitFrames(page, 4, 300);
    check('Space held = hop preload in a run', await page.evaluate(() => window.loamline.input.getLastState().hopHeld));
    await page.keyboard.up('Space');
  }
  await waitFrames(page, 4, 300);
  check('releasing it hops', (await page.evaluate(() => window.__hops)) > hopsBefore);

  // ---- pause, settings slider, back, resume
  await drv.pause();
  await waitFor(page, () => window.loamline.paused && window.loamlineNav.state().layer?.includes('Paused'), null, 20000).catch(() => {});
  await waitFrames(page, 3, 200);
  st = await navState(page);
  check('pause opens with focus on Resume', st.active && /resume/.test(st.currentKey), st.current);
  check('legend names B / Esc as Resume', /Resume/.test(st.legend), st.legend);
  await shot(page, `pause-${mode}`);
  await audit(page, 'pause');
  await press(page, drv, '[data-pause-act="settings"]', 'pause Settings');
  await waitFor(page, () => window.loamlineNav.layer()?.includes('Settings'), null, 20000).catch(() => {});
  await audit(page, 'settings (pause)');
  if (await goTo(page, drv, '#set-fov', 'FOV slider')) {
    const fov0 = await page.evaluate(() => window.loamline.profile.settings.fov);
    for (let i = 0; i < 3; i++) await drv.dir('right');
    await drv.dir('left');
    const fov1 = await page.evaluate(() => window.loamline.profile.settings.fov);
    check('slider: right x3, left x1 = +2', fov1 === Math.min(95, fov0 + 2), `${fov0} -> ${fov1}`);
    st = await navState(page);
    check('focus stays on the slider while adjusting', /set-fov/.test(st.currentKey), st.current);
  }
  if (await goTo(page, drv, '#set-units', 'units select')) {
    await drv.dir('right');
    check('select: right changes the option', (await page.evaluate(() => window.loamline.profile.settings.units)) === 'mph');
    await drv.dir('left');
  }
  await drv.back();
  await waitFor(page, () => window.loamlineNav.layer()?.includes('Paused'), null, 20000).catch(() => {});
  await waitFrames(page, 2, 150);
  st = await navState(page);
  check('back from settings returns to the Settings button', /data-pause-act=settings/.test(st.currentKey), st.current);
  if (await goTo(page, drv, '[data-pause-act="resume"]', 'Resume')) {
    const h0 = await page.evaluate(() => window.__hops);
    if (mode === 'pad') await drv.pad.down(BTN.A);
    else await page.keyboard.down('Space');
    await waitFrames(page, 5, 500);
    const mid = await page.evaluate(() => ({ paused: window.loamline.paused, hop: window.loamline.input.getLastState().hopHeld, active: window.loamlineNav.state().active }));
    check('resumed by the press', !mid.paused && !mid.active, mid);
    check('the held resume press is not a hop preload', !mid.hop, mid);
    if (mode === 'pad') await drv.pad.up(BTN.A);
    else await page.keyboard.up('Space');
    await waitFrames(page, 5, 400);
    check('releasing the resume press does not hop', (await page.evaluate(() => window.__hops)) === h0);
  }

  // ---- finish, Ride Again, finish, Next
  await finishRun(page);
  await waitFrames(page, 3, 200);
  st = await navState(page);
  check('finish card focused on Next', /data-finish-act=next/.test(st.currentKey), st.current);
  await audit(page, 'finish card');
  await press(page, drv, '[data-finish-act="retry"]', 'Ride Again');
  await waitFor(page, () => window.loamline.mode === 'riding' && !window.loamline.runStats.finished && !document.querySelector('.fin-time'), null, 30000).catch(() => {});
  check('Ride Again restarted the run', await page.evaluate(() => !window.loamline.runStats.finished && window.loamline.currentZoneId === 'honey_run'));
  await finishRun(page);
  await waitFrames(page, 3, 200);
  st = await navState(page);
  if (/data-finish-act=next/.test(st.currentKey)) await drv.ok();
  else await press(page, drv, '[data-finish-act="next"]', 'Next trail');
  await waitFor(page, () => window.loamline.mode === 'riding' && window.loamline.currentZoneId !== 'honey_run' && !document.querySelector('.load-veil'), null, 120000).catch(() => {});
  const z2 = await page.evaluate(() => window.loamline.currentZoneId);
  check('Next went to the next trail', z2 !== 'honey_run', z2);

  // ---- back to the menu from pause
  await drv.pause();
  await waitFor(page, () => window.loamline.paused, null, 20000).catch(() => {});
  await waitFrames(page, 2, 150);
  await press(page, drv, '[data-pause-act="menu"]', 'Exit to Menu');
  await waitFor(page, () => window.loamline.mode === 'menu', null, 30000);
  check('exit to menu', true);

  // ---- garage: tabs on the shoulders, a paint colour
  await press(page, drv, '.nav-btn[data-action="open-garage"]', 'Garage');
  await waitFor(page, () => window.loamline.mode === 'garage', null, 30000);
  await waitFrames(page, 3, 200);
  await audit(page, 'garage bikes');
  await drv.tab(1);
  await waitFrames(page, 2, 150);
  await audit(page, 'garage upgrades');
  await drv.tab(1);
  await waitFrames(page, 2, 150);
  check('shoulders reach the Livery tab', await page.evaluate(() => document.querySelector('.garage-tab.active')?.textContent === 'Livery'));
  await audit(page, 'garage livery');
  const col0 = await page.evaluate(() => window.loamline.profile.liveries[window.loamline.profile.selectedBikeId]?.primaryColor ?? null);
  if (await press(page, drv, '#liv-primary', 'Frame colour')) {
    st = await navState(page);
    check('colour input opens the swatch palette', st.palette, st);
    await audit(page, 'colour palette');
    await drv.dir('right');
    await drv.dir('down');
    await drv.ok();
    await waitFrames(page, 2, 150);
    const col1 = await page.evaluate(() => window.loamline.profile.liveries[window.loamline.profile.selectedBikeId]?.primaryColor ?? null);
    check('frame colour changed', col1 && col1 !== col0, `${col0} -> ${col1}`);
    st = await navState(page);
    check('focus back on the colour field', !st.palette && /liv-primary/.test(st.currentKey), st.current);
    await shot(page, `garage-${mode}`);
  }
  await drv.back();
  await waitFor(page, () => window.loamline.mode === 'menu', null, 30000);
  check('B / Esc leaves the garage', true);

  // ---- multiplayer: name and room code, create, lobby control
  await press(page, drv, '[data-action="open-mp"]', 'Multiplayer');
  await waitFor(page, () => !!document.querySelector('#mp-name'), null, 20000);
  await audit(page, 'multiplayer entry');
  if (await goTo(page, drv, '#mp-name', 'name box')) {
    if (mode === 'pad') {
      await drv.ok();
      st = await navState(page);
      check('A on the name box opens the on-screen keyboard', st.osk, st);
      await audit(page, 'on-screen keyboard (name)');
      const n = await page.evaluate(() => document.querySelector('#mp-name').value.length);
      for (let i = 0; i < n; i++) await drv.pad.press(BTN.X);
      await typeOnOsk(page, drv, 'rio 7');
      await drv.pad.press(BTN.START);
    } else {
      await drv.ok();
      check('Enter on the name box puts the caret in it', await page.evaluate(() => document.activeElement?.id === 'mp-name'));
      await page.keyboard.press('Control+A');
      await page.keyboard.type('rio 7');
      await page.keyboard.press('Escape');
      await waitFrames(page, 2, 100);
    }
    await waitFrames(page, 2, 150);
    const name = await page.evaluate(() => ({ box: document.querySelector('#mp-name')?.value, saved: window.loamline.getPlayerName() }));
    check('rider name typed and saved', name.box === 'rio 7' && name.saved === 'rio 7', name);
  }
  if (await goTo(page, drv, '#mp-code', 'room code box')) {
    if (mode === 'pad') {
      await drv.ok();
      await typeOnOsk(page, drv, 'K7MQX');
      if (SHOTS) await shot(page, 'osk-pad');
      await drv.pad.press(BTN.B);
    } else {
      await drv.ok();
      await page.keyboard.type('k7mqx');
      await page.keyboard.press('Escape');
    }
    await waitFrames(page, 2, 150);
    const code = await page.evaluate(() => ({ v: document.querySelector('#mp-code')?.value, join: !document.querySelector('#mp-join-btn')?.disabled }));
    check('room code typed, Join enabled', code.v === 'K7MQX' && code.join, code);
  }
  if (await press(page, drv, '[data-mp="create"]', 'Create room')) {
    await waitFor(page, () => window.loamline.net.state.status === 'in_room' && !!document.querySelector('[data-mp="start"]'), null, 60000).catch(() => {});
    const inRoom = await page.evaluate(() => window.loamline.net.state.status);
    check('room created, lobby shown', inRoom === 'in_room', inRoom);
    await waitFrames(page, 3, 300);
    st = await navState(page);
    check('lobby focus on Start', /data-mp=start/.test(st.currentKey), st.current);
    await audit(page, 'lobby');
    if (await press(page, drv, '[data-mp="mode"][data-m="jam"]', 'Trick Jam mode')) {
      await waitFrames(page, 3, 300);
      check('lobby mode changed to Trick Jam', (await page.evaluate(() => window.loamline.net.state.mode)) === 'jam');
      st = await navState(page);
      check('focus kept on the mode after the lobby re-rendered', /data-m=jam/.test(st.currentKey), st.current);
    }
    await press(page, drv, '[data-mp="leave"]', 'Leave room');
    await waitFor(page, () => window.loamline.net.state.status === 'idle', null, 20000).catch(() => {});
    await waitFrames(page, 3, 300);
    if (await page.evaluate(() => !!document.querySelector('[data-mp="close"]'))) {
      await drv.back();
      await waitFrames(page, 3, 200);
    }
    check('left the room', (await page.evaluate(() => window.loamline.net.state.status)) === 'idle');
  }

  // ---- skills park checklist: from the menu, and in a ride via pause
  await waitFor(page, () => !!document.querySelector('[data-tut="open-list"]'), null, 20000).catch(() => {});
  if (await press(page, drv, '[data-tut="open-list"]', 'Skills Park')) {
    await waitFor(page, () => window.loamlineNav.layer()?.includes('Skills Park'), null, 20000).catch(() => {});
    await audit(page, 'skills checklist (menu)');
    await press(page, drv, '[data-tut="start"]', 'Ride the park');
    await waitFor(page, () => window.loamline.mode === 'riding' && window.loamline.currentZoneId === 'skills_park' && !document.querySelector('.load-veil'), null, 120000).catch(() => {});
    check('riding the skills park', (await page.evaluate(() => window.loamline.currentZoneId)) === 'skills_park');
    await waitFrames(page, 3, 300);
    await drv.pause();
    await waitFor(page, () => window.loamline.paused, null, 20000).catch(() => {});
    await waitFrames(page, 2, 150);
    await audit(page, 'pause (skills park)');
    if (await press(page, drv, '[data-tut="pause-list"]', 'Moves (pause)')) {
      await waitFrames(page, 3, 300);
      st = await navState(page);
      check('in-ride checklist open and focused', /Skills Park/.test(st.layer ?? '') && st.ring, st);
      await audit(page, 'skills checklist (ride)');
      await drv.back();
      await waitFrames(page, 3, 300);
      check('back from the checklist resumes the ride', await page.evaluate(() => !window.loamline.paused && window.loamline.mode === 'riding'));
    }
    await drv.pause();
    await waitFor(page, () => window.loamline.paused, null, 20000).catch(() => {});
    await waitFrames(page, 2, 150);
    await press(page, drv, '[data-pause-act="restart"]', 'Restart Run');
    await waitFrames(page, 3, 300);
    check('restart reachable on the pad / keys', await page.evaluate(() => window.loamline.mode === 'riding' && !window.loamline.paused && window.loamline.runStats.elapsedTime < 2));
    await drv.pause();
    await waitFor(page, () => window.loamline.paused, null, 20000).catch(() => {});
    await waitFrames(page, 2, 150);
    await press(page, drv, '[data-pause-act="menu"]', 'Exit to Menu');
    await waitFor(page, () => window.loamline.mode === 'menu', null, 30000);
  }

  // ---- random trail: an option, then ride it
  await press(page, drv, '[data-action="open-zones"]', 'Ride');
  await waitFor(page, () => window.loamlineNav.layer()?.includes('Select Trail'), null, 20000);
  if (await press(page, drv, '[data-tg-opt="length"][data-tg-val="l"]', 'Random: Long')) {
    await waitFrames(page, 3, 300);
    check('random-trail option set', await page.evaluate(() => document.querySelector('[data-tg-opt="length"][data-tg-val="l"]')?.getAttribute('aria-pressed') === 'true'));
    st = await navState(page);
    check('focus survives the trail card re-render', /data-tg-val=l/.test(st.currentKey), st.current);
  }
  const rid = await page.evaluate(() => document.querySelector('[data-tg-ride^="gen:2.s"]')?.getAttribute('data-tg-ride'));
  if (await press(page, drv, '[data-tg-ride^="gen:2.s"]', 'Random trail Ride')) {
    await waitFor(page, () => window.loamline.mode === 'riding' && String(window.loamline.currentZoneId).startsWith('gen:2.s') && !document.querySelector('.load-veil'), null, 120000).catch(() => {});
    const z = await page.evaluate(() => window.loamline.currentZoneId);
    check('riding the random trail', z === rid && /\.l|l[0-9a-z]*$/i.test(String(z)) !== null, `${z}`);
  }
  check(`no page errors (${mode})`, errors.length === 0, errors.slice(0, 5));
  await ctx.close();
}

/** Screens off the main path: open each with the pad and audit it. */
async function walkScreens(browser) {
  console.log('\n===== screen walk (pad) =====');
  const ctx = await browser.newContext({ viewport: { width: 1120, height: 630 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`));
  await page.addInitScript(PAD_INIT);
  await page.goto(URL);
  await waitFor(page, () => !!window.loamline && !!window.loamline.world && !!window.loamlineNav);
  const drv = driver(page, 'pad');
  await drv.pad.on();
  await drv.dir('down');
  for (const [act, label] of [['open-controls', 'Controls'], ['open-replays', 'Replays (empty)'], ['open-settings', 'Settings (menu)']]) {
    if (await press(page, drv, `[data-action="${act}"]`, label)) {
      await audit(page, label);
      await drv.back();
      await waitFrames(page, 2, 150);
    }
  }
  // Settings -> Controls: pick a key slot with the pad, B cancels the prompt, a key binds it, Reset, back.
  if (await press(page, drv, '[data-action="open-settings"]', 'Settings (menu)')) {
    if (await press(page, drv, '[data-ctl-open]', 'Controls (from Settings)')) {
      await waitFor(page, () => !!document.querySelector('.ctl-veil'), null, 20000).catch(() => {});
      await audit(page, 'controls (keys)');
      if (await press(page, drv, '[data-ctl-slot="brake:1"]', 'brake, second key')) {
        check('controls: the slot waits for a key', await page.evaluate(() => !!document.querySelector('.ctl-listen')));
        await audit(page, 'controls key prompt');
        await drv.back();
        await waitFrames(page, 3, 200);
        check('controls: B cancels the prompt, the page stays', await page.evaluate(() => !document.querySelector('.ctl-listen') && !!document.querySelector('.ctl-veil')));
        if (await press(page, drv, '[data-ctl-slot="brake:1"]', 'brake, second key (again)')) {
          await page.keyboard.press('KeyX');
          await waitFrames(page, 3, 200);
          const b = await page.evaluate(() => window.loamline.profile.settings.keyBindings?.brake ?? null);
          check('controls: a key press binds it', JSON.stringify(b) === '["KeyS","KeyX"]', b);
          const st = await navState(page);
          check('controls: focus back on the slot', /ctl-slot-brake-1/.test(st.currentKey), st.current);
        }
      }
      if (await press(page, drv, '[data-ctl="reset"]', 'Reset to defaults')) {
        check('controls: reset clears the saved keys', await page.evaluate(() => window.loamline.profile.settings.keyBindings === undefined));
      }
      await drv.back();
      await waitFrames(page, 3, 200);
      check('controls: B closes the page', await page.evaluate(() => !document.querySelector('.ctl-veil')));
    }
    await drv.back();
    await waitFrames(page, 2, 150);
  }
  // A ride with a replay, then the replay viewer, photo mode and the clip exporter.
  await page.evaluate(() => {
    window.loamline.profile.seenIntro = true;
    window.loamline.startZone('honey_run');
  });
  await waitFor(page, () => window.loamline.mode === 'riding' && !document.querySelector('.load-veil'));
  await finishRun(page);
  await waitFrames(page, 3, 200);
  if (await press(page, drv, '[data-gs="share-run"]', 'Share this run')) {
    await waitFrames(page, 3, 300);
    await audit(page, 'ghost share card');
    await drv.back();
    await waitFrames(page, 3, 200);
  }
  await waitFor(page, () => window.loamline.mode !== 'riding' || !!document.querySelector('[data-finish-act="watch-replay"]'), null, 20000).catch(() => {});
  if (await press(page, drv, '[data-finish-act="watch-replay"]', 'Replay')) {
    await waitFor(page, () => window.loamline.mode === 'replay', null, 30000);
    await waitFrames(page, 3, 300);
    await audit(page, 'replay viewer');
    if (await press(page, drv, '[data-capture="photo"]', 'Photo (replay)')) {
      await waitFor(page, () => !!document.querySelector('.cap-photo .cap-panel'), null, 30000).catch(() => {});
      await waitFrames(page, 3, 300);
      await audit(page, 'photo mode');
      const st = await page.evaluate(() => window.loamlineNav.state());
      check('photo mode: legend leaves the sticks to the camera', /Camera/.test(st.legend), st.legend);
      await drv.pad.press(BTN.B);
      await waitFrames(page, 3, 300);
      check('B leaves photo mode', await page.evaluate(() => !document.querySelector('.cap-photo')));
    }
    if (!(await page.evaluate(() => !!document.querySelector('[data-capture="clip"]')))) console.log('     (no Export Clip button in this browser: clip export not audited)');
    else if (await press(page, drv, '[data-capture="clip"]', 'Export Clip')) {
      await waitFor(page, () => !!document.querySelector('.cap-clip'), null, 30000).catch(() => {});
      await waitFrames(page, 3, 300);
      await audit(page, 'clip export');
      await drv.back();
      await waitFrames(page, 3, 300);
      check('B closes the clip exporter', await page.evaluate(() => !document.querySelector('.cap-clip') && window.loamline.mode === 'replay'));
    }
    await drv.back();
    await waitFor(page, () => window.loamline.mode === 'menu', null, 30000);
    await waitFrames(page, 3, 200);
    await audit(page, 'replays (one saved)');
    await drv.back();
    await waitFrames(page, 2, 150);
  }
  // Trail builder.
  if (await press(page, drv, '[data-action="open-zones"]', 'Ride')) {
    if (await press(page, drv, '[data-tg-act="builder"]', 'Trail builder')) {
      await waitFor(page, () => !!document.querySelector('.tb-veil [data-tb-act="close"]'), null, 30000).catch(() => {});
      await waitFrames(page, 3, 300);
      await audit(page, 'trail builder');
      await drv.back();
      await waitFrames(page, 3, 300);
    }
    await drv.back();
  }
  check('no page errors (walk)', errors.length === 0, errors.slice(0, 5));
  await ctx.close();
}

/** Phone with a paired controller: the on-screen keyboard and the ring at 390 px. */
async function phone(browser) {
  console.log('\n===== phone (390x844, touch + pad) =====');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.addInitScript(PAD_INIT);
  await page.goto(URL);
  await waitFor(page, () => !!window.loamline && !!window.loamline.world && !!window.loamlineNav);
  const drv = driver(page, 'pad');
  await drv.pad.on();
  await drv.dir('down');
  await audit(page, 'phone main menu');
  if (await press(page, drv, '[data-action="open-mp"]', 'Multiplayer (phone)')) {
    await waitFor(page, () => !!document.querySelector('#mp-code'), null, 20000);
    await audit(page, 'phone multiplayer entry');
    if (await press(page, drv, '#mp-code', 'code box (phone)')) {
      await typeOnOsk(page, drv, 'AB');
      const v = await page.evaluate(() => document.querySelector('#mp-code').value);
      check('phone: typed on the on-screen keyboard', v === 'AB', v);
      check('phone: no soft keyboard focus on the text box', await page.evaluate(() => document.activeElement?.id !== 'mp-code'));
      await shot(page, 'phone-osk');
    }
  }
  await ctx.close();
}

const browser = await launch();
const t0 = Date.now();
try {
  for (const m of MODES) await runPath(browser, m);
  if (!process.env.SKIP_WALK) await walkScreens(browser);
  if (!process.env.SKIP_PHONE) await phone(browser);
} catch (err) {
  check('test run completed', false, String(err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err));
} finally {
  await browser.close();
}
console.log(`\n${results.length - failed}/${results.length} checks passed in ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);

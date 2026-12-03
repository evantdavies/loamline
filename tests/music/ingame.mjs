// The soundtrack inside the real game: lazy load after unlock, piece per mode, intro → go → layers,
// air, crash/rewind, pause, finish, music volume 0 = nothing loaded or running, the settings slider.
//   URL=http://127.0.0.1:5210/ node tests/music/ingame.mjs
import { createRequire } from 'module';
const require = createRequire(process.env.PW_FROM || '/home/rosie/.t3/projects/operating-system/node_modules/');
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const errors = [];
const ok = [];
const bad = [];
const check = (name, cond, extra = '') => (cond ? ok : bad).push(name + (extra ? ` (${extra})` : ''));

async function open(musicVolume) {
  const page = await browser.newPage({ viewport: { width: 1120, height: 630 } });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 300));
  });
  await page.addInitScript((mv) => {
    try {
      const k = 'loamline_profile_v3';
      const p = JSON.parse(localStorage.getItem(k) || 'null');
      if (p && mv !== null) {
        p.settings = { ...(p.settings || {}), musicVolume: mv, postFx: false, shadows: false };
        localStorage.setItem(k, JSON.stringify(p));
      }
      window.__mv = mv;
    } catch {
      // first run
    }
  }, musicVolume);
  await page.goto(url);
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
  if (musicVolume !== null) {
    await page.evaluate((mv) => {
      const e = window.loamline;
      e.profile.settings.musicVolume = mv;
      e.profile.settings.postFx = false;
      e.profile.settings.shadows = false;
      e.applySettings();
    }, musicVolume);
  }
  return page;
}

const musicLoaded = (page) =>
  page.evaluate(() => performance.getEntriesByType('resource').some((r) => /MusicEngine/.test(r.name)));

// ---- 1. Music off: nothing loads, nothing runs ----------------------------------------------
{
  const page = await open(0);
  await page.evaluate(() => window.loamline.sound.unlock());
  await page.waitForTimeout(1500);
  check('volume 0: engine module not loaded', !(await musicLoaded(page)));
  check('volume 0: no music engine', await page.evaluate(() => window.loamline.music.engine === null));
  // Turn it on from settings: loads and starts the menu piece.
  await page.evaluate(() => {
    const e = window.loamline;
    e.profile.settings.musicVolume = 0.5;
    e.applySettings();
  });
  await page.waitForFunction(() => !!window.loamline.music.engine, null, { timeout: 30000 });
  check('volume raised: engine starts', true);
  const st = await page.evaluate(() => {
    const m = window.loamline.music.engine;
    return { style: m.currentStyle && m.currentStyle.id, phase: m.currentPhase };
  });
  check('menu piece in menu', st.style === 'menu' && st.phase === 'play', JSON.stringify(st));
  // And off again: disposed.
  await page.evaluate(() => {
    const e = window.loamline;
    e.profile.settings.musicVolume = 0;
    e.applySettings();
  });
  await page.waitForTimeout(800);
  check('volume back to 0: engine disposed', await page.evaluate(() => window.loamline.music.engine === null));
  await page.close();
}

// ---- 2. A run ---------------------------------------------------------------------------
{
  const page = await open(0.5);
  check('before unlock: module not loaded', !(await musicLoaded(page)));
  await page.evaluate(() => window.loamline.sound.unlock());
  await page.waitForFunction(() => !!window.loamline.music.engine, null, { timeout: 30000 });
  check('after unlock: loads', await musicLoaded(page));
  const ctxState = await page.evaluate(() => window.loamline.sound.getMusicPort().ctx.state);
  check('audio context running', ctxState === 'running', ctxState);

  await page.evaluate(() => window.loamline.openGarage());
  await page.waitForTimeout(600);
  const g = await page.evaluate(() => window.loamline.music.engine.currentStyle.id);
  check('garage piece', g === 'garage', g);

  await page.evaluate(() => window.loamline.startZone('night_shift'));
  await page.waitForFunction(() => window.loamline.mode === 'riding' && window.loamline.world.zoneId === 'night_shift', null, { timeout: 90000 });
  await page.waitForTimeout(400);
  const intro = await page.evaluate(() => {
    const m = window.loamline.music.engine;
    return { style: m.currentStyle.id, phase: m.currentPhase, layers: m.layers.join('+') };
  });
  check('trail piece held intro before the gate', intro.style === 'night' && intro.phase === 'intro' && intro.layers === 'pad', JSON.stringify(intro));

  // Ride with the autopilot in small steps; the music timer keeps running in real time.
  const samples = [];
  for (let i = 0; i < 14; i++) {
    const s = await page.evaluate(() => {
      const e = window.loamline;
      e.debugSim(1, {}, 14);
      const m = e.music.engine;
      return { t: e.runStats.elapsedTime, go: e.runStarted, speed: Math.round(e.physics.state.speed), phase: m.currentPhase, i: Math.round(m.currentIntensity * 100) / 100, layers: m.layers.join('+'), stats: { ...m.stats } };
    });
    samples.push(s);
    await page.waitForTimeout(300);
  }
  console.log(samples.map((s) => `${s.t.toFixed(0)}s ${s.speed}m/s ${s.phase} i=${s.i} ${s.layers}`).join('\n'));
  check('run_go starts the piece', samples.some((s) => s.go && s.phase === 'play'));
  check('layers build beyond pad while riding', samples.some((s) => s.layers.split('+').length >= 3), samples[samples.length - 1].layers);
  const last = samples[samples.length - 1].stats;
  check('notes scheduled, none dropped excessively', last.notes > 20 && last.dropped < last.notes * 0.05, JSON.stringify(last));

  // Pause muffles, crash stumbles, rewind recovers.
  const pr = await page.evaluate(() => {
    const e = window.loamline;
    e.togglePause();
    const paused = e.paused;
    e.togglePause();
    return paused;
  });
  check('pause toggles without error', pr === true);
  const crash = await page.evaluate(() => {
    const e = window.loamline;
    e.events.emit({ type: 'crash', reason: 'test' });
    const m = e.music.engine;
    const during = m.layers.join('+');
    e.respawnAtCheckpoint();
    return during;
  });
  check('crash drops to pad', crash === 'pad', crash);

  // Finish: warp near the end and ride it out.
  const fin = await page.evaluate(() => {
    const e = window.loamline;
    let guard = 0;
    while (!e.runStats.finished && guard++ < 160) e.debugSim(1, {}, 14);
    return { finished: e.runStats.finished, phase: e.music.engine.currentPhase, medal: e.lastMedal };
  });
  check('finish → cadence', fin.finished && (fin.phase === 'cadence' || fin.phase === 'post'), JSON.stringify(fin));

  // Replay plays the trail's piece normally.
  const rp = await page.evaluate(() => {
    const e = window.loamline;
    if (!e.replays.length) return null;
    e.startReplay(e.replays[0]);
    const m = e.music.engine;
    return { mode: e.mode, style: m.currentStyle.id, phase: m.currentPhase };
  });
  check('replay plays the trail piece', !!rp && rp.mode === 'replay' && rp.style === 'night' && rp.phase === 'play', JSON.stringify(rp));

  // Settings slider exists and drives the setting.
  await page.evaluate(() => window.loamline.openMenu());
  await page.waitForTimeout(500);
  const menuPiece = await page.evaluate(() => window.loamline.music.engine.currentStyle.id);
  check('back to menu piece', menuPiece === 'menu', menuPiece);
  const slider = await page.evaluate(() => {
    const ui = window.loamlineUi;
    if (ui && typeof ui.showScreen === 'function') ui.showScreen('settings');
    const btn = [...document.querySelectorAll('button')].find((b) => /settings/i.test(b.textContent || ''));
    if (!document.querySelector('#set-music') && btn) btn.click();
    const el = document.querySelector('#set-music');
    if (!el) return null;
    el.value = '0.25';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return { v: window.loamline.profile.settings.musicVolume, label: document.querySelector('#val-music')?.textContent };
  });
  check('settings slider present and works', !!slider && slider.v === 0.25 && slider.label === '25%', JSON.stringify(slider));
  if (slider) {
    await page.screenshot({ path: (process.env.SHOT || '/tmp') + '/music-settings.png' });
  }
  // Hidden tab: suspend without errors.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(300);
  check('hide/show tab without errors', true);
  await page.close();
}

// ---- 3. Bell, mix stream, spectating, split lines (follow-up round) -----------------------
{
  const page = await open(0.5);
  await page.evaluate(() => window.loamline.sound.unlock());
  await page.waitForFunction(() => !!window.loamline.music.engine, null, { timeout: 30000 });

  // The mix as a MediaStream, recorded audio-only: a hard-left bell with the music off must come
  // out non-silent and louder on the left.
  const rec = await page.evaluate(async () => {
    const e = window.loamline;
    e.profile.settings.musicVolume = 0;
    e.applySettings();
    await new Promise((r) => setTimeout(r, 400));
    const s = e.sound.captureMixStream();
    if (!s) return { err: 'no stream' };
    const tracks = s.getAudioTracks().map((t) => ({ kind: t.kind, state: t.readyState }));
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find((m) => MediaRecorder.isTypeSupported(m));
    const avMime = ['video/webm;codecs=vp8,opus', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2'].filter((m) => MediaRecorder.isTypeSupported(m));
    const chunks = [];
    const mr = new MediaRecorder(s, { mimeType: mime });
    mr.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
    const done = new Promise((r) => (mr.onstop = r));
    mr.start(200);
    await new Promise((r) => setTimeout(r, 250));
    const played = [];
    for (let i = 0; i < 3; i++) {
      played.push(e.sound.playBell(1, -1));
      await new Promise((r) => setTimeout(r, 450));
    }
    mr.stop();
    await done;
    e.sound.releaseMixStream();
    const blob = new Blob(chunks, { type: mime });
    const ac = new AudioContext();
    let L = 0, R = 0, peak = 0, len = 0, ch = 0;
    try {
      const buf = await ac.decodeAudioData(await blob.arrayBuffer());
      ch = buf.numberOfChannels;
      len = buf.duration;
      const l = buf.getChannelData(0);
      const r = buf.getChannelData(Math.min(1, ch - 1));
      for (let i = 0; i < l.length; i++) {
        L += l[i] * l[i];
        R += r[i] * r[i];
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
      }
      L = Math.sqrt(L / l.length);
      R = Math.sqrt(R / r.length);
    } catch (err) {
      return { err: 'decode ' + err.message, size: blob.size, mime };
    }
    // A video+audio recorder can be built from a canvas track plus the mix track.
    let avOk = null;
    try {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 36;
      const s2 = e.sound.captureMixStream();
      const av = new MediaStream([...c.captureStream(30).getVideoTracks(), s2.getAudioTracks()[0]]);
      const r2 = new MediaRecorder(av, { mimeType: avMime[0] });
      r2.start();
      avOk = { state: r2.state, tracks: av.getTracks().map((t) => t.kind).sort().reverse().join('+') };
      r2.stop();
      av.getVideoTracks().forEach((t) => t.stop());
      e.sound.releaseMixStream();
    } catch (err) {
      avOk = { err: err.message };
    }
    e.profile.settings.musicVolume = 0.5;
    e.applySettings();
    return { tracks, mime, avMime, size: blob.size, played, seconds: +len.toFixed(2), channels: ch, rmsL: +(20 * Math.log10(L + 1e-9)).toFixed(1), rmsR: +(20 * Math.log10(R + 1e-9)).toFixed(1), peak: +peak.toFixed(3), avOk };
  });
  console.log('mix stream:', JSON.stringify(rec));
  check('mix stream has a live audio track', !!rec.tracks && rec.tracks.length === 1 && rec.tracks[0].state === 'live', JSON.stringify(rec.tracks));
  check('bell plays through SoundEngine', !!rec.played && rec.played.every(Boolean));
  check('recorded mix is not silent', rec.peak > 0.01 && rec.rmsL > -60, `peak ${rec.peak} L ${rec.rmsL} dB`);
  check('bell panned left is louder on the left', rec.channels === 2 && rec.rmsL > rec.rmsR + 3, `L ${rec.rmsL} R ${rec.rmsR}`);
  check('video+audio MediaRecorder starts with the mix track', !!rec.avOk && rec.avOk.state === 'recording' && rec.avOk.tracks === 'video+audio', JSON.stringify(rec.avOk) + ' ' + JSON.stringify(rec.avMime));

  // BellSound (the multiplayer bell) now goes through SoundEngine.
  const bs = await page.evaluate(() => {
    const e = window.loamline;
    const b = e.bellSound();
    const before = e.sound.voices;
    b.play(0.8, 0.5);
    return { before, after: e.sound.voices };
  });
  check('BellSound plays via SoundEngine voices', bs.after > bs.before, JSON.stringify(bs));

  // Spectating in the menu: the trail's piece at a steady middle intensity, menu piece afterwards.
  await page.waitForFunction(() => !!window.loamline.music.engine, null, { timeout: 30000 });
  const sp = await page.evaluate(async () => {
    const e = window.loamline;
    e.loadZoneWorld('red_mesa');
    Object.defineProperty(e, 'spectating', { configurable: true, get: () => true });
    await new Promise((r) => setTimeout(r, 2500));
    const m = e.music.engine;
    const during = { style: m.currentStyle.id, phase: m.currentPhase, i: +m.currentIntensity.toFixed(2) };
    delete e.spectating;
    await new Promise((r) => setTimeout(r, 2500));
    return { during, after: e.music.engine.currentStyle.id };
  });
  check('spectating plays the trail piece, steady', sp.during.style === 'mesa' && sp.during.phase === 'play' && Math.abs(sp.during.i - 0.55) < 0.05, JSON.stringify(sp.during));
  check('menu piece again after spectating', sp.after === 'menu', sp.after);

  // A clean hard split line: an ornament.
  const ln = await page.evaluate(async () => {
    const e = window.loamline;
    e.startZone('honey_run');
    await new Promise((r) => setTimeout(r, 3000));
    e.debugSim(2, {}, 12);
    e.events.emit({ type: 'run_go' });
    await new Promise((r) => setTimeout(r, 400));
    const m = e.music.engine;
    const n0 = m.stats.notes;
    e.events.emit({ type: 'line', split: 0, lane: 'left', hard: true, clean: true, name: 'test', points: 200 });
    const n1 = m.stats.notes;
    e.events.emit({ type: 'line', split: 1, lane: 'right', hard: false, clean: true, name: 'test', points: 0 });
    return { flourish: n1 - n0, easy: m.stats.notes - n1 };
  });
  check('clean hard line → flourish, easy line → none', ln.flourish >= 4 && ln.easy === 0, JSON.stringify(ln));
  await page.close();
}

console.log('\nPASS', ok.length, '\n  ' + ok.join('\n  '));
console.log('FAIL', bad.length, bad.length ? '\n  ' + bad.join('\n  ') : '');
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
process.exit(bad.length || errors.length ? 1 : 0);

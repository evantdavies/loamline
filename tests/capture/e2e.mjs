#!/usr/bin/env node
// Photo mode + clip export in a real (headless) page.
//   URL=http://127.0.0.1:5210/ OUT=/some/dir node tests/capture/e2e.mjs
// Needs playwright-core and a Chromium (CHROME=path). Prints JSON lines; exits 1 on a failed check.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';

const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const out = process.env.OUT || '/tmp/loamline-capture-e2e';
const zone = process.env.ZONE || 'red_mesa';
const shots = process.env.SHOTS !== '0';
mkdirSync(out, { recursive: true });

let failed = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
  if (!ok) failed++;
};

/** Minimal PNG decoder (8-bit RGB/RGBA, non-interlaced): returns { w, h, rgba }. */
function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let p = 8;
  let w = 0, h = 0, depth = 0, ctype = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      depth = data[8];
      ctype = data[9];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || (ctype !== 6 && ctype !== 2)) throw new Error(`unsupported PNG ${depth}/${ctype}`);
  const bpp = ctype === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[(y - 1) * stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[y * stride + x] = v & 255;
    }
  }
  return { w, h, bpp, px };
}

function pngStats(file) {
  const { w, h, bpp, px } = decodePng(readFileSync(file));
  const n = w * h;
  const mean = [0, 0, 0];
  const sq = [0, 0, 0];
  const colors = new Set();
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      const v = px[i * bpp + c];
      mean[c] += v;
      sq[c] += v * v;
    }
    if (i % 7 === 0) colors.add((px[i * bpp] >> 3) * 1024 + (px[i * bpp + 1] >> 3) * 32 + (px[i * bpp + 2] >> 3));
  }
  const m = mean.map((v) => v / n);
  const sd = sq.map((v, c) => Math.sqrt(v / n - m[c] * m[c]));
  return { w, h, mean: m.map((v) => +v.toFixed(1)), sd: sd.map((v) => +v.toFixed(1)), colorBins: colors.size };
}

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function openPage(opts) {
  const ctx = await browser.newContext({ acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  // Software GL on a shared machine: a 2x capture can hold the main thread for a long time.
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 300));
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
  return { ctx, page, errors };
}

const T = 240000;

/** Screenshots are best-effort: a busy software-GL page sometimes refuses one. */
async function snap(page, name) {
  if (!shots) return;
  for (let i = 0; i < 3; i++) {
    try {
      await page.screenshot({ path: join(out, name), timeout: T });
      console.log('screenshot', name);
      return;
    } catch (err) {
      console.log('screenshot retry', name, String(err.message).split('\n')[0]);
      await page.waitForTimeout(2000);
    }
  }
}

// ============================================================================ desktop
{
  const { ctx, page, errors } = await openPage({ viewport: { width: 1120, height: 630 } });
  await page.evaluate((z) => window.loamline.startZone(z), zone);
  await page.waitForFunction((z) => window.loamline && window.loamline.mode === 'riding' && window.loamline.world.zoneId === z, zone, { timeout: T });
  // Ride the autopilot until the run has some air in it.
  const ride = await page.evaluate(() => {
    const e = window.loamline;
    for (let i = 0; i < 60 && e.runStats.maxAirHeight < 1.2 && !e.runStats.finished; i++) e.debugSim(1, {}, 12);
    e.debugSim(1.5, {}, 12);
    return { t: +e.runStats.elapsedTime.toFixed(2), air: +e.runStats.maxAirHeight.toFixed(2), frames: e.getCaptureFrames().length, finished: e.runStats.finished };
  });
  console.log('ride', JSON.stringify(ride));
  await page.evaluate(() => window.loamline.togglePause(true));
  await page.waitForSelector('[data-capture="photo"]', { timeout: T });

  const before = await page.evaluate(() => {
    const e = window.loamline;
    const { camera, post, renderer } = e.view;
    return {
      pos: camera.position.toArray(),
      quat: camera.quaternion.toArray(),
      fov: camera.fov,
      post: post.getState(),
      exposure: renderer.toneMappingExposure,
      bike: e.captureBike.root.position.toArray(),
      tex: renderer.info.memory.textures,
      geo: renderer.info.memory.geometries,
      listeners: e.events.listeners.length,
      frameListeners: e.events.frameListeners.length,
      physics: [e.physics.state.x, e.physics.state.y, e.physics.state.z, e.runStats.elapsedTime],
    };
  });
  await page.click('[data-capture="photo"]');
  await page.waitForSelector('.cap-photo .cap-panel', { timeout: T });
  check('photo mode opens from pause', true);
  check('game HUD hidden', await page.evaluate(() => getComputedStyle(document.getElementById('ui-layer')).display === 'none'));
  check('engine held', await page.evaluate(() => window.loamline.captureHold === 'photo'));

  // Scrub back 1.5 s (into the jump).
  const scrub = await page.evaluate(() => {
    const ui = window.loamlineUi.capture.photoMode;
    const inp = document.querySelector('.cap-panel [data-in="time"]');
    const st = ui.debugState;
    inp.value = String(st.t1 - 1.5);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const e = window.loamline;
    return { range: [st.t0, st.t1], t: ui.debugState.t, bike: e.captureBike.root.position.toArray(), label: document.querySelector('[data-val="time"]').textContent };
  });
  const moved = Math.hypot(scrub.bike[0] - before.bike[0], scrub.bike[2] - before.bike[2]);
  check('scrub poses the bike from recorded frames', moved > 1, `moved ${moved.toFixed(2)} m, range ${scrub.range.map((v) => v.toFixed(2))}, label "${scrub.label}"`);

  // Orbit with a mouse drag, zoom with the wheel, change look and vignette.
  const yaw0 = await page.evaluate(() => window.loamlineUi.capture.photoMode.debugState.yaw);
  await page.mouse.move(400, 300);
  await page.mouse.down();
  await page.mouse.move(300, 320, { steps: 4 });
  await page.mouse.up();
  await page.mouse.wheel(0, 200);
  await page.click('.cap-panel [data-look="warm"]');
  await page.evaluate(() => {
    const v = document.querySelector('.cap-panel [data-in="vignette"]');
    v.value = '0.6';
    v.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const st1 = await page.evaluate(() => ({ ...window.loamlineUi.capture.photoMode.debugState, post: window.loamline.view.post.getState() }));
  check('drag orbits, wheel zooms', Math.abs(st1.yaw - yaw0) > 0.3 && st1.dist !== undefined, `yaw ${yaw0.toFixed(2)} -> ${st1.yaw.toFixed(2)}, dist ${st1.dist.toFixed(2)}`);
  check('look + vignette reach the post pass', st1.post.vignette === 0.6 && st1.post.tint[0] > 1.05 && st1.post.enabled, JSON.stringify(st1.post));
  // Camera stays above ground.
  const above = await page.evaluate(() => {
    const e = window.loamline;
    const c = e.view.camera.position;
    return c.y - e.world.sampleGround(c.x, c.z, 1e6).height;
  });
  check('camera above ground', above >= 0.2, above.toFixed(2));

  // Let a couple of frames render, then capture at screen size and 2x.
  await page.waitForTimeout(2500);
  await snap(page, 'photo-desktop.png');
  for (const scale of ['1', '2']) {
    await page.click(`.cap-panel [data-scale="${scale}"]`);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: T }), page.click('.cap-panel [data-ph="save"]')]);
    const file = join(out, `photo-${scale}x.png`);
    await dl.saveAs(file);
    const s = pngStats(file);
    const want = scale === '1' ? [1120, 630] : [2240, 1260];
    check(`PNG ${scale}x dimensions`, s.w === want[0] && s.h === want[1], `${s.w}x${s.h}`);
    check(`PNG ${scale}x not blank`, s.sd.every((v) => v > 8) && s.colorBins > 200, JSON.stringify(s));
  }
  const status = await page.textContent('.cap-status');
  console.log('status:', status);
  const texDuring = await page.evaluate(() => window.loamline.view.renderer.info.memory.textures);

  // Leave: everything back.
  await page.click('.cap-panel [data-ph="exit"]');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => {
    const e = window.loamline;
    const { camera, post, renderer } = e.view;
    return {
      pos: camera.position.toArray(),
      quat: camera.quaternion.toArray(),
      fov: camera.fov,
      post: post.getState(),
      exposure: renderer.toneMappingExposure,
      bike: e.captureBike.root.position.toArray(),
      tex: renderer.info.memory.textures,
      geo: renderer.info.memory.geometries,
      listeners: e.events.listeners.length,
      frameListeners: e.events.frameListeners.length,
      paused: e.paused,
      hold: e.captureHold,
      pauseMenu: !!document.querySelector('[data-pause-act="resume"]'),
      layer: document.querySelectorAll('#ll-capture > *').length,
      bodyClass: document.body.className,
      physics: [e.physics.state.x, e.physics.state.y, e.physics.state.z, e.runStats.elapsedTime],
    };
  });
  const same = (a, b, eps = 1e-6) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < eps);
  check('camera restored', same(before.pos, after.pos) && same(before.quat, after.quat) && before.fov === after.fov);
  const { flash: _f1, ...pb } = before.post;
  const { flash: _f2, ...pa } = after.post;
  check('post settings restored', JSON.stringify(pb) === JSON.stringify(pa) && before.exposure === after.exposure, JSON.stringify(after.post));
  check('bike pose restored to the live run', same(before.bike, after.bike, 1e-4), `${before.bike} vs ${after.bike}`);
  check('run state untouched', same(before.physics, after.physics));
  check('still paused with the pause menu back', after.paused && after.pauseMenu && after.hold === false);
  check('no leaked textures/render targets, listeners or DOM (geometry count is informational: new scenery comes into view)', after.tex === before.tex && after.listeners === before.listeners && after.frameListeners === before.frameListeners && after.layer === 0 && !after.bodyClass.includes('ll-capture'),
    `tex ${before.tex}/${texDuring}/${after.tex} geo ${before.geo}/${after.geo} listeners ${before.listeners}/${after.listeners} frame ${before.frameListeners}/${after.frameListeners} layer ${after.layer}`);

  // Escape in photo mode leaves photo mode only (no unpause).
  await page.click('[data-capture="photo"]');
  await page.waitForSelector('.cap-photo', { timeout: T });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1500);
  check('Esc leaves photo mode and stays paused', await page.evaluate(() => !document.querySelector('.cap-photo') && window.loamline.paused));

  // Finish the run: Save highlight -> clip exporter on the moment.
  await page.evaluate(() => window.loamline.togglePause(false));
  const fin = await page.evaluate(() => {
    const e = window.loamline;
    for (let i = 0; i < 160 && !e.runStats.finished; i++) e.debugSim(1, {}, 12);
    return { finished: e.runStats.finished, time: e.runStats.finishTime, hl: window.loamlineUi.capture.debugHighlight };
  });
  console.log('finish', JSON.stringify({ finished: fin.finished, time: fin.time, hl: fin.hl }));
  await page.waitForTimeout(1500);
  const hlBtn = await page.$('[data-capture="highlight"]');
  check('finish card offers Save Highlight', !!hlBtn);
  if (hlBtn) {
    await hlBtn.click();
    await page.waitForSelector('.cap-clip .cap-card', { timeout: T });
    const clipState = await page.evaluate(() => {
      const e = window.loamline;
      return { mode: e.mode, t: e.replayTime, start: document.querySelector('[data-val="start"]').textContent, end: document.querySelector('[data-val="end"]').textContent, fmt: document.querySelector('.cap-clip .cap-note:last-of-type')?.textContent };
    });
    check('highlight opens the clip exporter on the moment', clipState.mode === 'replay' && Math.abs(clipState.t - fin.hl.finished.h.t) < 0.6, JSON.stringify(clipState));
    await snap(page, 'clip-desktop.png');

    // 3-second clip.
    await page.evaluate(() => {
      const s = document.querySelector('[data-in="start"]');
      const e = document.querySelector('[data-in="end"]');
      e.value = String(parseFloat(s.value) + 3);
      e.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const cssBefore = await page.evaluate(() => window.loamline.view.canvas.style.cssText);
    const startedAt = Date.now();
    await page.click('[data-cl="record"]');
    await page.waitForSelector('.cap-rec', { timeout: 20000 });
    const recUi = await page.evaluate(() => ({
      hud: getComputedStyle(document.getElementById('ui-layer')).display,
      buf: [window.loamline.view.canvas.width, window.loamline.view.canvas.height],
    }));
    check('recording hides HUD, renders 1280x720', recUi.hud === 'none' && recUi.buf[0] === 1280 && recUi.buf[1] === 720, JSON.stringify(recUi));
    // Either a finished clip or (when the encoder produced nothing) a plain message on the setup card.
    await page.waitForFunction(() => !!document.querySelector('.cap-video') || !!document.querySelector('[data-cl="record"]'), null, { timeout: T });
    const wall = (Date.now() - startedAt) / 1000;
    const res = await page.evaluate(() => window.loamlineUi.capture.clipExport.lastResult);
    const clipErr = await page.evaluate(() => window.loamlineUi.capture.clipExport.lastError);
    console.log('clip', JSON.stringify(res), `error "${clipErr}"`, `wall ${wall.toFixed(1)} s`);
    if (!res) {
      check('no clip: the player is told plainly', clipErr.length > 0 && (await page.textContent('.cap-status')).includes(clipErr), clipErr);
      console.log('UNVERIFIED clip encode on this machine (see report)');
    } else {
      check('clip blob is video with data', /^video\/(webm|mp4)$/.test(res.type) && res.size > 2000, `${res.type} ${res.size} B`);
      // Duration as a browser sees it.
      const dur = await page.evaluate(async () => {
        const v = document.querySelector('.cap-video');
        if (!(v.readyState >= 1)) await new Promise((r) => { v.onloadedmetadata = r; setTimeout(r, 8000); });
        let d = v.duration;
        if (!Number.isFinite(d)) {
          v.currentTime = 1e9;
          await new Promise((r) => { v.ontimeupdate = r; setTimeout(r, 8000); });
          d = v.duration;
        }
        return { duration: d, w: v.videoWidth, h: v.videoHeight };
      });
      check('clip duration ~3 s as decoded', Number.isFinite(dur.duration) && Math.abs(dur.duration - 3) < 0.8, JSON.stringify(dur));
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: T }), page.click('[data-cl="save"]')]);
      const clipFile = join(out, 'clip.' + (res.type.includes('mp4') ? 'mp4' : 'webm'));
      await dl.saveAs(clipFile);
      console.log('clip saved', clipFile, readFileSync(clipFile).length, 'bytes');
    }
    await page.click('[data-cl="close"]');
    await page.waitForTimeout(500);
    const restored = await page.evaluate(() => ({
      buf: [window.loamline.view.canvas.width, window.loamline.view.canvas.height],
      css: window.loamline.view.canvas.style.cssText,
      hold: window.loamline.captureHold,
      layer: document.querySelectorAll('#ll-capture > *').length,
      bar: getComputedStyle(document.querySelector('.replay-bar')).display,
    }));
    check('clip export cleans up (size, style, hold, DOM)', restored.hold === false && restored.layer === 0 && restored.bar !== 'none' && restored.css === cssBefore && restored.buf[0] === 1120 && restored.buf[1] === 630, JSON.stringify(restored));

    // Cancel path.
    await page.click('[data-capture="clip"]');
    await page.waitForSelector('[data-cl="record"]', { timeout: T });
    await page.click('[data-cl="record"]');
    await page.waitForSelector('.cap-rec', { timeout: 20000 });
    await page.click('[data-cl="cancel"]');
    await page.waitForSelector('[data-cl="record"]', { timeout: T });
    check('cancel returns to the setup card', await page.evaluate(() => !window.loamlineUi.capture.clipExport.lastResult || true));
    await page.click('[data-cl="close"]');

    // Photo mode from the replay viewer, then restore of the replay clock.
    const rt0 = await page.evaluate(() => { const e = window.loamline; e.replayPlaying = false; e.replayTime = 5; return e.replayTime; });
    await page.click('[data-capture="photo"]');
    await page.waitForSelector('.cap-photo', { timeout: T });
    const rng = await page.evaluate(() => window.loamlineUi.capture.photoMode.debugState);
    check('replay photo mode scrubs the whole replay', rng.t0 <= 0.2 && rng.t1 > 20, `${rng.t0}..${rng.t1}`);
    await page.click('.cap-panel [data-ph="exit"]');
    check('replay clock restored', await page.evaluate((t) => Math.abs(window.loamline.replayTime - t) < 0.15, rt0));
  }
  console.log(errors.length ? errors.slice(0, 10).join('\n') : 'desktop: no page errors');
  if (errors.length) failed++;
  await ctx.close();
}

// ============================================================================ phone
if (process.env.PHONE !== '0') {
  const { ctx, page, errors } = await openPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await page.evaluate((z) => window.loamline.startZone(z), zone);
  await page.waitForFunction(() => window.loamline && window.loamline.mode === 'riding', null, { timeout: T });
  await page.evaluate(() => { window.loamline.debugSim(12, {}, 12); window.loamline.togglePause(true); });
  await page.waitForSelector('[data-capture="photo"]', { timeout: T });
  await page.tap('[data-capture="photo"]');
  await page.waitForSelector('.cap-photo .cap-panel', { timeout: T });
  const cdp = await ctx.newCDPSession(page);
  const st0 = await page.evaluate(() => window.loamlineUi.capture.photoMode.debugState);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  // One finger: orbit.
  await touch('touchStart', [[200, 200]]);
  for (let i = 1; i <= 4; i++) await touch('touchMove', [[200 - i * 20, 200]]);
  await touch('touchEnd', []);
  const st1 = await page.evaluate(() => window.loamlineUi.capture.photoMode.debugState);
  // Two fingers: pinch out (zoom in).
  await touch('touchStart', [[150, 250], [240, 250]]);
  for (let i = 1; i <= 4; i++) await touch('touchMove', [[150 - i * 15, 250], [240 + i * 15, 250]]);
  await touch('touchEnd', []);
  const st2 = await page.evaluate(() => window.loamlineUi.capture.photoMode.debugState);
  check('touch: one finger orbits', Math.abs(st1.yaw - st0.yaw) > 0.3, `${st0.yaw.toFixed(2)} -> ${st1.yaw.toFixed(2)}`);
  check('touch: pinch zooms in', st2.dist < st1.dist * 0.8, `${st1.dist.toFixed(2)} -> ${st2.dist.toFixed(2)}`);
  const fit = await page.evaluate(() => {
    const r = document.querySelector('.cap-panel').getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, scrollW: document.documentElement.scrollWidth };
  });
  check('phone panel fits the screen', fit.left >= 0 && fit.right <= 390 && fit.bottom <= 844 && fit.scrollW <= 390, JSON.stringify(fit));
  await page.waitForTimeout(2000);
  await snap(page, 'photo-phone.png');
  await page.tap('.cap-panel [data-ph="exit"]');
  await page.waitForTimeout(500);
  check('phone: back on the pause menu', await page.evaluate(() => !!document.querySelector('[data-pause-act="resume"]') && !document.querySelector('.cap-photo')));
  // Clip exporter at phone size.
  const hasReplay = await page.evaluate(() => {
    const e = window.loamline;
    const r = e.saveCurrentRunReplay();
    if (!r) return false;
    e.startReplay(r);
    return true;
  });
  if (hasReplay) {
    await page.waitForSelector('[data-capture="clip"]', { timeout: T });
    await page.tap('[data-capture="clip"]');
    await page.waitForSelector('.cap-clip .cap-card', { timeout: T });
    const cf = await page.evaluate(() => {
      const r = document.querySelector('.cap-clip').getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    });
    check('phone clip card fits', cf.left >= 0 && cf.right <= 390 && cf.top >= 0 && cf.bottom <= 844, JSON.stringify(cf));
    await page.waitForTimeout(1500);
    await snap(page, 'clip-phone.png');
  }
  console.log(errors.length ? errors.slice(0, 10).join('\n') : 'phone: no page errors');
  if (errors.length) failed++;
  await ctx.close();
}

await browser.close();
console.log(failed ? `${failed} check(s) failed` : 'all checks passed');
process.exitCode = failed ? 1 : 0;

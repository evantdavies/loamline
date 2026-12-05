// Real-time rides on a real GPU: frame rate per trail, plus timestamped frames and a per-frame state log.
// Serve a build first (npx vite build --outDir <dir> && npx vite preview --outDir <dir> --port 5263).
// The GPU needs the user in the render and video groups and Mesa's EGL and Vulkan drivers installed.
//   ZONES=a,b CAM=first_person|chase LEVEL=expert VIDEO=1 NTH=6 WHIP=0|1|-1 OUT=dir node tools/gpu/ride.mjs
// Then contact sheets: node tools/gpu/sheets.mjs <OUT>/<zone>-<cam> overview|airs, or framesat.mjs <dir> <out.png> s1 s2 ...
import { createRequire } from 'module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5263/';
const zones = (process.env.ZONES || 'honey_run').split(',');
const cam = process.env.CAM || 'first_person';
const level = process.env.LEVEL || 'expert';
const video = process.env.VIDEO === '1';
const outDir = process.env.OUT || 'vid';
const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
});
const errors = [];
for (const zone of zones) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const fs = await import('node:fs');
  const frameDir = `${outDir}/${zone}-${cam}`;
  let cdp = null;
  let nFrames = 0;
  page.on('pageerror', (e) => errors.push(zone + ' PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(zone + ' CONSOLE ' + m.text().slice(0, 200)); });
  const t0 = Date.now();
  await page.goto(url);
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
  const loadS = (Date.now() - t0) / 1000;
  const renderer = await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl2'); const e = gl && gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; });
  await page.evaluate(({ cam, level }) => { const e = window.loamline; e.profile.seenIntro = true; e.profile.settings.postFx = true; e.profile.settings.shadows = true; e.profile.settings.cameraMode = cam; e.profile.settings.difficulty = level; e.profile.settings.musicVolume = 0; e.applySettings(); }, { cam, level });
  await page.evaluate((z) => window.loamline.startZone(z), zone);
  await page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.world.zoneId === z && !document.querySelector('.load-veil'), zone, { timeout: 120000 });
  // Frame counter in the page.
  await page.evaluate(() => { window.__fr = []; let last = performance.now(); const tick = (t) => { window.__fr.push(t - last); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  // Per-frame state log (wall clock) so frames can be matched to what the bike is doing.
  await page.evaluate(() => { window.__log = []; const lg = () => { const e = window.loamline; const st = e.physics.state; window.__log.push([Date.now(), Math.round(st.trailS * 10) / 10, st.grounded ? 1 : 0, Math.round(st.speed * 10) / 10, Math.round((st.whipAngle || 0) * 100) / 100, st.crashed ? 1 : 0]); requestAnimationFrame(lg); }; requestAnimationFrame(lg); });
  if (video) {
    fs.rmSync(frameDir, { recursive: true, force: true });
    fs.mkdirSync(frameDir, { recursive: true });
    cdp = await ctx.newCDPSession(page);
    cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
      fs.writeFileSync(`${frameDir}/${Math.round(metadata.timestamp * 1000)}.jpg`, Buffer.from(data, 'base64'));
      nFrames++;
      try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1280, maxHeight: 720, everyNthFrame: Number(process.env.NTH || 6) });
  }
  await page.evaluate((w) => { window.loamline.debugAutoWhip = w; window.loamline.debugAutoRide = 30; }, Number(process.env.WHIP || 0));
  const tRide = Date.now();
  let finished = false;
  const samples = [];
  while (Date.now() - tRide < 240000) {
    await page.waitForTimeout(2000);
    const st = await page.evaluate(() => { const e = window.loamline; const fr = window.__fr.splice(0); const avg = fr.length ? fr.reduce((a, b) => a + b, 0) / fr.length : 0; const sorted = fr.slice().sort((a, b) => a - b); return { s: Math.round(e.physics.state.trailS), fps: avg ? 1000 / avg : 0, p95: sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0, q: e.qualityLevel, fin: e.runStats.finished, crashes: e.runStats.crashes, t: e.runStats.elapsedTime }; });
    samples.push(st);
    if (st.fin) { finished = true; break; }
  }
  await page.evaluate(() => { window.loamline.debugAutoRide = 0; });
  if (cdp) { try { await cdp.send('Page.stopScreencast'); } catch {} }
  if (video) fs.writeFileSync(`${frameDir}/log.json`, JSON.stringify(await page.evaluate(() => window.__log)));
  const fin = await page.evaluate(() => { const e = window.loamline; return { time: +(e.runStats.finishTime || e.runStats.elapsedTime).toFixed(1), crashes: e.runStats.crashes, medal: e.lastMedal ?? null }; });
  const fps = samples.map((x) => x.fps).filter((x) => x > 0);
  const summary = { zone, cam, level, renderer: renderer.slice(0, 60), loadS: +loadS.toFixed(1), finished, ...fin, wallS: Math.round((Date.now() - tRide) / 1000), fpsAvg: +(fps.reduce((a, b) => a + b, 0) / fps.length).toFixed(1), fpsMin: +Math.min(...fps).toFixed(1), worstP95ms: +Math.max(...samples.map((x) => x.p95)).toFixed(1), qualityMax: Math.max(...samples.map((x) => x.q)), trace: samples.map((x) => `${x.s}:${x.fps.toFixed(0)}`).join(' ') };
  console.log(JSON.stringify(summary));
  await ctx.close();
  if (video) console.log('frames', zone, nFrames, frameDir);
}
console.log(errors.length ? errors.slice(0, 10).join('\n') : 'no page errors');
await browser.close();

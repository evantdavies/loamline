// Recorded sound in the real game: auto-rides a few trails in one page and checks there are no page
// errors, the bike set and each trail's soundscape load and play, and every sound bundle is fetched
// at most once (riding a trail again, or another trail, must not fetch again).
// Serve a production build first (npx vite build --outDir <dir> && npx vite preview --outDir <dir> --port N).
//   URL=http://127.0.0.1:N/ [ZONES=honey_run,slate_works,whiteout] [SECS=12] [GPU=1] node tests/audio/ride.mjs
import { createRequire } from 'node:module';

const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL;
if (!url) throw new Error('set URL to a served build');
const zones = (process.env.ZONES || 'honey_run,slate_works,whiteout').split(',');
const secs = Number(process.env.SECS || 12);
const gpu = process.env.GPU === '1' ? ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE', '--ignore-gpu-blocklist', '--enable-gpu'] : [];

let failed = 0;
let total = 0;
function check(name, ok, detail = '') {
  total++;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail !== '' ? `  (${typeof detail === 'string' ? detail : JSON.stringify(detail)})` : ''}`);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: [...gpu, '--autoplay-policy=no-user-gesture-required'],
});
const errors = [];
const sfxRequests = new Map();
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' || (m.type() === 'warning' && m.text().startsWith('sfx '))) errors.push(`CONSOLE ${m.text().slice(0, 200)}`);
  });
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/sfx/')) sfxRequests.set(u.pathname, (sfxRequests.get(u.pathname) || 0) + 1);
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 180000 });
  await page.evaluate(() => {
    const e = window.loamline;
    e.profile.seenIntro = true;
    e.profile.settings.musicVolume = 0;
    e.applySettings();
  });
  const expect = { honey_run: 'meadow', slate_works: 'quarry', whiteout: 'winter' };
  for (const zone of [...zones, zones[0]]) {
    await page.evaluate((z) => window.loamline.startZone(z), zone);
    await page.waitForFunction((z) => window.loamline.mode === 'riding' && window.loamline.world.zoneId === z && !document.querySelector('.load-veil'), zone, { timeout: 180000 });
    await page.evaluate(() => {
      window.loamline.debugAutoRide = 30;
    });
    await page.waitForTimeout(secs * 1000);
    const st = await page.evaluate(() => {
      const e = window.loamline;
      e.debugAutoRide = 0;
      const s = e.physics.state;
      return { ...e.sound.soundscapeState, trailS: Math.round(s.trailS), ctx: e.sound.ctx ? e.sound.ctx.state : 'none', theme: e.world.theme ? Object.keys(e.world.theme).length : 0 };
    });
    const want = expect[zone];
    check(`${zone}: rode ${secs} s with the bike set loaded`, st.bike && st.trailS > 5, `audio ${st.ctx}, ${st.trailS} m`);
    if (want) check(`${zone}: soundscape ${want} playing`, st.playing === want, st.playing);
  }
  const counts = [...sfxRequests.entries()];
  console.log('     sfx requests:', counts.map(([p, n]) => `${p.split('/').pop()} x${n}`).join(', '));
  check('each sound bundle fetched once', counts.length > 0 && counts.every(([, n]) => n === 1));
  const sets = await page.evaluate(() => window.loamline.sound.soundscapeState.fetches);
  check('the engine asked for each set once', Object.values(sets).every((n) => n === 1), sets);
  check('no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
} finally {
  await browser.close();
}
console.log(`\n${total - failed}/${total} checks passed`);
process.exit(failed ? 1 : 0);

// First-person screenshots of split entries in the real game (software WebGL; slow).
//   URL=http://127.0.0.1:5210/ OUT=<dir> SHOTS=red_mesa:0:-30,honey_run:0:-20 node tests/lines/shots.mjs
// Each shot: zone:splitIndex:offset metres from the split start (negative = before it).
import { createRequire } from 'module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const url = process.env.URL || 'http://127.0.0.1:5210/';
const outDir = process.env.OUT || '.';
const shots = (process.env.SHOTS || 'red_mesa:0:-24').split(',').map((x) => x.split(':'));
const browser = await chromium.launch({
  executablePath: process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1120, height: 630 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 300)); });
await page.goto(url);
await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
for (const [zone, idx, off] of shots) {
  // The shared dev server hot-reloads while other people edit: retry until the zone is up.
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      await page.waitForFunction(() => !!window.loamline && !!window.loamline.world, null, { timeout: 120000 });
      await page.evaluate((z) => window.loamline.startZone(z), zone);
      await page.waitForFunction((z) => window.loamline && window.loamline.world && window.loamline.mode === 'riding' && window.loamline.world.zoneId === z, zone, { timeout: 90000 });
      break;
    } catch (err) {
      console.log('retry', zone, String(err).slice(0, 80));
    }
  }
  const info = await page.evaluate(([i, o]) => {
    const e = window.loamline;
    e.profile.settings.cameraMode = 'first_person';
    const sp = e.world.trail.splits[+i];
    if (!sp) return 'no split';
    e.debugWarp(sp.s0 + +o - 6, 9);
    e.debugLane = 'hard';
    e.debugSim(0.7, {}, 9);
    return JSON.stringify({ s0: sp.s0, names: sp.names, hard: sp.hard, bikeS: e.physics.state.trailS });
  }, [idx, off]);
  console.log(zone, idx, off, info);
  await page.waitForTimeout(4000);
  const still = await page.evaluate((z) => !!window.loamline && window.loamline.world.zoneId === z && window.loamline.mode === 'riding', zone);
  if (!still) console.log('page reloaded under us; shot may be wrong');
  await page.screenshot({ path: `${outDir}/split-${zone}-${idx}-${off}.png`, timeout: 180000 });
}
console.log(errors.length ? errors.slice(0, 10).join('\n') : 'no page errors');
await browser.close();

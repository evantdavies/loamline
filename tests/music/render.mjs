// Offline renders of the soundtrack for every trail theme, plus menu and garage, with measurements.
//   OUT=/some/dir node tests/music/render.mjs
// Bundles tests/music/render.ts with esbuild into OUT and runs it in a blank headless page
// (no dev server, so other edits can't reload the page mid-render). Needs playwright-core.
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const outDir = process.env.OUT || '.';
mkdirSync(outDir, { recursive: true });
const here = dirname(fileURLToPath(import.meta.url));
const bundle = join(outDir, 'render.bundle.js');
execFileSync('npx', ['esbuild', join(here, 'render.ts'), '--bundle', '--format=iife', '--target=es2020', '--outfile=' + bundle, '--log-level=warning'], {
  cwd: join(here, '..', '..'),
  stdio: 'inherit',
});
const wavZones = (process.env.WAV || 'honey_run,night_shift').split(',').filter(Boolean);

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0, 300));
});
await page.goto('about:blank');
await page.addScriptTag({ path: bundle });
await page.waitForFunction(() => window.musicTestReady === true, null, { timeout: 120000 });

const zones = (process.env.ZONES || 'honey_run,red_mesa,mossback,tinderbox,headland,slate_works,night_shift,whiteout,first_light').split(',');
const results = [];
const runs = [...zones.map((z) => ({ zone: z })), { piece: 'menu', seconds: 30 }, { piece: 'garage', seconds: 30 }];
if (process.env.GEN) runs.push({ zone: process.env.GEN });
for (const opts of runs) {
  const wav = !!opts.zone && wavZones.includes(opts.zone);
  const r = await page.evaluate((o) => window.musicTest.renderRide(o), { ...opts, wav });
  if (r.wav) {
    const file = join(outDir, `loamline-music-${r.zone}.wav`);
    writeFileSync(file, Buffer.from(r.wav, 'base64'));
    r.wavFile = file;
    delete r.wav;
  }
  results.push(r);
  const w = r.windows || {};
  console.log(
    `${String(r.zone).padEnd(12)} ${r.style.padEnd(7)} ${String(r.bpm).padStart(3)}bpm peak ${r.peak} (${r.peakDb} dB) rms ${r.rmsDb} dB dc ${r.dc} ` +
      `notes ${r.notes} peakVoices ${r.stats.peakVoices} dropped ${r.stats.dropped} offGrid ${r.offGrid} render ${r.renderMs}ms (${r.realtimeFactor}x)` +
      (r.windows ? ` | intro ${w.intro_0_3} ramp ${w.ramp_4_8}→${w.ramp_12_16}→${w.cruise_18_21} | low pre ${w.low_preJump_20_22} air ${w.low_inAir_22_7_23_3} after ${w.low_afterLanding_23_5_25} | crash ${w.crash_38_5_40_5} vs ${w.preCrash_35_37} | pause ${w.paused_44_2_45_4} | cadence ${w.cadence_54_58}` : ''),
  );
}

// Stall: the same ride with the scheduler frozen for 2 s at t = 15.
const stall = await page.evaluate(() => window.musicTest.renderRide({ zone: 'tinderbox', stallAt: 15 }));
console.log(
  `stall@15s tinderbox: stalls ${stall.stats.stalls} stepsFirstTickAfter ${stall.burstAfterStall} lateSteps ${stall.lateSteps} offGrid ${stall.offGrid} ` +
    `rms 15-17s ${stall.rmsPerSec.slice(15, 17).join(',')} (neighbours ${stall.rmsPerSec.slice(13, 15).join(',')} / ${stall.rmsPerSec.slice(17, 19).join(',')})`,
);
results.push({ ...stall, zone: 'tinderbox-stall' });

// Live context, real timer, 2 s main-thread freeze.
let live = null;
try {
  live = await page.evaluate(() => window.musicTest.liveStall());
  console.log('live freeze:', JSON.stringify(live));
} catch (e) {
  console.log('live freeze test failed:', e.message);
}

// Multiplayer countdown: tension under the count, release on GO.
const cd = await page.evaluate(() => window.musicTest.renderRide({ zone: 'red_mesa', countdown: true, seconds: 8 }));
console.log(`countdown red_mesa: rms 0.3-1.3s ${cd.windows.intro_0_1} → 2-3s ${cd.windows.intro_2_3} → after GO 4-8s ${cd.windows.ramp_4_8}; peak ${cd.peak}`);

// GO held for loads (unknown length), then set 3.5 s ahead: sustained tension, release on GO.
const hc = await page.evaluate(() => window.musicTest.renderRide({ zone: 'night_shift', heldCountdown: true, seconds: 12 }));
console.log(`held GO night_shift: held 1-5.5s ${hc.windows.held_1_5} dB, last second before GO ${hc.windows.held_8_5_9_4} dB, after GO ${hc.windows.held_after_go_9_6_11} dB; per second ${hc.rmsPerSec.join(',')}; peak ${hc.peak}`);

// Variation: the same trail on another run differs; the same run renders identically.
const corr = (a, b) => {
  let ab = 0, aa = 0, bb = 0;
  for (let k = 0; k < Math.min(a.length, b.length); k++) { ab += a[k] * b[k]; aa += a[k] * a[k]; bb += b[k] * b[k]; }
  return Math.abs(ab / Math.sqrt(aa * bb || 1));
};
const v1 = results.find((r) => r.zone === 'honey_run');
if (v1) {
  const v1b = await page.evaluate(() => window.musicTest.renderRide({ zone: 'honey_run', variation: 1 }));
  const v2 = await page.evaluate(() => window.musicTest.renderRide({ zone: 'honey_run', variation: 2 }));
  console.log(
    `variation honey_run: run1 vs run1 again corr ${corr(v1.fingerprint, v1b.fingerprint).toFixed(3)} / ${corr(v1.fingerprintLate, v1b.fingerprintLate).toFixed(3)}; ` +
      `run1 vs run2 corr ${corr(v1.fingerprint, v2.fingerprint).toFixed(3)} (4-12 s) / ${corr(v1.fingerprintLate, v2.fingerprintLate).toFixed(3)} (24-36 s)`,
  );
}

// Distinctness: correlation of fingerprints between every pair of trails.
let maxCorr = 0;
let pair = '';
const rides = results.filter((r) => r.windows && r.fingerprint && !String(r.zone).endsWith('-stall'));
for (let i = 0; i < rides.length; i++) {
  for (let j = i + 1; j < rides.length; j++) {
    const a = rides[i].fingerprint;
    const b = rides[j].fingerprint;
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let k = 0; k < Math.min(a.length, b.length); k++) {
      ab += a[k] * b[k];
      aa += a[k] * a[k];
      bb += b[k] * b[k];
    }
    const c = Math.abs(ab / Math.sqrt(aa * bb || 1));
    if (c > maxCorr) {
      maxCorr = c;
      pair = `${rides[i].zone}/${rides[j].zone}`;
    }
    if (JSON.stringify(rides[i].rmsPerSec) === JSON.stringify(rides[j].rmsPerSec)) console.log('IDENTICAL loudness curves', rides[i].zone, rides[j].zone);
  }
}
console.log(`max fingerprint correlation between trails: ${maxCorr.toFixed(3)} (${pair})`);
for (const r of results) {
  delete r.fingerprint;
  delete r.fingerprintLate;
}
writeFileSync(join(outDir, 'music-report.json'), JSON.stringify({ results, live, maxCorr, pair, errors }, null, 1));
console.log('errors:', errors.length ? errors : 'none');
await browser.close();

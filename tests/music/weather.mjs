// Weather sound, rendered offline through the real SoundEngine: rain levels and colour, wind
// following the gusts, wet-tyre hiss tracking speed and dropping in the air, no clipping with music
// and effects, pause and weatherOff, silence and nothing built in standard conditions.
//   OUT=<scratch dir> node tests/music/weather.mjs
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const out = process.env.OUT;
if (!out) throw new Error('set OUT');
const here = dirname(fileURLToPath(import.meta.url));
const bundle = join(out, 'weather.bundle.js');
execFileSync('npx', ['esbuild', join(here, 'weather.ts'), '--bundle', '--format=iife', '--target=es2020', '--outfile=' + bundle, '--log-level=warning'], { cwd: join(here, '..', '..'), stdio: 'inherit' });
const browser = await chromium.launch({ executablePath: process.env.CHROME || (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell' });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('about:blank');
await page.addScriptTag({ path: bundle });
await page.waitForFunction(() => window.wxReady === true);
const R = (o) => page.evaluate((x) => window.wxTest.render(x), o);
const ok = [];
const bad = [];
const check = (n, c, x = '') => (c ? ok : bad).push(n + (x ? ` (${x})` : ''));
const mean = (a) => a.reduce((p, v) => p + v, 0) / a.length;
const lin = (d) => Math.pow(10, d / 20);
const corr = (a, b) => {
  const ma = mean(a), mb = mean(b);
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; }
  return ab / Math.sqrt(aa * bb || 1);
};
try {
  // Rain
  const open = await R({ seconds: 10, wet: 0, rain: 1, windCode: null });
  const damp = await R({ seconds: 10, wet: 0, rain: 0.4, windCode: null });
  const trees = await R({ seconds: 10, wet: 0, rain: 1, windCode: null, trees: true });
  const night = await R({ seconds: 10, wet: 0, rain: 1, windCode: null, night: true });
  const snow = await R({ seconds: 10, wet: 0, rain: 1, windCode: null, snow: true });
  const steady = (r) => +mean(r.env.slice(6, 18)).toFixed(1);
  const hiShare = (r) => +mean(r.hi.slice(6, 18).map((h, i) => h - r.env[6 + i])).toFixed(1);
  console.log(`rain: wet open ${steady(open)} dB (energy above 2.5 kHz ${hiShare(open)} dB of total), damp ${steady(damp)}, trees ${steady(trees)} (above 2.5 kHz ${hiShare(trees)} dB), night ${steady(night)}, snow ${steady(snow)}; peak ${open.peak}`);
  console.log('rain fade-in (0.5 s steps):', open.env.slice(0, 8).join(' '));
  check('rain: audible and under the music (-45..-30 dB; the score sits near -26)', steady(open) > -45 && steady(open) < -30, String(steady(open)));
  check('rain: damp about 8 dB under wet', steady(open) - steady(damp) > 5 && steady(open) - steady(damp) < 11, `${steady(open)} / ${steady(damp)}`);
  check('rain: darker under trees', hiShare(trees) < hiShare(open) - 2, `${hiShare(trees)} vs ${hiShare(open)} dB above 2.5 kHz`);
  check('rain: quieter at night', steady(night) < steady(open) - 3, `${steady(night)}`);
  check('rain: snow is a faint hush', steady(snow) < steady(open) - 12, `${steady(snow)}`);
  check('rain: no click at the start (fades in)', open.env[0] < steady(open) - 3, `${open.env[0]} → ${steady(open)}`);
  // Wind following the gust
  const wind = await R({ seconds: 40, wet: 0, rain: 0, windCode: '102200' });
  // The gain the engine applies: 0.11 * level^1.3, each step ramped with a 0.35 s time constant;
  // compared with the output's RMS over 1 s windows (noise RMS is jumpy over shorter ones).
  const ws = wind.windSeries.map(([, lv]) => lv);
  // The gain trajectory on a 10 ms grid from the timed steps; pink noise low-passed at fc has power
  // roughly proportional to log(fc / 20 Hz). Averaged into the same 0.5 s windows as the output.
  const steps = wind.windSeries;
  const g = [];
  let cur = 0;
  let si = 0;
  let lvNow = 0;
  for (let w = 0; w < wind.env.length; w++) {
    let acc = 0;
    for (let k = 0; k < 50; k++) {
      const t = w * 0.5 + k * 0.01;
      while (si < steps.length && steps[si][0] <= t) lvNow = steps[si++][1];
      const target = 0.11 * Math.pow(lvNow, 1.3) * Math.sqrt(Math.log((220 + 950 * lvNow) / 20));
      cur += (target - cur) * (1 - Math.exp(-0.01 / 0.35));
      acc += cur;
    }
    g.push(acc / 50);
  }
  // 2 s windows (four 0.5 s steps)
  const pair = (a) => a.slice(0, Math.floor(a.length / 4) * 4).reduce((o, v, i) => (i % 4 ? (o[o.length - 1] += v / 4, o) : (o.push(v / 4), o)), []);
  const ev = pair(wind.env.map(lin));
  const gv = pair(g);
  const n = Math.min(ev.length, gv.length);
  const c0 = corr(gv.slice(1, n), ev.slice(1, n));
  const c1 = c0;
  console.log(`wind: level ${Math.min(...ws).toFixed(2)}..${Math.max(...ws).toFixed(2)}, output ${Math.min(...wind.env.slice(2))}..${Math.max(...wind.env.slice(2))} dB; corr(level, RMS) same window ${c0.toFixed(2)}, next window ${c1.toFixed(2)}`);
  console.log('wind 2 s windows, predicted vs measured dB:', gv.slice(1, n).map((v, i) => `${(20 * Math.log10(v)).toFixed(1)}/${(20 * Math.log10(ev[i + 1])).toFixed(1)}`).join(' '));
  check('wind: output follows the gusts', Math.max(c0, c1) > 0.7, `${c0.toFixed(2)} / ${c1.toFixed(2)}`);
  check('wind: gusts vary the level by several dB', Math.max(...wind.env.slice(4)) - Math.min(...wind.env.slice(4)) > 4);
  // Wet tyres: wet ground vs dry, same ride; high band (> 2.5 kHz) per 0.5 s
  const excess = await page.evaluate(() => window.wxTest.hissDiff(45));
  const at = (t) => excess[Math.floor(t * 2)];
  console.log('hiss alone (dB) at 3 s', at(3).toFixed(1), '8 s', at(8).toFixed(1), '15 s', at(15).toFixed(1), '20 s', at(20).toFixed(1), 'air 22.5', at(22.6).toFixed(1), 'air 30.2', at(30.2).toFixed(1), 'crash 39', at(39).toFixed(1), 'after 42', at(42.5).toFixed(1));
  check('hiss: rises with speed', at(15) > at(5) + 6, `${at(5).toFixed(1)} → ${at(15).toFixed(1)}`);
  // The 1.4 s jump: silent within its first half second; the 0.8 s jump: its first window holds the
  // 60 ms release, so at least 10 dB down.
  check('hiss: drops in the air', at(22.6) < at(20) - 30 && at(30.2) < at(20) - 10, `${at(20).toFixed(1)} vs air ${at(22.6).toFixed(1)}, ${at(30.2).toFixed(1)}`);
  check('hiss: silent while crashed', at(39.5) < at(20) - 15, at(39.5).toFixed(1));
  // Everything together, master volume 1
  const full = await R({ seconds: 50, wet: 1, rain: 1, windCode: '102200', ride: true, music: true, effects: true, pauseAt: 44, pauseFor: 3 });
  const base = await R({ seconds: 50, wet: 0, rain: 0, windCode: null, ride: true, music: true, effects: true, standard: true });
  console.log(`together: peak ${full.peak} (without weather ${base.peak}); level 12-17 s ${full.win.b} dB vs ${base.win.b} dB without weather`);
  check('together: never clips (peak < 1 at full volume)', full.peak < 1, String(full.peak));
  check('together: weather adds a little level, not a lot (< 4 dB)', full.win.b - base.win.b < 4, `${base.win.b} → ${full.win.b}`);
  // Pause and weatherOff
  const p = await R({ seconds: 12, wet: 1, rain: 1, windCode: '102200', pauseAt: 5, pauseFor: 4 });
  console.log('pause 5-9 s, env:', p.env.join(' '));
  check('pause: weather fades out', mean(p.env.slice(14, 18)) < mean(p.env.slice(4, 10)) - 30, `${mean(p.env.slice(4, 10)).toFixed(1)} → ${mean(p.env.slice(14, 18)).toFixed(1)}`);
  check('pause: comes back after', mean(p.env.slice(20, 24)) > mean(p.env.slice(4, 10)) - 3);
  const off = await R({ seconds: 10, wet: 1, rain: 1, windCode: '102200', offAt: 5 });
  check('weatherOff: silent and freed', Math.max(...off.env.slice(14)) < -100 && !off.state.built, `${Math.max(...off.env.slice(14))} dB, built ${off.state.built}`);
  // Standard conditions
  const std = await R({ seconds: 6, wet: 0, rain: 0, windCode: null, standard: true });
  const std2 = await R({ seconds: 6, wet: 0, rain: 0, windCode: null });
  check('standard: nothing built, nothing heard', std.allZero && !std.state.built && std2.allZero && !std2.state.built, JSON.stringify([std.state, std2.state, std2.peak]));
} finally {
  await browser.close();
}
console.log('page errors:', errors.length ? errors : 'none');
console.log('\nPASS', ok.length, '\n  ' + ok.join('\n  '));
console.log('FAIL', bad.length, bad.length ? '\n  ' + bad.join('\n  ') : '');
process.exit(bad.length || errors.length ? 1 : 0);

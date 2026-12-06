// The recorded sound bundles in headless Chrome: every bundle decodes (at 48 and 44.1 kHz), every
// loop wraps cleanly as the browser loops it, and the real SoundEngine renders a scripted ride
// offline with no errors, with the recordings and with the synthesized fallback (levels printed
// side by side; the recordings must stay in the same range as the synth the mix was built on).
//   node tests/audio/run.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loamline-audio-'));
const bundle = path.join(tmp, 'audio.js');
execFileSync('npx', ['esbuild', path.join(here, 'audio.ts'), '--bundle', '--format=iife', '--target=es2020', `--outfile=${bundle}`, '--log-level=warning'], { cwd: root, stdio: 'inherit' });

// Static server: the page and test bundle, and public/ (where sfx/ lives) at the root.
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<!doctype html><html><body><script src="/audio.js"></script></body></html>');
    return;
  }
  const file = url === '/audio.js' ? bundle : path.join(root, 'public', path.normalize(url).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(path.join(root, 'public')) && file !== bundle) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript' : file.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

let failed = 0;
let total = 0;
function check(name, ok, detail = '') {
  total++;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail !== '' ? `  (${detail})` : ''}`);
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(base);
  await page.waitForFunction(() => window.audioReady === true);

  // 1. Every bundle decodes, at both common context rates
  for (const rate of [48000, 44100]) {
    const dec = await page.evaluate((r) => window.audioTest.decodeAll(r), rate);
    for (const d of dec) {
      // Decoders may keep or drop the MP3 priming; the sprite ends in silence either way.
      check(`decode ${d.set} at ${rate / 1000} kHz`, d.ok && d.bad === 0 && d.secs >= d.expect && d.secs < d.expect + 0.3 && d.peak > 0.05 && d.peak < 1.2, d.ok ? `${d.secs} s for ${d.expect} s, ${d.ch} ch, peak ${d.peak}` : d.err);
    }
  }

  // 2. Loop seams as Chrome loops them
  for (const rate of [48000, 44100]) {
    const res = await page.evaluate((r) => window.audioTest.seams(r), rate);
    const bad = res.filter((s) => s.wrap > Math.max(s.p99, 2) || s.step > Math.max(s.stepP99, 3));
    for (const s of bad) console.log(`     ${s.set}/${s.name}: wrap jump ${s.wrap}x median (p99 ${s.p99}), level step ${s.step} dB (p99 ${s.stepP99})`);
    const worst = res.reduce((m, s) => (s.wrap / Math.max(s.p99, 2) > m.wrap / Math.max(m.p99, 2) ? s : m), res[0]);
    check(`loop seams at ${rate / 1000} kHz: ${res.length} loops wrap inside their own texture`, bad.length === 0, `worst ${worst.set}/${worst.name} ${worst.wrap}x (p99 ${worst.p99})`);
  }

  // 3. The engine, offline, with the recordings and with the synth
  const rec = await page.evaluate(() => window.audioTest.render({ recorded: true, theme: 'meadow' }));
  const syn = await page.evaluate(() => window.audioTest.render({ recorded: false, theme: 'meadow' }));
  check('engine render: recordings loaded (bike set and the meadow soundscape)', rec.recorded && rec.scape === 'meadow', `${rec.recorded} ${rec.scape}`);
  check('engine render: synth fallback when the files cannot load', !syn.recorded && syn.scape === null);
  check('engine render: no errors, finite output, under the limiter', rec.errors.length === 0 && syn.errors.length === 0 && rec.finite && syn.finite && rec.peak <= 0.86 && syn.peak <= 0.86, `peaks ${rec.peak} / ${syn.peak} ${rec.errors.concat(syn.errors).join('; ')}`);
  console.log('     phase            recorded rms/peak    synth rms/peak (dBFS)');
  for (const k of Object.keys(rec.phases)) {
    const a = rec.phases[k];
    const b = syn.phases[k];
    console.log(`     ${k.padEnd(16)} ${String(a.rms).padStart(6)} / ${String(a.peak).padStart(6)}     ${String(b.rms).padStart(6)} / ${String(b.peak).padStart(6)}`);
  }
  // The mix was balanced against the music with the synth: the recordings sit within a few dB of it.
  for (const k of ['ambience', 'pedal 6 m/s', 'coast 12 m/s', 'brake', 'skid', 'rock 9 m/s']) {
    const d = rec.phases[k].rms - syn.phases[k].rms;
    check(`level near the synth's: ${k}`, d > -8 && d < 8, `${d > 0 ? '+' : ''}${d.toFixed(1)} dB`);
  }
  for (const k of ['landing', 'crash']) {
    const d = rec.phases[k].peak - syn.phases[k].peak;
    check(`peak near the synth's: ${k}`, d > -8 && d < 6, `${d > 0 ? '+' : ''}${d.toFixed(1)} dB`);
  }
  // 4. Each theme's bed sits under the music (the score plays near -26 dBFS), near the synth bed it replaces
  const themes = ['meadow', 'alpine', 'forest', 'autumn', 'mesa', 'quarry', 'coast', 'night', 'winter'];
  const synthBed = await page.evaluate(() => window.audioTest.ambience('meadow', true));
  const beds = [];
  for (const t of themes) beds.push([t, await page.evaluate((x) => window.audioTest.ambience(x), t)]);
  console.log(`     beds (dBFS): ${beds.map(([t, r]) => `${t} ${r.rms}`).join(', ')}; synth meadow bed ${synthBed.rms}`);
  check('every theme soundscape loads and plays', beds.every(([, r]) => r.ready && r.errors.length === 0));
  // Each bed is measured over a whole loop, so where playback starts in it doesn't matter.
  check('beds under the music and above silence (-42..-26 dBFS)', beds.every(([, r]) => r.rms > -42 && r.rms < -26), beds.map(([t, r]) => `${t} ${r.rms}`).join(' '));
  check("beds near the synth bed's level", beds.every(([, r]) => Math.abs(r.rms - synthBed.rms) < 5), beds.map(([t, r]) => `${t} ${(r.rms - synthBed.rms).toFixed(1)}`).join(' '));

  // 5. Wet conditions: recorded rain and spray, at a level near the synth's
  const wet = await page.evaluate(() => window.audioTest.weather());
  const wetSyn = await page.evaluate(() => window.audioTest.weather(true));
  check('weather: recorded rain and spray load and render', wet.ready && wet.errors.length === 0 && wetSyn.errors.length === 0, `${wet.rms} dBFS vs synth ${wetSyn.rms}`);
  check("weather: level near the synth's", Math.abs(wet.rms - wetSyn.rms) < 6, `${(wet.rms - wetSyn.rms).toFixed(1)} dB`);

  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`\n${total - failed}/${total} checks passed`);
process.exit(failed ? 1 : 0);

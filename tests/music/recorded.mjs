// Recorded soundtrack player, tested offline in headless Chromium against prepared assets: every
// theme in the manifest loads with stems, loops cleanly through the player's own audio path, follows
// a scripted ride, sets the chime key from the manifest; the full-file path; fallbacks; the browser's
// MP3 decoder offset; optional listening renders.
//
//   MUSIC=public/music OUT=<scratch dir> [REF=<prepare --keep-wav output>] [WAVS=meadow,night]
//   [THEMES=a,b] PORT=5233 node tests/music/recorded.mjs
import { createRequire } from 'module';
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { execFileSync, spawn } from 'child_process';
import { fileURLToPath } from 'url';

const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const music = process.env.MUSIC;
const out = process.env.OUT;
const ref = process.env.REF;
const port = Number(process.env.PORT || 5233);
if (!music || !out) throw new Error('set MUSIC and OUT');
const manifest = JSON.parse(readFileSync(join(music, 'manifest.json'), 'utf8')).themes;
const themes = process.env.THEMES ? process.env.THEMES.split(',') : Object.keys(manifest);
const wavThemes = (process.env.WAVS ?? 'meadow,night').split(',').filter(Boolean);
const here = dirname(fileURLToPath(import.meta.url));
const www = join(out, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
cpSync(music, join(www, 'music'), { recursive: true });
cpSync(music, join(www, 'music-broken'), { recursive: true });
// broken copy: meadow loses its harmony stem (-> full mix); night loses its full file (-> stems on
// desktop, generated score on a low-memory device)
for (const f of ['meadow/harmony.mp3', 'night/full.mp3']) if (existsSync(join(www, 'music-broken', f))) rmSync(join(www, 'music-broken', f));
mkdirSync(join(www, 'music-none'), { recursive: true });
if (ref) cpSync(ref, join(www, 'ref'), { recursive: true, filter: (p) => !/\.mp3$/.test(p) });
writeFileSync(join(www, 'index.html'), '<!doctype html><meta charset="utf-8"><title>rec</title>');
execFileSync('npx', ['esbuild', join(here, 'recorded.ts'), '--bundle', '--format=iife', '--target=es2020', '--outfile=' + join(www, 'rec.bundle.js'), '--log-level=warning'], {
  cwd: join(here, '..', '..'),
  stdio: 'inherit',
});
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: www, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
});
const ok = [];
const bad = [];
const check = (n, c, x = '') => (c ? ok : bad).push(n + (x ? ` (${x})` : ''));
const table = [];
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await page.addScriptTag({ url: `http://127.0.0.1:${port}/rec.bundle.js` });
  await page.waitForFunction(() => window.recTestReady === true);
  const run = (o) => page.evaluate((x) => window.recTest.run(x), o);
  const base = `http://127.0.0.1:${port}/music/`;

  for (const theme of themes) {
    const e = manifest[theme];
    const loop = e.loop.seconds;
    // 1. Steady play over two seams (one for loops over 50 s), at the browser's usual 48 kHz.
    const seconds = Math.min(125, Math.ceil(loop * (loop > 50 ? 1 : 2) + 6));
    const s = await run({ base, theme, seconds, script: 'steady', sampleRate: 48000 });
    // 2. The scripted ride (60 s).
    const r = await run({ base, theme, seconds: 60, script: 'ride', wav: wavThemes.includes(theme) });
    if (r.wav) {
      const f = join(out, '..', 'music', `loamline-recorded-${theme}.wav`);
      writeFileSync(f, Buffer.from(r.wav, 'base64'));
      console.log('wrote', f);
    }
    const w = r.windows;
    const tl = r.timeline;
    const roles = Object.keys(e.files).filter((k) => k !== 'full');
    const order = ['bass', 'drums', 'lead'].filter((k) => roles.includes(k));
    const firsts = order.map((k) => tl.findIndex((x) => x.layers.split('+').includes(k)));
    table.push({
      theme,
      source: s.source,
      decodedMB: s.decodedMB,
      seams: s.seams.map((x) => `${x.clickRatio}x/${x.gapDb >= 0 ? '+' : ''}${x.gapDb}dB`).join(' '),
      ride: `intro ${w.intro} cruise ${w.cruise_18_21} | low ${w.low_pre}/${w.low_air}/${w.low_after} | crash ${w.pre_crash}/${w.crash}/${w.after_rewind} | pause ${w.paused}`,
      enter: order.map((k, i) => `${k}@${firsts[i]}s`).join(' '),
      key: r.key,
      peak: Math.max(s.peak, r.peak),
    });
    check(`${theme}: plays stems`, s.source === 'recorded-stems' && r.source === 'recorded-stems', `${s.source}`);
    check(`${theme}: seams clean (click ≤ 1.5× the music's 99.9th pct, level within 4 dB of other bar lines)`, s.seams.length >= 1 && s.seams.every((x) => x.clickRatio <= 1.5 && Math.abs(x.gapDb) <= 4), JSON.stringify(s.seams));
    check(`${theme}: intro is harmony only`, tl[1].layers === 'harmony', tl[1].layers);
    check(`${theme}: layers enter in order`, firsts.every((v) => v > 0) && firsts.every((v, i) => i === 0 || v >= firsts[i - 1]), order.map((k, i) => `${k}@${firsts[i]}`).join(' '));
    check(`${theme}: builds from the intro`, w.cruise_18_21 > w.intro + 2, `${w.intro} → ${w.cruise_18_21}`);
    check(`${theme}: low end drops in the air and returns`, w.low_air < w.low_pre - 3 && w.low_after > w.low_air + 3, `${w.low_pre}/${w.low_air}/${w.low_after}`);
    check(`${theme}: crash muffles, rewind recovers`, w.crash < w.pre_crash - 5 && w.after_rewind > w.crash + 3, `${w.pre_crash}/${w.crash}/${w.after_rewind}`);
    check(`${theme}: pause muffles`, w.paused < w.after_rewind - 4, `${w.paused}`);
    check(`${theme}: chime key and overlays from the manifest`, r.key && r.key[0] === e.key.root && r.key[1] === (e.key.mode === 'minor') && r.key[2] === e.key.overlays && r.overlayMode === e.key.overlays, JSON.stringify(r.key));
    check(`${theme}: peak below full scale`, Math.max(s.peak, r.peak) < 0.95, String(Math.max(s.peak, r.peak)));
    check(`${theme}: decoded stems within the budget`, s.decodedMB > 0 && s.decodedMB <= 96, `${s.decodedMB} MB`);
  }
  console.table(table.map((x) => ({ ...x, key: JSON.stringify(x.key) })));

  // 3. Full file only (a phone), for two themes, with the ride.
  for (const theme of ['meadow', 'night'].filter((t) => themes.includes(t))) {
    const lm = await run({ base, theme, seconds: 60, script: 'ride', lowMemory: true });
    console.log(`${theme} low-memory: ${lm.source}, decoded ${lm.decodedMB} MB, fetched ${JSON.stringify(lm.fetched)}`, JSON.stringify(lm.windows));
    check(`${theme} phone: full file only`, lm.source === 'recorded-full' && lm.fetched.filter((f) => /\.mp3/.test(f)).length === 1, JSON.stringify(lm.fetched));
    check(`${theme} phone: builds and drops in the air`, lm.windows.cruise_18_21 > lm.windows.intro + 2 && lm.windows.low_air < lm.windows.low_pre - 3, JSON.stringify(lm.windows));
  }

  // 4. Fallbacks.
  const fb = (b, t, low) => page.evaluate(([x, y]) => window.recTest.fallback(x, y), [b, t, low]);
  const f1 = await fb(`http://127.0.0.1:${port}/music-broken/`, 'meadow');
  const f3 = await fb(`http://127.0.0.1:${port}/music-none/`, 'meadow');
  for (const f of [f1, f3]) console.log('fallback', JSON.stringify(f));
  check('missing stem → full mix', f1.after === 'recorded-full', f1.after);
  check('no manifest → generated', f3.after === 'generated', `${f3.after} ${f3.why}`);
  const lmBroken = await run({ base: `http://127.0.0.1:${port}/music-broken/`, theme: 'night', seconds: 6, script: 'steady', lowMemory: true, noPreload: true });
  check('phone, full file missing → generated', lmBroken.source === 'generated', `${lmBroken.source} ${lmBroken.fallback}`);

  // 5. Chromium's MP3 decoder offset, against the WAVs the MP3s were made from.
  if (ref) {
    for (const theme of themes.slice(0, 4)) {
      const d = await page.evaluate(([a, b]) => window.recTest.decodeLag(a, b), [`http://127.0.0.1:${port}/music/${theme}/full.mp3`, `http://127.0.0.1:${port}/ref/${theme}/full.wav`]);
      console.log('decoder offset', JSON.stringify(d));
    }
  }
  console.log('page errors:', errors.length ? errors : 'none');
  if (errors.length) bad.push('page errors');
} finally {
  await browser.close();
  server.kill();
}
console.log('\nPASS', ok.length);
console.log('FAIL', bad.length, bad.length ? '\n  ' + bad.join('\n  ') : '');
process.exit(bad.length ? 1 : 0);

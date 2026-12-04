// Write placeholder Suno-style WAV folders for two themes:
//   <OUT>/meadow/  full mix + stems named like Suno's (Drums, Bass, Keys, Synth, Lead, FX = silent)
//   <OUT>/night/   full mix only
// at 93 and 97 bpm (nominal 90 and 100), 96 s each with an awkward intro and a cadence ending.
//   OUT=/some/dir node tests/music/placeholder.mjs
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const require = createRequire(process.env.PW_FROM || `${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const out = process.env.OUT;
if (!out) throw new Error('set OUT');
const here = dirname(fileURLToPath(import.meta.url));
const bundle = join(out, 'placeholder.bundle.js');
mkdirSync(out, { recursive: true });
execFileSync('npx', ['esbuild', join(here, 'placeholder.ts'), '--bundle', '--format=iife', '--target=es2020', '--outfile=' + bundle, '--log-level=warning'], {
  cwd: join(here, '..', '..'),
  stdio: 'inherit',
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (process.env.HOME || '') + '/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
});
const page = await browser.newPage();
await page.goto('about:blank');
await page.addScriptTag({ path: bundle });
await page.waitForFunction(() => window.placeholderReady === true);
const SECONDS = 96;
const jobs = [
  { theme: 'meadow', bpm: 93, files: [
    ['Honey Run Golden Hour.wav', null],
    ['Honey Run Golden Hour (Drums).wav', ['drums', 'orn']],
    ['Honey Run Golden Hour (Bass).wav', ['bass']],
    ['Honey Run Golden Hour (Keys).wav', ['pad']],
    ['Honey Run Golden Hour (Synth).wav', ['pulse']],
    ['Honey Run Golden Hour (Lead).wav', ['lead']],
    ['Honey Run Golden Hour (FX).wav', []],
  ] },
  { theme: 'night', bpm: 97, files: [['Night Shift Groove.wav', null]] },
];
for (const job of jobs) {
  const dir = join(out, job.theme);
  mkdirSync(dir, { recursive: true });
  for (const [name, solo] of job.files) {
    const t0 = Date.now();
    const b64 = await page.evaluate(([th, bpm, s, sec]) => window.placeholder.renderLayer(th, bpm, s, sec), [job.theme, job.bpm, solo, SECONDS]);
    writeFileSync(join(dir, name), Buffer.from(b64, 'base64'));
    console.log(`${job.theme}/${name}  ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}
await browser.close();

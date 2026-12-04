// Renders the app icons from tools/icons/loamline-icon.svg with the headless Chromium on this machine.
//   node tools/icons/render.mjs
// Writes public/icons/: icon.svg (favicon), icon-192/512.png (rounded, transparent corners),
// maskable-192/512.png (full bleed, artwork inside the 80 % safe circle), apple-touch-icon.png
// (180, full bleed: iOS rounds it) and favicon-32.png.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const HOME = process.env.HOME;
const require = createRequire(`${HOME}/.t3/projects/operating-system/node_modules/`);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = createRequire(path.join(root, 'node_modules/'))('playwright-core'));
}
const exe = process.env.CHROME || `${HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`;

const src = fs.readFileSync(path.join(here, 'loamline-icon.svg'), 'utf8');
const out = path.join(root, 'public/icons');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon.svg'), src);

// Full-bleed variant: square background, the rounded artwork's content scaled into the safe zone.
const inner = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const fullBleed = (scale) => {
  const off = (512 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="url(#ll-sky)"/>
  <rect y="${off + 418 * scale}" width="512" height="${512 - off - 418 * scale}" fill="#16181c"/>
  <g transform="translate(${off} ${off}) scale(${scale})">${inner.replace('rx="112"', 'rx="0"')}</g>
</svg>`;
};

const jobs = [
  ['icon-192.png', src, 192, true],
  ['icon-512.png', src, 512, true],
  ['maskable-192.png', fullBleed(0.8), 192, false],
  ['maskable-512.png', fullBleed(0.8), 512, false],
  ['apple-touch-icon.png', fullBleed(0.9), 180, false],
  ['favicon-32.png', src, 32, true],
];

const browser = await chromium.launch({ executablePath: exe });
try {
  for (const [name, svg, size, transparent] of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await page.screenshot({ path: path.join(out, name), omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
    console.log(`public/icons/${name} ${size}x${size}`);
  }
} finally {
  await browser.close();
}

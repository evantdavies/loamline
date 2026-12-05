// Contact sheets from a frame folder written by ride.mjs (timestamped JPEGs + log.json).
//   node sheets.mjs <frameDir> [overview|airs] [maxAirs]
// overview: 20 frames spread over the run, 4x5. airs: for each air longer than 0.45 s, 6 frames from
// just before take-off to just after landing, one row per air (up to maxAirs rows per sheet).
import fs from 'node:fs';
import path from 'node:path';
const [dir, mode = 'overview', maxArg = '5'] = process.argv.slice(2);
const frames = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).map((f) => ({ f, t: Number(f.slice(0, -4)) })).sort((a, b) => a.t - b.t);
const log = JSON.parse(fs.readFileSync(`${dir}/log.json`, 'utf8')); // [wall, s, grounded, speed, whip, crashed]
const nearest = (t) => { let lo = 0, hi = frames.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (frames[m].t < t) lo = m + 1; else hi = m; } return frames[Math.max(0, Math.min(frames.length - 1, lo))]; };
const stateAt = (t) => { let best = log[0]; for (const r of log) { if (r[0] > t) break; best = r; } return best; };
import { createRequire } from 'node:module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const jobs = [];
function tile(list, cols, rows, out, labels) { jobs.push({ list, cols, rows, out, labels }); }
async function renderAll() {
  const browser = await chromium.launch({ executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` });
  for (const { list, cols, rows, out, labels } of jobs) {
    const W = 426, H = 240;
    const cells = list.map((fr, i) => `<div class=c><img src="file://${path.resolve(dir, fr.f)}"><b>${(labels[i] || '').replace(/</g, '&lt;')}</b></div>`).join('');
    const html = `<html><body style="margin:0;background:#111"><style>.g{display:grid;grid-template-columns:repeat(${cols},${W}px);gap:2px}.c{position:relative;width:${W}px;height:${H}px}.c img{width:${W}px;height:${H}px;display:block}.c b{position:absolute;left:4px;top:4px;font:600 12px sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:2px 5px;border-radius:3px}</style><div class=g>${cells}</div></body></html>`;
    const page = await browser.newPage({ viewport: { width: cols * (W + 2), height: rows * (H + 2) } });
    const tmp = `${path.resolve(dir)}-sheet.html`;
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp);
    await page.waitForTimeout(300);
    await page.screenshot({ path: out });
    await page.close();
    fs.rmSync(tmp, { force: true });
    console.log('wrote', out);
  }
  await browser.close();
}
if (mode === 'overview') {
  const n = 20, list = [], labels = [];
  for (let i = 0; i < n; i++) { const fr = frames[Math.floor((i * (frames.length - 1)) / (n - 1))]; const st = stateAt(fr.t); list.push(fr); labels.push(`s ${st[1].toFixed(0)} m  ${(st[3] * 3.6).toFixed(0)} km/h`); }
  tile(list, 4, 5, `${dir}-overview.png`, labels);
} else {
  // Air spans from the log (ignore hops under 0.45 s).
  const airs = [];
  let start = null;
  for (const r of log) {
    if (!r[2] && start === null) start = r;
    if (r[2] && start !== null) { if (r[0] - start[0] > 450) airs.push([start, r]); start = null; }
  }
  const max = Number(maxArg);
  console.log('airs', airs.map(([a, b]) => `${a[1].toFixed(0)}m ${((b[0] - a[0]) / 1000).toFixed(2)}s`).join(', '));
  for (let k = 0; k < airs.length; k += max) {
    const rows = airs.slice(k, k + max);
    const list = [], labels = [];
    for (const [a, b] of rows) {
      const t0 = a[0] - 250, t1 = b[0] + 250;
      for (let i = 0; i < 6; i++) { const t = t0 + ((t1 - t0) * i) / 5; const fr = nearest(t); const st = stateAt(fr.t); list.push(fr); labels.push(`${a[1].toFixed(0)}m  t+${((fr.t - a[0]) / 1000).toFixed(2)}s  ${st[2] ? 'ground' : 'air'}  whip ${(st[4] * 57.3).toFixed(0)}`); }
    }
    tile(list, 6, rows.length, `${dir}-airs-${k / max + 1}.png`, labels);
  }
}
await renderAll();

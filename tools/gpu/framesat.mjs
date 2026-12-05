// Frames at given trail distances: node tools/gpu/framesat.mjs <frameDir> <out.png> s1 s2 ...
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(`${process.env.HOME}/.t3/projects/operating-system/node_modules/`);
const { chromium } = require('playwright-core');
const [dir, out, ...ss] = process.argv.slice(2);
const frames = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).map((f) => ({ f, t: Number(f.slice(0, -4)) })).sort((a, b) => a.t - b.t);
const log = JSON.parse(fs.readFileSync(`${dir}/log.json`, 'utf8'));
const pick = ss.map((sv) => { const s = Number(sv); const r = log.find((x) => x[1] >= s) || log[log.length - 1]; let best = frames[0]; for (const fr of frames) if (Math.abs(fr.t - r[0]) < Math.abs(best.t - r[0])) best = fr; return { fr: best, label: `${dir.split('/').pop().split('-')[0]} s ${s} m  ${(r[3] * 3.6).toFixed(0)} km/h` }; });
const W = 640, H = 360, cols = 3, rows = Math.ceil(pick.length / cols);
const cells = pick.map((p) => `<div class=c><img src="file://${path.resolve(dir, p.fr.f)}"><b>${p.label}</b></div>`).join('');
const html = `<html><body style="margin:0;background:#111"><style>.g{display:grid;grid-template-columns:repeat(${cols},${W}px);gap:2px}.c{position:relative;width:${W}px;height:${H}px}.c img{width:${W}px;height:${H}px}.c b{position:absolute;left:4px;top:4px;font:600 14px sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:2px 6px}</style><div class=g>${cells}</div></body></html>`;
const tmp = path.resolve(out + '.html'); fs.writeFileSync(tmp, html);
const b = await chromium.launch({ executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` });
const pg = await b.newPage({ viewport: { width: cols * (W + 2), height: rows * (H + 2) } });
await pg.goto('file://' + tmp); await pg.waitForTimeout(300); await pg.screenshot({ path: out }); await b.close(); fs.rmSync(tmp);
console.log('wrote', out);

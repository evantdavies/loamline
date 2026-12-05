// Cross-engine check without the renderer: the game's step path (tests/verify/browser-ride-entry.ts:
// world build, physics, the engine's run logic and recorder, the autopilot, deterministic Math) runs
// inside a real browser page, and each proof is verified in Node by the server bundle. For engines
// where the game cannot start headless (Firefox and WebKit need a GL driver for WebGL); with WebGL,
// tests/verify/e2e-browser.mjs rides the real game.
//
//   node tests/verify/cross-engine.mjs [--browser firefox|chromium|webkit] [--zones a,b] [--level easy]
// Env: PW_MODULES, CHROME, PW_LIBS as in e2e-browser.mjs.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildServerBundle } from '../../tools/verify/build-server-bundle.mjs';
import { rulesHash } from '../../tools/verify/rules-hash.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i < 0 ? def : args[i + 1];
};
const browserName = opt('--browser', 'firefox');
const zones = opt('--zones', 'honey_run,red_mesa,whiteout').split(',');
const level = opt('--level', 'easy');
const require = createRequire(path.join(process.env.PW_MODULES || path.resolve(import.meta.dirname, '../../..'), 'node_modules/'));
const pw = require('playwright-core');
const CHROME =
  process.env.CHROME ||
  path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');

const tmp = mkdtempSync(path.join(os.tmpdir(), 'loamline-cross-'));
let failures = 0;
const check = (name, ok, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' ' + JSON.stringify(detail) : ''));
  if (!ok) failures++;
};
try {
  const hash = await rulesHash();
  const { out } = await buildServerBundle(path.join(tmp, 'verifier.mjs'));
  const server = await import(out);
  const page = path.join(tmp, 'ride.js');
  await build({
    entryPoints: [path.join(import.meta.dirname, 'browser-ride-entry.ts')],
    bundle: true,
    format: 'iife',
    globalName: 'LoamlineRide',
    platform: 'browser',
    target: 'es2022',
    outfile: page,
    logLevel: 'warning',
    loader: { '.css': 'empty' },
    define: { __LOAMLINE_RULES__: JSON.stringify(hash) },
  });
  const env = { ...process.env };
  if (process.env.PW_LIBS) env.LD_LIBRARY_PATH = [process.env.PW_LIBS, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  const browser = browserName === 'chromium' ? await pw.chromium.launch({ executablePath: CHROME }) : await pw[browserName].launch({ headless: true, env });
  console.log(`${browserName} ${browser.version()}, rules ${hash}`);
  const p = await browser.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto('about:blank');
  await p.addScriptTag({ content: readFileSync(page, 'utf8') });
  const worlds = new server.WorldCache(2);
  for (const zone of zones) {
    const r = await p.evaluate(({ zone, level }) => globalThis.LoamlineRide.rideProof(zone, level), { zone, level });
    if (!r.bytes.length) {
      check(`${zone}: rode to the finish in ${browserName}`, false, r);
      continue;
    }
    const v = await server.verifyRun(new Uint8Array(r.bytes), { worldCache: worlds });
    check(`${zone}: ${browserName} proof verifies in Node`, v.ok, v.ok ? { timeCs: v.timeCs, maxDrift: v.maxDrift, bytes: r.bytes.length, rideMs: r.ms } : { code: v.code, reason: v.reason });
    if (v.ok) {
      check(`${zone}: same time`, v.timeCs === r.timeCs, { server: v.timeCs, browser: r.timeCs });
      check(`${zone}: drift 0`, v.maxDrift === 0, v.maxDrift);
    }
  }
  check('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(failures ? `${failures} FAILED` : 'ALL PASSED');
process.exit(failures ? 1 : 0);

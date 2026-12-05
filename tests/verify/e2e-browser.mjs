// World-board proofs from a real browser: ride built-in trails in a served production build (the
// engine's debugSim autopilot with `debugWorldPost = true`), take each run's proof with
// `engine.takeWorldRun()`, and verify it in Node with the server bundle built from the same sources
// (tools/verify/build-server-bundle.mjs). Reports the time, the proof size and the drift.
//
//   node tests/verify/e2e-browser.mjs <url> [--browser chromium|firefox|webkit] [--zones a,b] [--level easy] [--headful]
//
// Headless Firefox has no WebGL without a GL driver; under a virtual display it works:
//   xvfb-run -a node tests/verify/e2e-browser.mjs <url> --browser firefox --headful
//
// Chromium (V8) must verify exactly (drift 0). Firefox and WebKit show what other engines do.
// Env: PW_MODULES  directory whose node_modules holds playwright-core (default: the repo's parent)
//      CHROME      Chromium / headless-shell binary (default: Playwright's cache under ~/.cache)
//      PW_LIBS     extra library directory for the browser (LD_LIBRARY_PATH), for hosts missing GTK
// Exit code 0 only if every check passed (for Firefox / WebKit a drift failure is reported, and
// counted, but `--lenient` makes it a note).
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildServerBundle } from '../../tools/verify/build-server-bundle.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const browserName = opt('--browser', 'chromium');
const zones = opt('--zones', 'honey_run,red_mesa').split(',');
const level = opt('--level', 'easy');
const lenient = args.includes('--lenient');
const url = args.find((a) => !a.startsWith('--'));
if (!url) {
  console.error('usage: node tests/verify/e2e-browser.mjs <url> [--browser chromium|firefox|webkit] [--zones a,b] [--level easy]');
  process.exit(2);
}

const require = createRequire(path.join(process.env.PW_MODULES || path.resolve(import.meta.dirname, '../../..'), 'node_modules/'));
const pw = require('playwright-core');
const CHROME =
  process.env.CHROME ||
  path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

const T0 = Date.now();
const ts = () => ((Date.now() - T0) / 1000).toFixed(1).padStart(6);
const log = (...a) => console.log(ts(), ...a);
let failures = 0;
function check(name, ok, detail) {
  console.log(ts(), (ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' ' + JSON.stringify(detail).slice(0, 400) : ''));
  if (!ok) failures++;
  return !!ok;
}

const tmp = mkdtempSync(path.join(os.tmpdir(), 'loamline-verify-e2e-'));
const { out: bundlePath, hash } = await buildServerBundle(path.join(tmp, 'verifier.mjs'));
const server = await import(bundlePath);
const worlds = new server.WorldCache(2);

const env = { ...process.env };
if (process.env.PW_LIBS) env.LD_LIBRARY_PATH = [process.env.PW_LIBS, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
const browser =
  browserName === 'chromium'
    ? await pw.chromium.launch({ executablePath: CHROME, args: GL })
    : await pw[browserName].launch({ headless: !args.includes('--headful'), env, firefoxUserPrefs: browserName === 'firefox' ? { 'webgl.force-enabled': true } : undefined });
log(`${browserName} ${browser.version()}, rules ${hash}`);
const ctx = await browser.newContext();
await ctx.addInitScript(() => {
  try {
    if (!localStorage.getItem('loamline_profile_v3')) localStorage.setItem('loamline_profile_v3', JSON.stringify({ seenIntro: true, playerName: 'Tester' }));
  } catch {}
});
const page = await ctx.newPage();
await page.setViewportSize({ width: 640, height: 360 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForFunction(() => !!window.loamline, null, { timeout: 120000 });

const drifts = [];
for (const zone of zones) {
  log(`riding ${zone} (${level})`);
  const run = await page.evaluate(
    async ({ zone, level }) => {
      const e = window.loamline;
      e.debugWorldPost = true;
      e.profile.settings.difficulty = level; // the level picker's setting
      e.startZone(zone);
      const t0 = performance.now();
      while (!(e.mode === 'riding' && e.world && e.world.zoneId === zone && e.currentZoneId === zone)) {
        if (performance.now() - t0 > 60000) return { error: 'no start' };
        await new Promise((r) => setTimeout(r, 50));
      }
      for (let i = 0; i < 120 && !e.runStats.finished; i++) {
        e.debugSim(5, {}, 11);
        await new Promise((r) => setTimeout(r, 0));
      }
      // (The finish card may already have taken it: the test hook keeps a copy.)
      const w = e.takeWorldRun() ?? e.debugLastWorldRun;
      if (!w) return { error: 'no world run', finished: e.runStats.finished };
      return { ...w, bytes: Array.from(w.bytes), level: w.level, finishTime: e.runStats.finishTime, ua: navigator.userAgent };
    },
    { zone, level }
  );
  if (!check(`${zone}: finished with a proof`, run && !run.error && run.bytes.length > 0, run && run.error ? run : { eligible: run.eligible, reason: run.reason })) continue;
  check(`${zone}: eligible`, run.eligible === true, run.reason);
  check(`${zone}: finish card time is the proof's time`, Math.round(run.finishTime * 100) === run.timeCs, { finishTime: run.finishTime, timeCs: run.timeCs });
  const t0 = performance.now();
  const v = await server.verifyRun(new Uint8Array(run.bytes), { worldCache: worlds });
  const ms = performance.now() - t0;
  if (v.ok) {
    drifts.push(v.maxDrift);
    const exact = browserName === 'chromium' ? v.maxDrift === 0 : v.maxDrift <= server.DRIFT_TOLERANCE;
    check(`${zone}: verifies`, true, { timeCs: v.timeCs, maxDrift: v.maxDrift, bytes: run.bytes.length, verifyMs: Math.round(ms) });
    check(`${zone}: same time to the centisecond`, v.timeCs === run.timeCs, { server: v.timeCs, client: run.timeCs });
    check(`${zone}: drift ${browserName === 'chromium' ? 'is 0' : 'within tolerance'}`, exact, v.maxDrift);
  } else {
    const ok = check(`${zone}: verifies`, lenient && browserName !== 'chromium', { code: v.code, reason: v.reason, bytes: run.bytes.length });
    if (ok) log(`NOTE ${zone}: ${browserName} run rejected (${v.reason})`);
  }
}
check('no page errors', errors.length === 0, errors.slice(0, 5));
log(`max drift over ${drifts.length} runs: ${drifts.length ? Math.max(...drifts).toExponential(2) : '-'}`);
await browser.close();
rmSync(tmp, { recursive: true, force: true });
log(failures ? `${failures} FAILED` : 'ALL PASSED');
process.exit(failures ? 1 : 0);

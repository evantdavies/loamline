#!/usr/bin/env node
// Ride many trails with the autopilot in parallel worker processes and summarise.
// Usage: node tests/trailgen/ride-matrix.mjs [--jobs 8] [--caps 11,13] [--bike 0] [--lane safe|hard] [--out dir] [--json file] <ids... | builtin | gen:N>
//   builtin  = the nine built-in trails
//   gen:N    = N generated ids covering every length x difficulty x style (seeds from a fixed list)
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from './bundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const jobs = Number(opt('--jobs', 8));
const caps = opt('--caps', '11,13');
const bike = opt('--bike', '0');
const out = opt('--out', mkdtempSync(join(tmpdir(), 'loamline-trailgen-')));
const jsonOut = opt('--json', '');
const lane = opt('--lane', 'safe');
const simPath = await bundle(out);
const sim = await import(simPath);

const ids = [];
for (const a of args) {
  if (a === 'builtin') ids.push(...sim.ZONES.map((z) => z.id));
  else if (a.startsWith('gen:') && /^gen:\d+$/.test(a)) ids.push(...genMatrix(Number(a.slice(4))));
  else ids.push(a);
}

/** N seeded ids cycling through every option combination, with deterministic seeds. */
function genMatrix(n) {
  const out = [];
  const lens = ['s', 'm', 'l'];
  const styles = ['f', 'j', 't', 'x'];
  let x = 0x1234567;
  for (let i = 0; i < n; i++) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    const o = { length: lens[i % 3], difficulty: 1 + (Math.floor(i / 3) % 5), style: styles[Math.floor(i / 15) % 4], theme: i % 7 === 0 ? 1 + (i % 9) : 0 };
    out.push(sim.TrailGen.randomZoneId(() => (x >>> 2) / 2 ** 30, o));
  }
  return out;
}

const chunks = Array.from({ length: Math.min(jobs, ids.length) }, () => []);
ids.forEach((id, i) => chunks[i % chunks.length].push(id));
const results = [];
await Promise.all(chunks.map((chunk) => new Promise((resolve) => {
  const child = spawn(process.execPath, [join(here, 'ride-worker.mjs'), simPath, caps, bike, ...chunk], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, LANE: lane } });
  let buf = '';
  child.stdout.on('data', (d) => {
    buf += d;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
      try { const r = JSON.parse(line); results.push(r); if (process.env.VERBOSE) console.log(line); } catch { console.log(line); }
    }
  });
  child.on('close', resolve);
})));

// Pace model and medal times for each id, to compare with the rides.
for (const r of results) {
  if (r.error) continue;
  const meta = sim.getZoneMeta(r.id);
  r.medals = meta.medals;
  if (r.id.startsWith('gen:')) {
    const c = sim.TrailGen.compileGen(r.id);
    r.pace = +sim.Pace.paceRun(c.trail, c.finishS, r.cap).time.toFixed(2);
  } else {
    const t = sim.ZONE_DESIGNS[r.id].build();
    const fin = t.markers.find((m) => m.kind === 'finish');
    r.pace = +sim.Pace.paceRun(t, fin.s, r.cap).time.toFixed(2);
  }
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 1));

const errors = results.filter((r) => r.error);
const rides = results.filter((r) => !r.error);
const fin = rides.filter((r) => r.finished);
const crashed = rides.filter((r) => r.crashes.length > 0);
console.log(`trails ${ids.length}, rides ${rides.length}, build errors ${errors.length}`);
console.log(`finished ${fin.length}/${rides.length} (${((100 * fin.length) / Math.max(1, rides.length)).toFixed(1)}%), rides with a crash ${crashed.length} (${((100 * crashed.length) / Math.max(1, rides.length)).toFixed(1)}%)`);
for (const cap of caps.split(',').map(Number)) {
  const ts = fin.filter((r) => r.cap === cap).map((r) => r.time).sort((a, b) => a - b);
  if (!ts.length) continue;
  const q = (f) => ts[Math.min(ts.length - 1, Math.floor(f * ts.length))];
  const errs = fin.filter((r) => r.cap === cap).map((r) => (r.pace - r.time) / r.time);
  const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
  const mae = errs.reduce((a, b) => a + Math.abs(b), 0) / errs.length;
  const worst = errs.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  console.log(`cap ${cap}: time min ${q(0)} p10 ${q(0.1)} median ${q(0.5)} p90 ${q(0.9)} max ${ts[ts.length - 1]} s; pace model error mean ${(mean * 100).toFixed(1)}% abs ${(mae * 100).toFixed(1)}% worst ${(worst * 100).toFixed(1)}%`);
}
const withSplits = rides.filter((r) => r.laneShare !== null);
if (withSplits.length) {
  const shares = withSplits.map((r) => r.laneShare).sort((a, b) => a - b);
  console.log(`lane ${lane}: ${withSplits.length} rides through splits, splits ridden ${withSplits.reduce((a, r) => a + r.splits, 0)}, share of core frames in the ${lane} lane min ${shares[0]} median ${shares[shares.length >> 1]}`);
}
for (const r of errors) console.log('ERROR', r.id, r.error.split('\n')[0]);
for (const r of rides) if (!r.finished || r.crashes.length) console.log(`${r.finished ? 'CRASH' : 'DNF  '} ${r.id} cap ${r.cap} t=${r.time} cps=${r.cps}/${r.nCp} crashes=${JSON.stringify(r.crashes)}${r.stuck ? ' STUCK' : ''}`);
const medalCheck = fin.filter((r) => r.cap === 11 || r.cap === 13);
let tooHard = 0, tooEasy = 0;
for (const r of medalCheck) {
  const target = r.cap === 13 ? r.medals.gold : r.medals.silver;
  const ratio = r.time / target;
  if (ratio > 1.06) tooHard++;
  if (ratio < 0.9) tooEasy++;
}
console.log(`medal check (autopilot cap 13 vs gold, cap 11 vs silver): ${tooHard} rides >6% slower than the medal, ${tooEasy} rides >10% faster`);
console.log(`bundle: ${out}`);

#!/usr/bin/env node
// Completability sweep: ride every trail in every physics-distinct condition it can have, both lanes
// of every split, with the game's own autopilot (src/engine/Autopilot.ts: the clean line through rocks
// and roots, braking for corners, lips and technical pieces, pedalling up to each cap) and the engine's
// rewind and stuck rules (see ride-worker.mjs). Light and fog do not touch the physics, so the physics
// classes are wetness (dry, damp, wet) x wind (calm, or breezy / strong from each of eight
// directions): 50 non-standard classes. The caps come from Conditions.conditionLimits.
//
// A ride fails if it does not reach the finish, or only does because the stuck rule carried it past a
// spot it kept crashing or stalling at. Exits 1 if any ride fails.
//
// Usage: node tests/conditions/completable.mjs [--jobs 24] [--caps 11,13] [--lanes safe,hard] [--level easy]
//          [--gen 60] [--seed n] [--builtin] [--conds all|wet|wind|<code,code>] [--json out.json] [--sim bundle.mjs]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from './bundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const jobsN = Number(opt('--jobs', 24));
const caps = opt('--caps', '11,13').split(',').map(Number);
const lanes = opt('--lanes', 'safe,hard').split(',');
const genN = Number(opt('--gen', 0));
const genSeed = Number(opt('--seed', 0x1234567));
const builtin = flag('--builtin');
const condsArg = opt('--conds', 'all');
const level = opt('--level', 'easy'); // the game's default level
const jsonOut = opt('--json', '');
const simArg = opt('--sim', '');
const ignoreLimits = flag('--no-limits');
const out = mkdtempSync(join(tmpdir(), 'loamline-cond-'));
const simPath = simArg || (await bundle(out));
const sim = await import(simPath);
const Cond = sim.Cond;

const ids = [];
if (builtin) ids.push(...sim.ZONES.map((z) => z.id));
if (genN) {
  // Same seeded matrix as tests/trailgen/ride-matrix.mjs: every length x difficulty x style.
  const lens = ['s', 'm', 'l'];
  const styles = ['f', 'j', 't', 'x'];
  let x = genSeed;
  for (let i = 0; i < genN; i++) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    const o = { length: lens[i % 3], difficulty: 1 + (Math.floor(i / 3) % 5), style: styles[Math.floor(i / 15) % 4], theme: i % 7 === 0 ? 1 + (i % 9) : 0 };
    ids.push(sim.TrailGen.randomZoneId(() => (x >>> 2) / 2 ** 30, o));
  }
}
ids.push(...args.filter((a) => !a.startsWith('--')));

/** Physics-distinct condition codes (light and fog 0). */
function physicsClasses() {
  const out = [];
  for (let wet = 0; wet <= 2; wet++) {
    out.push(`1${wet}0000`);
    for (let wind = 1; wind <= 2; wind++) for (let dir = 0; dir < 8; dir++) out.push(`1${wet}${wind}${dir}00`);
  }
  return out.filter((c) => c !== '100000');
}
let condList;
if (!Cond) condList = [''];
else if (condsArg === 'all') condList = physicsClasses();
else if (condsArg === 'standard') condList = ['100000'];
else if (condsArg === 'wet') condList = ['110000', '120000'];
else if (condsArg === 'wind') condList = physicsClasses().filter((c) => c[2] !== '0' && c[1] === '2');
else condList = condsArg.split(',');

const jobs = [];
for (const id of ids) {
  const themeId = sim.getZoneDesign(id).theme;
  const lim = Cond ? Cond.conditionLimits(id, themeId) : null;
  for (const cond of condList) {
    let use = cond;
    if (lim && !ignoreLimits) {
      const limited = Cond.limitCondition(cond, lim);
      if (limited !== cond) continue; // not offered on this trail
      use = limited;
    }
    for (const lane of lanes) for (const cap of caps) jobs.push({ id, cond: use, lane, cap, level, theme: themeId });
  }
}
const jobsPath = join(out, 'jobs.json');
writeFileSync(jobsPath, JSON.stringify(jobs));
console.error(`${ids.length} trails, ${condList.length} conditions, ${jobs.length} rides on ${level}, ${jobsN} workers`);

const results = [];
const per = Math.ceil(jobs.length / jobsN);
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.ceil(jobs.length / per) }, (_, k) => new Promise((resolve) => {
  const child = spawn(process.execPath, [join(here, 'ride-worker.mjs'), simPath, jobsPath, String(k * per), String((k + 1) * per)], { stdio: ['ignore', 'pipe', 'inherit'] });
  let buf = '';
  child.stdout.on('data', (d) => {
    buf += d;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
      try { results.push(JSON.parse(line)); } catch { console.log(line); }
    }
  });
  child.on('close', resolve);
})));
console.error(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results));

const failed = (r) => !!r.error || !r.finished || (r.carried && r.carried.length > 0);
const bad = results.filter(failed);
const byCond = new Map();
for (const r of results) {
  const k = r.cond || '(none)';
  const e = byCond.get(k) ?? { n: 0, fin: 0, crash: 0, rewind: 0, tsum: 0 };
  e.n++; if (!failed(r)) { e.fin++; e.tsum += r.time; } if (r.crashes && r.crashes.length) e.crash++; if (r.rewinds && r.rewinds.length) e.rewind++;
  byCond.set(k, e);
}
console.log('condition  rides finished  with-crash  with-rewind  mean-time');
for (const [k, e] of [...byCond].sort()) console.log(`${k.padEnd(9)} ${String(e.n).padStart(6)} ${String(e.fin).padStart(8)} ${String(e.crash).padStart(10)} ${String(e.rewind).padStart(11)} ${(e.tsum / Math.max(1, e.fin)).toFixed(2).padStart(10)}`);
// Per trail: how many rides crashed at all, and where the crashes were (the spots worth a look).
const byId = new Map();
for (const r of results) {
  const e = byId.get(r.id) ?? { n: 0, bad: 0, crashRides: 0, at: new Map() };
  e.n++; if (failed(r)) e.bad++; if (r.crashes && r.crashes.length) e.crashRides++;
  for (const c of r.crashes ?? []) { const k = `${Math.round(c.s / 5) * 5} m ${c.reason}`; e.at.set(k, (e.at.get(k) ?? 0) + 1); }
  byId.set(r.id, e);
}
if (builtin || ids.length <= 12) {
  console.log('trail          rides  failed  with-crash  crash spots (rides)');
  for (const [id, e] of byId) {
    const spots = [...e.at].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} (${n})`).join('; ');
    console.log(`${id.slice(0, 14).padEnd(14)} ${String(e.n).padStart(5)} ${String(e.bad).padStart(7)} ${String(e.crashRides).padStart(11)}  ${spots}`);
  }
}
console.log(`TOTAL rides ${results.length}, finished ${results.length - bad.length}, failed ${bad.length}`);
for (const r of bad) {
  const why = r.error ? ` ERROR ${r.error.split('\n')[0]}` : !r.finished ? ' DNF' : ` CARRIED PAST ${JSON.stringify(r.carried)}`;
  console.log(`FAIL ${r.id} ${r.cond} lane=${r.lane} cap=${r.cap} t=${r.time} cps=${r.cps}/${r.nCp}${why} crashes=${JSON.stringify(r.crashes)} rewinds=${JSON.stringify(r.rewinds)}`);
}
if (results.length < jobs.length) console.log(`MISSING ${jobs.length - results.length} rides (a worker died)`);
process.exitCode = bad.length || results.length < jobs.length ? 1 : 0;

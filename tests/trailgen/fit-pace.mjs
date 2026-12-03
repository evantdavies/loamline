#!/usr/bin/env node
// Fit the pace model constants to autopilot ride times saved by ride-matrix.mjs --json.
// Usage: node tests/trailgen/fit-pace.mjs <sim.mjs> <results.json>...
const sim = await import(process.argv[2]);
const rides = [];
for (const f of process.argv.slice(3)) rides.push(...JSON.parse((await import('node:fs')).readFileSync(f, 'utf8')));
const data = [];
const trails = new Map();
for (const r of rides) {
  if (r.error || !r.finished || r.crashes.length) continue;
  let t = trails.get(r.id);
  if (!t) {
    if (r.id.startsWith('gen:')) { const c = sim.TrailGen.compileGen(r.id); t = { trail: c.trail, fin: c.finishS }; }
    else { const tr = sim.ZONE_DESIGNS[r.id].build(); t = { trail: tr, fin: tr.markers.find((m) => m.kind === 'finish').s }; }
    trails.set(r.id, t);
  }
  data.push({ ...t, cap: r.cap, time: r.time, builtin: !r.id.startsWith('gen:') });
}
const P = { ...sim.Pace.PACE };
const loss = (p) => {
  let e = 0;
  for (const d of data) { const m = sim.Pace.paceRun(d.trail, d.fin, d.cap, p).time; const x = Math.log(m / d.time); e += x * x * (d.builtin ? 5 : 1); }
  return e;
};
let best = loss(P);
const keys = ['pedal', 'drag', 'air', 'corner', 'bank', 'mud', 'rock', 'start'];
let step = 0.25;
for (let it = 0; it < 60; it++) {
  let improved = false;
  for (const k of keys) {
    for (const dir of [1 + step, 1 / (1 + step)]) {
      const q = { ...P, [k]: P[k] * dir };
      const l = loss(q);
      if (l < best) { best = l; Object.assign(P, q); improved = true; }
    }
  }
  if (!improved) { step /= 2; if (step < 0.005) break; }
}
const errs = data.map((d) => sim.Pace.paceRun(d.trail, d.fin, d.cap, P).time / d.time - 1);
const abs = errs.map(Math.abs).sort((a, b) => a - b);
console.log(JSON.stringify(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, +v.toFixed(4)]))));
console.log(`n=${data.length} rmse(log)=${Math.sqrt(best / data.length).toFixed(4)} median abs ${(abs[abs.length >> 1] * 100).toFixed(1)}% p95 ${(abs[Math.floor(abs.length * 0.95)] * 100).toFixed(1)}% max ${(abs[abs.length - 1] * 100).toFixed(1)}%`);
for (const d of data.filter((x) => x.builtin)) console.log('builtin cap', d.cap, d.time, sim.Pace.paceRun(d.trail, d.fin, d.cap, P).time.toFixed(1));

// trailcheck entry: see run.mjs for usage and lib.ts for what is measured.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { getZoneMeta } from '../../src/data/zones';
import { GRAVITY } from '../../src/physics/BikePhysics';
import { cleanDifficulty } from '../../src/physics/Difficulty';
import { TrailBuilder, type JumpPieceOpts, type TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import { rideTrail, type RideOptions, type RideResult, type SimWorld } from '../sim/rider';
import { simWorld } from '../sim/world';
import { TRAIL_FIT } from '../../src/world/trailFit';
import { airAt, classify, landingZone, lipSpeedOf, measureCorner, rollingOpts, roughReport, speedAt, speedStats, sweepJump, techLimits, trailProfile, triangleCount, type JumpReport } from './lib';

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const has = (name: string): boolean => argv.includes(`--${name}`);
const num = (name: string, d: number): number => (flag(name) !== undefined ? Number(flag(name)) : d);
const f1 = (x: number, d = 1): string => (Number.isFinite(x) ? x.toFixed(d) : '  -');
const pct = (g: number): string => `${(g * 100).toFixed(0)} %`;
const pad = (s: string, n: number): string => s.padEnd(Math.max(n, 9));
const lpad = (s: string, n: number): string => s.padStart(n);

const level = cleanDifficulty(flag('level') ?? 'expert');
const bike = BIKES[num('bike', 0)] ?? BIKES[0];
const spec = getEffectiveBikeSpec(bike, { fork: 1, shock: 1, tires: 1, brakes: 1 });

/**
 * The reference rides. `rolling` is the speed the trail is built for: jumps and berms are sized to it.
 * `careful` and `clean` are the bronze and gold riders; `flat out` never touches the brakes.
 */
function referenceRides(world: SimWorld): { name: string; what: string; opts: RideOptions }[] {
  return [
    { name: 'rolling', what: 'no pedalling after the gate, brakes only for corners and technical pieces', opts: rollingOpts(world) },
    { name: 'careful', what: 'brakes early for every lip, corner and technical piece (bronze)', opts: withTech(world, { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 }, 0.85) },
    { name: 'clean', what: 'pedals where it can, judges every lip and corner, pumps (gold)', opts: withTech(world, { policy: 'judged', cornerG: 0.56, pump: true }, 1) },
    { name: 'flat out', what: 'throttle held, never brakes', opts: { policy: 'pedal' } },
  ];
}

/** Add braking for technical pieces (chutes, slabs, rock gardens, off-camber) to a `judged` ride. */
function withTech(world: SimWorld, opts: RideOptions, scale: number): RideOptions {
  const trail = world.trail;
  const limit = techLimits(world, 9); // corners are the judged policy's own job: side grip set out of the way
  return {
    ...opts,
    tweak: (inp, ctx) => {
      const i0 = Math.max(0, Math.floor(ctx.s / trail.ds));
      const i1 = Math.min(limit.length - 1, i0 + 70);
      let target = Infinity;
      for (let i = i0; i <= i1; i++) {
        if (limit[i] === Infinity) continue;
        const v = limit[i] * scale;
        target = Math.min(target, Math.sqrt(v * v + 2 * (opts.brakePlan ?? 4) * Math.max(0, i * trail.ds - ctx.s - 2)));
      }
      const over = ctx.state.speed - target;
      if (over > 0.15 && ctx.state.grounded) {
        inp.brake = Math.max(inp.brake, Math.min(1, 0.25 + over * 0.35));
        inp.throttle = 0;
      } else if (target < Infinity && ctx.state.speed > target - 0.6) inp.throttle = 0;
    },
  };
}

/** A rough piece's clean line, every half metre. */
function sampleLine(rp: { len: number; clean: (d: number) => number }): number[] {
  const out: number[] = [];
  for (let d = 0; d <= rp.len; d += 0.5) out.push(rp.clean(d));
  return out;
}

function describe(f: TrailFeature): string {
  const lane = f.lane === undefined ? '' : f.lane < 0 ? ' (left lane)' : ' (right lane)';
  return `${f.style ?? f.kind}${lane}`;
}

function jumpLine(j: JumpReport, rides: { name: string; r: RideResult }[]): string[] {
  const f = j.feature;
  const z = j.zone;
  const out: string[] = [];
  const g = f.geom;
  const design = f.designSpeed !== undefined && f.speedWindow ? `built for ${f1(f.designSpeed)} m/s [${f1(f.speedWindow[0])}-${f1(f.speedWindow[1])}]` : 'no design speed (older piece)';
  const shape = g
    ? `lip ${f1(g.faceH)} m at ${f1(g.lipDeg, 0)}°, ${g.shape === 'table' ? 'deck' : g.shape === 'gap' ? 'gap' : 'face'} ${f1(g.shape === 'drop' ? -g.knuckleY : g.gap)} m, landing ${f1(g.landLen)} m at ${f1(g.landDeg, 0)}°`
    : `lip to knuckle ${f1(z.knuckleS - z.lipS)} m, landing ${f1(z.landEndS - z.knuckleS)} m${z.designed ? '' : ' (read off the shape)'}`;
  out.push(`  #${j.index + 1} @${f1(z.lipS, 0)} m  ${describe(f)} · ${shape} · ${design}`);
  const win = j.window ? `${f1(j.window[0])}-${f1(j.window[1])} m/s (${f1(j.window[1] - j.window[0])} wide)` : 'NONE: no entry speed lands on the landing';
  out.push(`       measured sweet spot at the lip: ${win}${j.flies !== null ? `, leaves the ground from ${f1(j.flies)} m/s` : ''}`);
  for (const { name, r } of rides) {
    if (r.s < z.lipS) {
      out.push(`       ${pad(name, 8)} did not get here`);
      continue;
    }
    const air = airAt(r, z);
    const v = classify(z, air);
    if (!air) {
      out.push(`       ${pad(name, 8)} lip ${f1(lipSpeedOf(r, z.lipS))} m/s  rolled it`);
      continue;
    }
    const where = v === 'short' ? `${f1(-(air.landS - z.knuckleS))} m SHORT of the knuckle` : v === 'long' ? `${f1(air.landS - z.landEndS)} m PAST the end of the landing` : `${f1(air.landS - z.knuckleS)} m past the knuckle, ${f1(z.landEndS - air.landS)} m of landing left`;
    out.push(
      `       ${pad(name, 8)} lip ${f1(lipSpeedOf(r, z.lipS))} m/s  flew ${f1(air.distance)} m in ${f1(air.airTime, 2)} s  ${where}  → ${v === 'crash' ? `CRASH "${air.crash}"` : `${v}, ${air.quality}${air.heavy > 0 ? ' (heavy)' : ''}`}`
    );
  }
  return out;
}

function report(name: string, world: SimWorld, extra: { buildMs?: number; tris?: ReturnType<typeof triangleCount> }): Record<string, unknown> {
  const trail = world.trail;
  const cps = world.checkpoints ?? [];
  const finishS = cps.length ? cps[cps.length - 1].s : trail.length - 6;
  const startS = 11;
  const prof = trailProfile(world, finishS);
  console.log(`\n=== ${name} · ${bike.name} · ${level} · gravity ${GRAVITY} ===`);
  console.log(`length ${f1(finishS, 0)} m to the finish, drop ${f1(prof.drop)} m, mean grade ${pct(prof.meanGrade)}, steepest 5 m ${pct(prof.steepest5)}, steepest 20 m ${pct(prof.steepest20)}`);
  console.log('grade bands (share of length): ' + prof.bands.map((b) => `${b.label} ${(b.share * 100).toFixed(0)} %`).join(' · '));
  if (extra.buildMs !== undefined && extra.tris) {
    const t = extra.tris;
    console.log(`build ${f1(extra.buildMs, 0)} ms · triangles: terrain ${t.terrain}, trail ribbon ${t.ribbon}, far terrain ${t.far}, rocks and roots ${t.detail}, scenery ${t.scenery}, total ${t.total}`);
  }
  if (trail.detail) console.log(`on the tread: ${trail.detail.rocks.length} rocks, ${new Set(trail.detail.roots.map((e) => e.root)).size} roots in ${trail.roughs.length} rough pieces`);

  // ---- reference rides ----
  const rides = referenceRides(world).map((d) => ({ name: d.name, what: d.what, r: rideTrail(world, spec, level, { ...d.opts, sampleEvery: 1 }) }));
  console.log('\nRIDES');
  for (const { name: n, what, r } of rides) {
    const st = speedStats(r, startS + 25, finishS - 5);
    console.log(
      `  ${pad(n, 8)} ${r.finished ? `finished in ${f1(r.time)} s` : `DID NOT FINISH (reached ${f1(r.s, 0)} m in ${f1(r.time)} s)`} · speed min ${f1(st.min)} mean ${f1(st.mean)} max ${f1(st.max)} m/s (${f1(st.max * 3.6, 0)} km/h) · crashes ${r.crashes.length}, heavy landings ${r.heavyLandings.length} · ${what}`
    );
    for (const c of r.crashes) console.log(`           crash @${f1(c.s, 0)} m "${c.reason}" at ${f1(c.speed)} m/s${c.airborne ? ' (landing)' : ''}`);
  }
  console.log('\nPROFILE by 50 m: distance · surface grade · speed ' + rides.map((x) => x.name).join(' / ') + ' (m/s)');
  const sp = rides.map((x) => speedStats(x.r, startS, finishS).byDistance);
  for (const b of prof.byDistance) {
    const speeds = sp.map((rows) => f1(rows.find((q) => q.s === b.s)?.speed ?? NaN)).join(' / ');
    console.log(`  ${lpad(String(b.s), 5)} m  ${lpad(pct(b.grade), 6)}   ${speeds}`);
  }

  // ---- jumps ----
  const jumps = trail.feats.filter((f) => f.lipAt !== undefined);
  const jr: JumpReport[] = [];
  console.log(`\nJUMPS (${jumps.length})`);
  jumps.forEach((f, i) => {
    const j = has('no-sweep') ? { index: i, feature: f, zone: landingZone(world, f), sweep: [], window: null, flies: null } : sweepJump(world, spec, level, f, i);
    jr.push(j);
    // A lane jump is only reached by a ride in that lane: the reference rides take the safe lane.
    for (const line of jumpLine(j, f.lane === undefined || trail.splits[f.split ?? 0]?.hard !== (f.lane < 0 ? 'left' : 'right') ? rides : [])) console.log(line);
    if (has('sweep')) for (const p of j.sweep) console.log(`         start ${f1(p.startSpeed)} → lip ${f1(p.lipSpeed)} m/s: ${p.verdict}${p.verdict === 'rolled' ? '' : `, ${f1(p.pastKnuckle)} m past knuckle, ${f1(p.flight)} m, into ${f1(p.into)}, ${p.quality}`}`);
  });

  // ---- corners ----
  console.log(`\nCORNERS (${trail.corners.length})`);
  const cr = trail.corners.map((c, i) => {
    const m = has('no-corners') ? { index: i, corner: c, holds: NaN, open: false } : measureCorner(world, spec, level, c, i);
    const entries = rides.map(({ name: n, r }) => `${n} ${f1(speedAt(r, c.s0))}`).join(', ');
    const flat = speedAt(rides[3].r, c.s0);
    const roll = speedAt(rides[0].r, c.s0);
    const verdict = !Number.isFinite(m.holds)
      ? ''
      : m.open
        ? 'not a limit'
        : `${roll > m.holds + 0.3 ? `ROLLING RIDER TOO FAST by ${f1(roll - m.holds)} m/s` : `${f1(m.holds - roll)} m/s in hand at rolling speed`}${Number.isFinite(flat) && flat > m.holds + 0.3 ? `, flat out is ${f1(flat - m.holds)} m/s too fast: brake first` : ''}`;
    console.log(
      `  #${i + 1} @${f1(c.s0, 0)}-${f1(c.s1, 0)} m  ${c.kind} ${f1(Math.abs(c.turn), 0)}° ${c.turn > 0 ? 'left' : 'right'}, radius ${f1(c.radius)} m, banked ${f1(c.bank, 0)}°${c.designSpeed ? `, built for ${f1(c.designSpeed)} m/s` : ''} · holds ${m.open ? `> ${f1(m.holds, 0)}` : f1(m.holds)} m/s · entry: ${entries} · ${verdict}`
    );
    return m;
  });

  // ---- technical pieces: entry speed against what they were built for ----
  const tech = trail.feats.filter((f) => f.lipAt === undefined && f.designSpeed !== undefined);
  if (tech.length) {
    console.log(`\nTECHNICAL PIECES (${tech.length})`);
    for (const f of tech) {
      const entries = rides.map(({ name: n, r }) => `${n} ${f1(speedAt(r, f.s0))}→${f1(speedAt(r, f.s0 + f.len))}`).join(', ');
      console.log(`  @${f1(f.s0, 0)}-${f1(f.s0 + f.len, 0)} m  ${describe(f)} · built for ${f1(f.designSpeed ?? NaN)} m/s [${f1(f.speedWindow?.[0] ?? NaN)}-${f1(f.speedWindow?.[1] ?? NaN)}] · in→out: ${entries}`);
      const rp = f.rough !== undefined ? trail.roughs[f.rough] : null;
      if (rp) {
        // Rough pieces: what each ride hit, and which line it took.
        const rocks = trail.detail?.rocks.filter((k) => k.s >= rp.s0 && k.s <= rp.s0 + rp.len) ?? [];
        const big = rocks.filter((k) => k.h >= 0.15).length;
        console.log(`       ${rp.kind === 'rocks' ? `${rocks.length} rocks (${big} of 15 cm or more)` : `${new Set(trail.detail?.roots.filter((e) => { const m = trail.locate(e.cx, e.cz, 4); return m && m.s >= rp.s0 - 2 && m.s <= rp.s0 + rp.len + 2; }).map((e) => e.root)).size} roots`}; clean line ${rp.lane === undefined ? '' : `in the ${rp.lane < 0 ? 'left' : 'right'} lane, `}${f1(Math.min(...sampleLine(rp)), 2)} to ${f1(Math.max(...sampleLine(rp)), 2)} m across`);
        for (const { name: n, r } of rides) {
          if (r.s < rp.s0) continue;
          const q = roughReport(world, r, rp);
          const line = q.onClean >= 0.7 ? 'clean line' : q.onStraight >= 0.6 ? 'straight line' : `mixed (${f1(q.onClean * 100, 0)} % clean)`;
          console.log(`       ${pad(n, 8)} ${f1(q.vin)}→${f1(q.vout)} m/s · ${line} · ${q.hits} hits${q.hits ? `, tallest ${f1(q.tallest * 100, 0)} cm, cost ${f1(q.lost)} m/s` : ''}${q.crash ? ` · CRASH "${q.crash}"` : ''}`);
        }
      }
    }
  }

  return {
    name,
    bike: bike.name,
    level,
    gravity: GRAVITY,
    profile: prof,
    rides: rides.map(({ name: n, r }) => ({ name: n, finished: r.finished, time: r.time, crashes: r.crashes, heavy: r.heavyLandings.length, maxSpeed: r.maxSpeed, speed: speedStats(r, startS + 25, finishS - 5) })),
    jumps: jr.map((j) => ({ s: j.zone.lipS, kind: j.feature.kind, style: j.feature.style, designSpeed: j.feature.designSpeed, speedWindow: j.feature.speedWindow, measuredWindow: j.window, flies: j.flies, rollingLip: lipSpeedOf(rides[0].r, j.zone.lipS) })),
    corners: cr.map((c) => ({ ...c.corner, holds: c.holds, open: c.open, rollingEntry: speedAt(rides[0].r, c.corner.s0) })),
    ...extra,
  };
}

// ---- one piece on a straight run-in: for sizing a piece before it goes into a trail ----------------
function pieceWorld(kind: string): SimWorld {
  const grade = num('grade', -0.1);
  const o: JumpPieceOpts = { v: num('v', 9), window: flag('window') ? num('window', 3.5) : undefined, lip: flag('lip') ? num('lip', 24) : undefined, h: flag('h') ? num('h', 1.5) : undefined, land: flag('land') ? num('land', 25) : undefined };
  const t = new TrailBuilder({ y: 80, width: 4.6 });
  t.seg(70, { grade });
  if (kind === 'tabletop') t.tabletop(o);
  else if (kind === 'gap') t.gap(o);
  else if (kind === 'stepDown') t.stepDown({ ...o, step: num('step', 1.2), open: has('open') });
  else if (kind === 'stepUp') t.stepUp({ ...o, step: num('step', 0.6) });
  else if (kind === 'hip') t.hip({ ...o, turn: num('turn', 30), width: 6 });
  else if (kind === 'drop') t.drop({ ...o, h: num('h', 1.4) });
  else if (kind === 'rhythm') t.rhythm(num('count', 3), { ...o, spacing: num('spacing', 2) });
  else if (kind === 'chute') t.chute(num('drop', 6), { face: num('face', -0.5), v: o.v });
  else if (kind === 'slab') t.slab(num('drop', 5), { face: num('face', -0.62), v: o.v });
  else if (kind === 'techRocks') {
    const w = num('width', 2);
    t.seg(10, { width: w });
    t.techRocks(num('len', 24), { v: o.v, width: w, size: [num('hmin', 0.16), num('hmax', 0.28)], density: num('density', 1), clean: (flag('clean') as 'left' | 'right' | 'weave' | undefined) ?? 'weave' });
  } else if (kind === 'techRoots') {
    const w = num('width', 1.8);
    t.seg(10, { width: w });
    t.techRoots(num('len', 20), { v: o.v, width: w, from: (flag('from') as 'left' | 'right' | undefined) ?? 'left', thick: [num('tmin', 0.07), num('tmax', 0.11)] });
  } else throw new Error(`unknown piece "${kind}"`);
  t.seg(60, { grade });
  return simWorld(t.build());
}

// ---- fit: measure the rolling speed at every named piece, rebuild, repeat, write trailFit.ts ---------
function fitTrail(id: string): void {
  fittedIds.add(id);
  const table: Record<string, number> = { ...(TRAIL_FIT[id] ?? {}) };
  TRAIL_FIT[id] = table;
  for (let pass = 1; pass <= 10; pass++) {
    // The whole world (hillside, logs to hop, structures), rebuilt each pass: the trail script reads
    // the table being fitted.
    const world: SimWorld = buildWorld(id as never);
    const trail = world.trail;
    const safe = rideTrail(world, spec, level, { ...rollingOpts(world), sampleEvery: 1 });
    const hard = trail.splits.length ? rideTrail(world, spec, level, { ...rollingOpts(world, { lane: 'hard' }), sampleEvery: 1 }) : safe;
    let moved = 0;
    const missed: string[] = [];
    // Several pieces may share a name (a rhythm section is sized once for all its jumps): collect
    // every reading of a name this pass, then size the name for their mean.
    const seen = new Map<string, number[]>();
    const set = (key: string, v: number, s: number, r: RideResult): void => {
      if (!(v > 0) || r.s < s) {
        missed.push(key);
        return;
      }
      seen.set(key, [...(seen.get(key) ?? []), v]);
    };
    for (const f of trail.feats) {
      if (!f.fitKey) continue;
      const r = f.lane !== undefined && trail.splits[f.split ?? 0]?.hard === (f.lane < 0 ? 'left' : 'right') ? hard : safe;
      if (f.lipAt !== undefined) set(f.fitKey, lipSpeedOf(r, f.s0 + f.lipAt), f.s0 + f.lipAt, r);
      else set(f.fitKey, speedAt(r, f.s0), f.s0, r);
    }
    for (const c of trail.corners) if (c.fitKey) set(c.fitKey, speedAt(safe, c.s0), c.s0, safe);
    for (const [key, vs] of seen) {
      const v = vs.reduce((a, b) => a + b, 0) / vs.length;
      const old = table[key];
      // Part-steps after the first pass: a piece's size feeds back into the speed after it.
      const next = Math.round((old === undefined ? v : old + (v - old) * 0.75) * 10) / 10;
      moved = Math.max(moved, Math.abs(next - (old ?? 0)));
      table[key] = next;
    }
    console.log(`fit ${id} pass ${pass}: rolling ride ${safe.finished ? `finished in ${f1(safe.time)} s` : `stopped at ${f1(safe.s, 0)} m`}, crashes ${safe.crashes.length}, largest change ${f1(moved, 2)} m/s${missed.length ? `, not reached: ${missed.join(', ')}` : ''}`);
    for (const c of safe.crashes) console.log(`    crash @${f1(c.s, 0)} m "${c.reason}" at ${f1(c.speed)} m/s`);
    if (moved < 0.15) break;
  }
  console.log(`${id}: ` + Object.entries(table).map(([k, v]) => `${k} ${v}`).join(', '));
}

/** Trails fitted in this run: only these are replaced in the file; every other trail is kept as it is on disk. */
const fittedIds = new Set<string>();

/**
 * The table as it is on disk right now (not as it was when this tool was bundled): several people may
 * be fitting different trails at the same time, and each must keep the others' numbers.
 */
function fitOnDisk(file: string): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s+("[^"]+"|[a-z_][a-z0-9_]*):\s*\{(.*)\},?\s*$/.exec(line);
    if (!m) continue;
    const id = m[1].startsWith('"') ? (JSON.parse(m[1]) as string) : m[1];
    const t: Record<string, number> = {};
    for (const kv of m[2].split(',')) {
      const p = /^\s*("[^"]+"|[A-Za-z_][A-Za-z0-9_]*):\s*(-?[0-9.]+)\s*$/.exec(kv);
      if (p) t[p[1].startsWith('"') ? (JSON.parse(p[1]) as string) : p[1]] = Number(p[2]);
    }
    out[id] = t;
  }
  return out;
}

function writeFit(): void {
  const file = flag('fit-file') ?? 'src/world/trailFit.ts';
  const merged = fitOnDisk(file);
  for (const id of fittedIds) merged[id] = TRAIL_FIT[id];
  const head = [
    '/**',
    ' * Rolling speeds measured on the built trails, in m/s, by `node tools/trailcheck/run.mjs --fit <trail>`.',
    ' *',
    " * A piece laid with `fit: 'name'` (a jump, a berm, a set of pump rollers) is sized for the speed",
    ' * listed here under that name instead of the `v` written in the trail script, so nothing in a trail',
    ' * script has to guess a speed. The tool rides the trail with the rolling reference rider (off the',
    ' * brakes except where a corner or a technical piece needs them, no pedalling after the gate),',
    ' * reads the speed at each named piece, rebuilds, and repeats until the numbers stop moving.',
    ' *',
    ' * GENERATED: do not edit by hand. Re-run the fit whenever the physics or a trail script changes.',
    ` * Last fit: ${bike.name}, ${level}, gravity ${GRAVITY}.`,
    ' */',
    'export const TRAIL_FIT: Record<string, Record<string, number>> = {',
  ];
  const body = Object.entries(merged).map(([id, t]) => `  ${/^[a-z_]+$/.test(id) ? id : JSON.stringify(id)}: { ${Object.entries(t).map(([k, v]) => `${/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : JSON.stringify(k)}: ${v}`).join(', ')} },`);
  writeFileSync(file, [...head, ...body, '};', ''].join('\n'));
  console.log(`wrote ${file}`);
}

const out: Record<string, unknown>[] = [];
const piece = flag('piece');
if (has('fit')) {
  const ids = argv.filter((a) => !a.startsWith('--') && /^[a-z_]+$/.test(a));
  for (const id of ids) fitTrail(id);
  writeFit();
} else if (piece) {
  out.push(report(`piece: ${piece}`, pieceWorld(piece), {}));
} else {
  const zones = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !['--sweep', '--no-sweep', '--no-corners', '--open', '--fit'].includes(argv[i - 1])));
  if (!zones.length) {
    console.error('usage: node tools/trailcheck/run.mjs <trail id>... [--bike n] [--level easy|normal|expert] [--sweep] [--no-sweep] [--no-corners] [--json file]\n       node tools/trailcheck/run.mjs --piece tabletop|gap|stepDown|stepUp|hip|drop|rhythm|chute|slab|techRocks|techRoots --v 9 [--grade -0.1] [--lip 24] [--window 3.5] [--step 1.2] [--h 1.4] [--width 2 --len 24]');
    process.exit(2);
  }
  for (const id of zones) {
    const t0 = performance.now();
    const world = buildWorld(id as never);
    const buildMs = performance.now() - t0;
    out.push(report(`${getZoneMeta(id as never).name} (${id})`, world, { buildMs, tris: triangleCount(world) }));
  }
}
const json = flag('json');
if (json) writeFileSync(json, JSON.stringify(out, (_k, v) => (typeof v === 'function' ? undefined : v), 1));

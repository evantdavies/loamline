/**
 * Ride generated `gen:2` trails with the reference riders (tools/sim/rider.ts, the trailcheck riders)
 * and report what the trail kit's tool would: does the rolling rider (no pedals, brakes only for
 * corners and technical pieces) finish with no crash, does every jump land sweet, and how far was
 * the compiler's speed estimate from the measured lip speed.
 *
 *   node tools/sim/run.mjs tests/trailgen/gen2-ride.ts --seeds 6            # 6 seeds x 4 styles x 5 levels
 *   node tools/sim/run.mjs tests/trailgen/gen2-ride.ts gen:2.sK7MQXP.m3x0   # one trail, detail
 *   options: --bike n (0-4), --level easy|normal|expert, --json out.json, --riders rolling,clean,careful
 */
import { writeFileSync } from 'node:fs';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { cleanDifficulty } from '../../src/physics/Difficulty';
import { codeFromSeed, formatSeededId, GenOptions } from '../../src/world/gen/codec';
import { compileGen, genZoneMeta } from '../../src/world/TrailGen';
import { buildWorld } from '../../src/world/WorldBuilder';
import { rideTrail, type RideOptions, type SimWorld } from '../../tools/sim/rider';
import { airAt, classify, landingZone, lipSpeedOf, rollingOpts, techLimits } from '../../tools/trailcheck/lib';

const argv = process.argv.slice(2);
const flag = (n: string): string | undefined => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const level = cleanDifficulty(flag('level') ?? 'expert');
const bikeIx = Number(flag('bike') ?? 0);
const spec = getEffectiveBikeSpec(BIKES[bikeIx] ?? BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const riders = (flag('riders') ?? 'rolling').split(',');
const detail = argv.includes('--detail');

function withTech(world: SimWorld, opts: RideOptions, scale: number): RideOptions {
  const trail = world.trail;
  const limit = techLimits(world, 9);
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
      }
    },
  };
}

function optsFor(name: string, world: SimWorld): RideOptions {
  if (name === 'careful') return withTech(world, { policy: 'judged', cornerG: 0.4, jumpBias: -0.8, brakePlan: 3 }, 0.85);
  if (name === 'clean') return withTech(world, { policy: 'judged', cornerG: 0.56, pump: true }, 1);
  if (name === 'coast') return { policy: 'coast' };
  if (name === 'judged') return { policy: 'judged' };
  if (name === 'hard') return rollingOpts(world, { lane: 'hard' });
  return rollingOpts(world);
}

let ids = argv.filter((a, i) => a.startsWith('gen:') && !(i > 0 && argv[i - 1].startsWith('--')));
const seeds = Number(flag('seeds') ?? 0);
if (seeds > 0) {
  const styles = (flag('styles') ?? 'fjtx').split('') as GenOptions['style'][];
  const diffs = (flag('diffs') ?? '12345').split('').map(Number);
  const lengths = (flag('lengths') ?? 'm').split('') as GenOptions['length'][];
  const first = Number(flag('first') ?? 0);
  for (let k = first; k < first + seeds; k++) {
    for (const style of styles) for (const difficulty of diffs) for (const length of lengths) {
      const seed = (Math.imul(k + 1, 0x2f6b3c1d) >>> 2) % 2 ** 30;
      ids.push(formatSeededId(codeFromSeed(seed), { length, difficulty, style, theme: 0 }));
    }
  }
}
if (!ids.length) ids = ['gen:2.sK7MQXP.m3x0'];

interface JumpRow { id: string; s: number; kind: string; design: number; window: number; lip: number; verdict: string; err: number; lane?: string }
const out: { id: string; len: number; time: number; est: number; crashes: string[]; finished: boolean; jumps: JumpRow[]; times: Record<string, number>; medals?: unknown }[] = [];
const allJumps: JumpRow[] = [];
for (const id of ids) {
  const c = compileGen(id as `gen:${string}`)!;
  const world = buildWorld(id as never) as unknown as SimWorld;
  const est = c.est!;
  const times: Record<string, number> = {};
  const row = { id, len: Math.round(c.finishS), time: 0, est: +est.time.toFixed(1), crashes: [] as string[], finished: false, jumps: [] as JumpRow[], times, medals: genZoneMeta(id as `gen:${string}`)?.medals };
  for (const name of riders) {
    const r = rideTrail(world, spec, level, { ...optsFor(name, world), sampleEvery: 1 });
    times[name] = +r.time.toFixed(1);
    if (!r.finished) row.crashes.push(`${name} DNF at ${r.s.toFixed(0)} m`);
    if (name !== 'rolling' && name !== 'hard') {
      for (const k of r.crashes) row.crashes.push(`${name}@${k.s.toFixed(0)} ${k.reason} ${k.speed.toFixed(1)}`);
      continue;
    }
    if (name === 'rolling') {
      row.time = +r.time.toFixed(1);
      row.finished = r.finished;
    }
    for (const k of r.crashes) row.crashes.push(`${name}@${k.s.toFixed(0)} ${k.reason} ${k.speed.toFixed(1)}`);
    const trail = world.trail;
    for (const f of trail.feats) {
      if (f.lipAt === undefined || f.designSpeed === undefined) continue;
      const inHard = f.lane !== undefined && trail.splits[f.split ?? 0]?.hard === (f.lane < 0 ? 'left' : 'right');
      if ((name === 'hard') !== inHard) continue;
      const z = landingZone(world, f);
      const air = airAt(r, z);
      const v = classify(z, air);
      const lip = lipSpeedOf(r, z.lipS);
      const j: JumpRow = { id, s: Math.round(z.lipS), kind: f.style ?? f.kind, design: f.designSpeed, window: +((f.speedWindow?.[1] ?? 0) - (f.speedWindow?.[0] ?? 0)).toFixed(1), lip: +lip.toFixed(2), verdict: v, err: +(lip - f.designSpeed).toFixed(2), ...(inHard ? { lane: 'hard' } : {}) };
      row.jumps.push(j);
      allJumps.push(j);
    }
  }
  out.push(row);
  const bad = row.jumps.filter((j) => j.verdict !== 'sweet');
  console.log(`${id.padEnd(22)} ${String(row.len).padStart(4)} m  rolling ${row.finished ? `${row.time} s` : 'DNF'} (est ${row.est})  crashes ${row.crashes.length}  jumps ${row.jumps.length - bad.length}/${row.jumps.length} sweet  ${Object.entries(times).map(([k, v]) => `${k} ${v}`).join(' ')}${bad.length ? '  ' + bad.map((j) => `${j.kind}@${j.s} ${j.verdict} lip ${j.lip} vs ${j.design}±${j.window / 2}${j.lane ? ' (hard)' : ''}`).join('; ') : ''}${row.crashes.length ? '  ' + row.crashes.join('; ') : ''}`);
  if (detail) for (const j of row.jumps) console.log(`   ${j.kind}@${j.s} design ${j.design} lip ${j.lip} (${j.err >= 0 ? '+' : ''}${j.err}) ${j.verdict}${j.lane ? ' hard' : ''}`);
}

const errs = allJumps.map((j) => j.err).filter(Number.isFinite);
const mean = errs.reduce((a, b) => a + b, 0) / Math.max(1, errs.length);
const sd = Math.sqrt(errs.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, errs.length));
const sweet = allJumps.filter((j) => j.verdict === 'sweet').length;
const finished = out.filter((r) => !r.crashes.some((c) => c.includes('DNF'))).length;
const crashFree = out.filter((r) => r.crashes.length === 0).length;
console.log(`\n${out.length} trails: ${finished} finished by every rider, ${crashFree} with no crash; ${sweet}/${allJumps.length} jumps sweet; lip speed minus design: mean ${mean.toFixed(2)}, sd ${sd.toFixed(2)} m/s`);
const byKind: Record<string, number[]> = {};
for (const j of allJumps) (byKind[j.kind] ??= []).push(j.err);
for (const [k, v] of Object.entries(byKind)) {
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  console.log(`  ${k}: ${v.length} jumps, mean error ${m.toFixed(2)}, worst ${Math.min(...v).toFixed(2)} / ${Math.max(...v).toFixed(2)}`);
}
const ratios: Record<string, number[]> = {};
for (const r of out) for (const [k, v] of Object.entries(r.times)) (ratios[k] ??= []).push(v / r.est);
for (const [k, v] of Object.entries(ratios)) console.log(`  ${k} time / estimate: mean ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(3)}, min ${Math.min(...v).toFixed(3)}, max ${Math.max(...v).toFixed(3)}`);
const json = flag('json');
if (json) writeFileSync(json, JSON.stringify(out, null, 1));

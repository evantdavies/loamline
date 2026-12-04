// Ride one trail with the reference rider and print what happened.
//   node tools/sim/run.mjs tools/sim/ride.ts <zone> [coast|pedal|judged] [easy|normal|expert] [bikeIndex] [jumpSpeed]
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { cleanDifficulty } from '../../src/physics/Difficulty';
import { buildWorld } from '../../src/world/WorldBuilder';
import { rideTrail, type RidePolicy } from './rider';

const [zone = 'honey_run', policy = 'coast', level = 'expert', bike = '0', jumpSpeed = '0'] = process.argv.slice(2);
const world = buildWorld(zone as never);
const spec = getEffectiveBikeSpec(BIKES[Number(bike)] ?? BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const r = rideTrail(world, spec, cleanDifficulty(level), { policy: policy as RidePolicy, jumpSpeed: Number(jumpSpeed) });

const f = (x: number, d = 1): string => x.toFixed(d);
console.log(`${zone} · ${spec.name} · ${level} · ${policy}: ${r.finished ? 'finished' : 'DID NOT FINISH'} in ${f(r.time)} s, reached ${f(r.s, 0)} m, avg ${f(r.avgSpeed)} m/s, max ${f(r.maxSpeed)} m/s`);
console.log(`crashes ${r.crashes.length}, heavy landings ${r.heavyLandings.length}, bumps ${r.bumps}, pump boosts ${r.pumpBoosts}`);
// Speed by 50 m of trail.
const bins = new Map<number, number[]>();
for (const s of r.samples) {
  const k = Math.floor(s.s / 50);
  let b = bins.get(k);
  if (!b) bins.set(k, (b = []));
  b.push(s.speed);
}
console.log('speed by 50 m: ' + [...bins.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k * 50}:${f(v.reduce((a, b) => a + b, 0) / v.length)}`).join('  '));
for (const a of r.airs) {
  console.log(
    `  air @${f(a.takeoffS, 0).padStart(4)}  lip ${f(a.takeoffSpeed)} m/s at ${f((a.takeoffAngle * 180) / Math.PI, 0)}°  flew ${f(a.distance)} m in ${f(a.airTime, 2)} s, peak ${f(a.peak)} m, ` +
      `drop ${f(a.drop)} m, landed @${f(a.landS, 0)} on ${f((a.landSlope * 180) / Math.PI, 0)}° into ${f(a.into)} → ${a.quality}${a.heavy > 0 ? ` (heavy ${f(a.heavy, 2)})` : ''}${a.crash ? ` "${a.crash}"` : ''}`
  );
}
for (const c of r.crashes) if (!c.airborne) console.log(`  CRASH @${f(c.s, 0)} "${c.reason}" at ${f(c.speed)} m/s`);

// The numbers the trails are built against, measured by riding the real physics on synthetic
// ground. Prints Markdown.   node tools/sim/run.mjs tools/sim/measure.ts [section...]
// Sections: coast pedal brake corner rough jump flight (default: all).
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { GRAVITY, harshnessOf, tyreMu } from '../../src/physics/BikePhysics';
import type { BikeSpec } from '../../src/types';
import { TrailBuilder } from '../../src/world/Trail';
import { cornerLimit, flight, jumpSweep, lateralPeak, stopping, tableTrail, terminal } from './lab';
import { rideTrail } from './rider';
import { simWorld, straightTrail } from './world';

const want = process.argv.slice(2);
const on = (k: string): boolean => want.length === 0 || want.includes(k);
const specs: BikeSpec[] = BIKES.map((b) => getEffectiveBikeSpec(b, { fork: 1, shock: 1, tires: 1, brakes: 1 }));
const f = (x: number, d = 1): string => (Number.isFinite(x) ? x.toFixed(d) : '–');
const row = (cells: (string | number)[]): string => `| ${cells.join(' | ')} |`;
const head = (cells: string[]): string => `${row(cells)}\n${row(cells.map(() => '---'))}`;

if (on('coast')) {
  console.log('### Coasting terminal speed (m/s) on a long straight, by grade (dirt, no pedals, no brakes)\n');
  const grades = [0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.18, 0.25, 0.4];
  console.log(head(['Bike', ...grades.map((g) => `${Math.round(g * 100)} %`)]));
  for (const sp of specs) console.log(row([sp.name, ...grades.map((g) => f(terminal(sp, -g)))]));
  console.log('\nOther surfaces at 10 % (m/s): ' + ['wood', 'rock', 'grass', 'mud'].map((s) => `${s} ${f(terminal(specs[0], -0.1, 'expert', s))}`).join(', ') + ` (${specs[0].name}).`);
  console.log('\nDistance to get there: from a standing start on a 10 % straight, coasting only:');
  for (const sp of [specs[0], specs[4]]) {
    const w = simWorld(straightTrail(-0.1, 700));
    const r = rideTrail(w, sp, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 0.5, toS: 680 });
    const at = (d: number): number => r.samples.find((x) => x.s >= 10 + d)?.speed ?? NaN;
    console.log(`- ${sp.name}: ${[25, 50, 100, 200, 400].map((d) => `${d} m → ${f(at(d))}`).join(', ')} m/s`);
  }
  console.log('\nA 40 % chute, let go from 5 m/s (speed after each stretch):');
  for (const sp of [specs[0], specs[4]]) {
    const w = simWorld(straightTrail(-0.4, 160));
    const r = rideTrail(w, sp, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 5, toS: 150 });
    const at = (d: number): number => r.samples.find((x) => x.s >= 10 + d)?.speed ?? NaN;
    console.log(`- ${sp.name}: ${[5, 10, 20, 40, 80].map((d) => `${d} m → ${f(at(d))}`).join(', ')} m/s`);
  }
  console.log('');
}

if (on('pedal')) {
  console.log('### Pedalling (throttle held)\n');
  console.log(head(['Bike', 'flat: 0→5 m/s (s)', 'flat: top speed', 'spin-out', '5 % down: top', '10 % down: coast / pedalled', '10 % up: top']));
  for (const sp of specs) {
    const flatW = simWorld(straightTrail(0, 900));
    const flat = rideTrail(flatW, sp, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 0, toS: 880, maxTime: 60 });
    const t5 = flat.samples.find((x) => x.speed >= 5)?.t ?? NaN;
    const d5 = rideTrail(simWorld(straightTrail(-0.05, 1500)), sp, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 6, toS: 1480, sampleEvery: 0 }).maxSpeed;
    const d10 = rideTrail(simWorld(straightTrail(-0.1, 1500)), sp, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 8, toS: 1480, sampleEvery: 0 }).maxSpeed;
    const up = rideTrail(simWorld(straightTrail(0.1, 300)), sp, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 0, toS: 280, maxTime: 40, sampleEvery: 0 }).maxSpeed;
    console.log(row([sp.name, f(t5, 2), f(flat.maxSpeed), f(sp.spinOut ?? 8.6), f(d5), `${f(terminal(sp, -0.1))} / ${f(d10)}`, f(up)]));
  }
  console.log('');
}

if (on('brake')) {
  console.log('### Braking distance from 12 m/s to a stop (m), Expert, dirt\n');
  console.log('Lever 0.75 is a rider feathering at the limit (a gamepad trigger); 1.0 is a keyboard key: on Normal and Expert the rear locks and the rider no longer protects the front.\n');
  console.log(head(['Bike', 'tyre μ', 'flat, lever 0.75', 'flat, lever 1.0', 'flat, 1.0 + hips back', '30 % down, 0.75', '30 % down, 1.0', '30 % down, 1.0 + hips back', '50 % down, 1.0', '50 % down, 1.0 + hips back']));
  const cell = (r: { dist: number; crash: string }): string => (r.crash ? `**${r.crash}**` : Number.isNaN(r.dist) ? 'does not stop' : f(r.dist));
  for (const sp of specs) {
    console.log(row([
      sp.name, f(tyreMu(sp), 2),
      cell(stopping(sp, 0, 12, 0.75, 0)), cell(stopping(sp, 0, 12, 1, 0)), cell(stopping(sp, 0, 12, 1, 1)),
      cell(stopping(sp, -0.3, 12, 0.75, 0)), cell(stopping(sp, -0.3, 12, 1, 0)), cell(stopping(sp, -0.3, 12, 1, 1)),
      cell(stopping(sp, -0.5, 12, 1, 0)), cell(stopping(sp, -0.5, 12, 1, 1)),
    ]));
  }
  const sp = specs[0];
  console.log(`\nMean deceleration, ${sp.name}, flat, lever 0.75: ${f(144 / (2 * stopping(sp, 0, 12, 0.75, 0).dist) / GRAVITY, 2)} g. Other surfaces (flat, lever 0.75, m): ` +
    ['wood', 'rock', 'grass', 'mud'].map((s) => `${s} ${cell(stopping(sp, 0, 12, 0.75, 0, 'expert', s))}`).join(', ') + '.');
  console.log(`By level (${sp.name}, 30 % down, lever 1.0, no weight shift): ` + (['easy', 'normal', 'expert'] as const).map((l) => `${l} ${cell(stopping(sp, -0.3, 12, 1, 0, l))}`).join(', ') + '.');
  console.log(`By level (${sp.name}, 50 % down, lever 1.0, no weight shift): ` + (['easy', 'normal', 'expert'] as const).map((l) => `${l} ${cell(stopping(sp, -0.5, 12, 1, 0, l))}`).join(', ') + '.\n');
}

if (on('corner')) {
  console.log('### Sideways grip on level dirt at 10 m/s (g): bars only / bars and body lean / both while braking at lever 0.6\n');
  console.log(head(['Bike', 'tyre μ', 'bars only', 'bars + lean (over-asked: slides)', 'tightest radius at 8 / 10 / 12 m/s (bars only)', 'on rock', 'on grass', 'on mud']));
  for (const sp of specs) {
    const b = lateralPeak(sp, 10, 1, 0);
    const l = lateralPeak(sp, 10, 1, 1);
    const g = (x: { a: number; crash: string }): string => `${f(x.a / GRAVITY, 2)}${x.crash ? ` **${x.crash}**` : ''}`;
    console.log(row([sp.name, f(tyreMu(sp), 2), g(b), `${g(l)} (lost ${f(l.lost)} m/s in 1.7 s)`, [8, 10, 12].map((v) => f((v * v) / lateralPeak(sp, v, 1, 0).a)).join(' / ') + ' m',
      g(lateralPeak(sp, 10, 1, 0, 'expert', 'rock')), g(lateralPeak(sp, 10, 1, 0, 'expert', 'grass')), g(lateralPeak(sp, 10, 1, 0, 'expert', 'mud'))]));
  }
  console.log('');
}

if (on('corner')) {
  console.log('### Corner speed (m/s): fastest entry the reference rider carries round 135° cleanly (stays on a 5 m tread, tyres not sliding), Expert\n');
  const radii = [8, 10, 12, 16, 22, 30];
  console.log(head(['Bike', 'Corner', ...radii.map((r) => `R ${r} m`)]));
  for (const sp of [specs[0], specs[2], specs[4]]) {
    console.log(row([sp.name, 'flat', ...radii.map((r) => f(cornerLimit(sp, r, 0)))]));
    console.log(row([sp.name, 'berm (auto)', ...radii.map((r) => f(cornerLimit(sp, r, 'auto')))]));
  }
  console.log(`\nFor scale: grip alone on the centreline radius gives sqrt(μ g R); with μ ${f(tyreMu(specs[0]), 2)} that is ${radii.map((r) => f(Math.sqrt(tyreMu(specs[0]) * GRAVITY * r))).join(' / ')} m/s. The reference rider holds the centreline (halfway up the wall in a berm) and leans the bike (up to 16 % more grip); it may run up to 2.6 m wide and it slows along the arc, so the entry speed it carries is a little above that.`);
  console.log('By level, flat R 12 m, ' + specs[0].name + ': ' + (['easy', 'normal', 'expert'] as const).map((l) => `${l} ${f(cornerLimit(specs[0], 12, 0, l))}`).join(', ') + ' m/s (on Easy the corner trim brakes the bike on the way in, so it gets round from any of the entry speeds tried).\n');
}

if (on('rough')) {
  console.log('### Rough ground and pumping (10 % grade, entering at about 9.3 m/s; speed change over the 20 m piece, m/s)\n');
  const piece = (build: (t: TrailBuilder) => void, grade = -0.1): ReturnType<typeof simWorld> => {
    const t = new TrailBuilder({ y: 60, heading: 0, width: 5 });
    t.seg(40, { grade });
    build(t);
    t.seg(40);
    return simWorld(t.build());
  };
  const delta = (w: ReturnType<typeof simWorld>, sp: BikeSpec, v0: number, pump: boolean): number => {
    const f0 = w.trail.feats[0];
    const a = f0 ? f0.s0 : 40;
    const b = f0 ? f0.s0 + f0.len : 60;
    const r = rideTrail(w, sp, 'expert', { policy: 'coast', coastPedal: 0, fromS: 25, startSpeed: v0, toS: b + 30, respawn: false, pump });
    const at = (s: number): number => r.samples.find((x) => x.s >= s)?.speed ?? NaN;
    return at(b) - at(a);
  };
  const plain = piece((t) => t.seg(20));
  const rocks = piece((t) => t.rocks(20, 0.16));
  const roots = piece((t) => t.roots(20, 0.09));
  const rollers = piece((t) => t.rollers(5, 0.42, 8.5), -0.03);
  console.log(head(['Bike', 'harshness', 'smooth dirt', 'rock garden (amp 0.16)', 'roots (amp 0.09)', '5 rollers on 3 %, coasting (from 7.3)', '5 rollers on 3 %, pumped']));
  for (const sp of specs) {
    console.log(row([sp.name, f(harshnessOf(sp), 2), f(delta(plain, sp, 9, false), 2), f(delta(rocks, sp, 9, false), 2), f(delta(roots, sp, 9, false), 2), f(delta(rollers, sp, 8, false), 2), f(delta(rollers, sp, 8, true), 2)]));
  }
  console.log('');
}

if (on('jump')) {
  console.log('### One table jump, swept by speed (the old `t.table(1.6, { lip: 25, deck: 7, land: 28 })` on a 10 % grade; lip 25° on the grade = 19° true)\n');
  console.log('Lip speed is lower than the entry speed 14 m earlier: the take-off climbs 1.6 m. "into" is the speed into the ground on touchdown.\n');
  const w = simWorld(tableTrail());
  const entries = [8, 9, 10, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15];
  const sp = specs[0];
  for (const level of ['expert', 'normal', 'easy'] as const) {
    console.log(`**${level}** (${sp.name})\n`);
    console.log(head(['Entry', 'Lip speed', 'Flew', 'Touched down past the lip', 'On a slope of', 'Into', 'Result', 'Speed 10 m after']));
    for (const p of jumpSweep(w, sp, level, entries)) {
      const a = p.air;
      console.log(row([f(p.entry), a ? f(a.takeoffSpeed) : '–', a ? `${f(a.distance)} m` : 'rolled', a ? `${f(p.landedAt)} m` : '–', a ? `${f((a.landSlope * 180) / Math.PI, 0)}°` : '–', a ? f(a.into) : '–',
        p.crash ? `**${p.crash}**` : a ? `${a.quality}${a.heavy > 0 ? ` (heavy ${f(a.heavy, 2)})` : ''}` : '–', f(p.after)]));
    }
    console.log('');
  }
  console.log('(Deck ends 7 m past the lip; the landing runs from there to 12.8 m. Short of 7 m is a case, past about 12 m is flat ground.)\n');
}

if (on('flight')) {
  console.log('### Flight distance (m) by lip speed and lip angle: ballistic at 9.81 with air drag, back down to lip height / to 1 m below / to 2 m below\n');
  const sp = specs[0];
  const angles = [15, 20, 25, 30, 35];
  console.log(head(['Lip speed', ...angles.map((a) => `${a}°`)]));
  for (const v of [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) {
    console.log(row([`${v} m/s`, ...angles.map((a) => `${f(flight(sp, v, a, 0).dist)} / ${f(flight(sp, v, a, 1).dist)} / ${f(flight(sp, v, a, 2).dist)}`)]));
  }
  console.log(`\n(${sp.name}; the other bikes differ by under 1 %. Air time to lip height at 25°: ${[8, 10, 12, 14].map((v) => `${v} m/s ${f(flight(sp, v, 25).time, 2)} s`).join(', ')}.)\n`);
}

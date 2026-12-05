// The bike on a hill: speed comes from the slope, pedalling fades out, brakes and corners are bound
// by tyre grip, a jump has a slow side (cased), a sweet spot and a fast side (flat), and the rider
// levels are Expert (the real thing), Normal (wider margins) and Easy (rider aids).
//
// Everything here rides the real physics on synthetic ground built with TrailBuilder (one grade, one
// corner, one jump) through the reference rider in tools/sim. The tests that ride the nine built-in
// trails are at the bottom, skipped until the trails are rebuilt for this physics (phase 2).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { ZONES, getZoneMeta } from '../../src/data/zones';
import { GRAVITY, coastSpeed, harshnessOf, pedalShare, spinOutOf, tyreMu } from '../../src/physics/BikePhysics';
import { DIFFICULTIES, DIFFICULTY_BLURB, MEDAL_SCALE, RIDE_TUNING, cleanDifficulty, levelsCoveredBy, medalTimesFor, type Difficulty, type RideTuning } from '../../src/physics/Difficulty';
import type { BikeSpec } from '../../src/types';
import { TrailBuilder, type TrailFeature } from '../../src/world/Trail';
import { buildWorld } from '../../src/world/WorldBuilder';
import type { WorldData } from '../../src/world/ZoneStructures';
import { cornerLimit, flight, jumpSweep, lateralPeak, stopping, tableTrail, terminal } from '../../tools/sim/lab';
import { rideTrail, type SimWorld } from '../../tools/sim/rider';
import { simWorld, straightTrail } from '../../tools/sim/world';
import { rollingOpts } from '../../tools/trailcheck/lib';

const stock = (i: number): BikeSpec => getEffectiveBikeSpec(BIKES[i], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const HARDTAIL = stock(0);
const JUMPER = stock(2);
const DOWNHILL = stock(BIKES.length - 1);
const between = (x: number, lo: number, hi: number, what: string): void => assert.ok(x >= lo && x <= hi, `${what}: ${x.toFixed(2)} is not in ${lo}..${hi}`);

// ---------------------------------------------------------------------------------------------
// Speed is made by the hill
// ---------------------------------------------------------------------------------------------

test('gravity is 9.81 and the flight is ballistic', () => {
  assert.equal(GRAVITY, 9.81);
  // 10 m/s off a 25 degree lip, back down to lip height: v^2 sin(2a) / g = 7.8 m in a vacuum, a little less in air.
  const f = flight(HARDTAIL, 10, 25);
  between(f.dist, 7.3, 7.8, 'flight distance');
  between(f.time, 0.82, 0.87, 'air time');
});

test('coasting speed is set by the grade: about 9 to 13 m/s on a flow trail, 15 to 17 on a fast straight', () => {
  between(terminal(HARDTAIL, -0.08), 8.3, 9.6, 'hardtail on 8 %');
  between(terminal(HARDTAIL, -0.1), 10.2, 11.4, 'hardtail on 10 %');
  between(terminal(HARDTAIL, -0.12), 11.7, 13.0, 'hardtail on 12 %');
  between(terminal(DOWNHILL, -0.12), 13.0, 14.3, 'downhill bike on 12 %');
  between(terminal(DOWNHILL, -0.18), 16.8, 18.5, 'downhill bike on 18 %');
  // A 4 % grade (what the old trails were) will not keep a bike rolling at trail speed at all.
  assert.ok(terminal(HARDTAIL, -0.04) < 4.5, 'a 4 % grade is barely a hill');
  // The closed form the trail tools use agrees with the ride.
  for (const g of [-0.08, -0.12, -0.18]) between(terminal(HARDTAIL, g) - coastSpeed(HARDTAIL, g), -0.25, 0.25, `coastSpeed at ${g}`);
});

test('every bike coasts to its own `maxSpeed` on the 15 % reference straight, and they are ordered', () => {
  for (const b of BIKES.map((_, i) => stock(i))) between(terminal(b, -0.15) - b.maxSpeed, -0.3, 0.3, `${b.name} against its maxSpeed`);
  assert.ok(JUMPER.maxSpeed < HARDTAIL.maxSpeed && HARDTAIL.maxSpeed < DOWNHILL.maxSpeed);
  // Upgrades make a bike a little faster, not a different bike.
  const maxed = getEffectiveBikeSpec(BIKES[0], { fork: 3, shock: 3, tires: 3, brakes: 3 });
  between(maxed.maxSpeed / HARDTAIL.maxSpeed, 1.01, 1.08, 'fully upgraded rolling speed');
});

test('a steep chute runs away: let go at 5 m/s on a 40 % face and the bike is past 12 m/s within 25 m', () => {
  const w = simWorld(straightTrail(-0.4, 120));
  const r = rideTrail(w, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 5, toS: 110 });
  const at = (d: number): number => r.samples.find((x) => x.s >= 10 + d)?.speed ?? NaN;
  between(at(25), 12, 15, 'speed 25 m down the chute');
  assert.ok(at(80) > 18, 'and it keeps going');
});

test('pedalling is strong from a standstill and fades to nothing: it cannot hold trail speed', () => {
  for (const b of [HARDTAIL, JUMPER, DOWNHILL]) {
    const spin = spinOutOf(b);
    between(spin, 7, 9.5, `${b.name} spin-out`);
    assert.equal(pedalShare(b, spin), 0);
    assert.equal(pedalShare(b, 1), 1);
    assert.ok(pedalShare(b, 0.85 * spin) < 0.25, 'nearly gone at 85 % of spin-out');
    const flat = rideTrail(simWorld(straightTrail(0, 700)), b, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 0, toS: 680, maxTime: 60 });
    const t5 = flat.samples.find((x) => x.speed >= 5)?.t ?? NaN;
    between(t5, 1.5, 3.3, `${b.name} 0 to 5 m/s`);
    between(flat.maxSpeed, 6, spin - 0.8, `${b.name} top speed on the flat`);
  }
  // On a 10 % hill the bike is already past spin-out: pedalling adds nothing.
  const hill = simWorld(straightTrail(-0.1, 900));
  const coast = rideTrail(hill, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 9, toS: 880, sampleEvery: 0 });
  const pedal = rideTrail(hill, HARDTAIL, 'expert', { policy: 'pedal', fromS: 10, startSpeed: 9, toS: 880, sampleEvery: 0 });
  between(pedal.maxSpeed - coast.maxSpeed, -0.05, 0.1, 'pedalling down a 10 % hill');
});

// ---------------------------------------------------------------------------------------------
// Brakes
// ---------------------------------------------------------------------------------------------

test('braking on dirt is 0.6 to 0.9 g at best, and far longer on a steep face', () => {
  for (const b of [HARDTAIL, DOWNHILL]) {
    const flat = stopping(b, 0, 12, 0.75, 0);
    assert.equal(flat.crash, '');
    const g = 144 / (2 * flat.dist) / GRAVITY;
    between(g, 0.6, 0.92, `${b.name} mean deceleration on the flat (g)`);
    const steep = stopping(b, -0.3, 12, 0.75, 0);
    assert.equal(steep.crash, '');
    assert.ok(steep.dist > flat.dist * 1.5, `${b.name}: a 30 % slope takes much longer (${steep.dist.toFixed(1)} m against ${flat.dist.toFixed(1)} m)`);
  }
  assert.ok(stopping(DOWNHILL, 0, 12, 0.75, 0).dist < stopping(HARDTAIL, 0, 12, 0.75, 0).dist, 'grippier tyres and bigger brakes stop sooner');
  assert.ok(stopping(HARDTAIL, 0, 12, 0.75, 0, 'expert', 'mud').dist > stopping(HARDTAIL, 0, 12, 0.75, 0).dist * 1.15, 'mud is longer');
});

test('grabbing the brakes on a steep face goes over the bars; hips back, or Easy, stops the bike', () => {
  // A keyboard key is the whole lever at once.
  assert.equal(stopping(HARDTAIL, -0.5, 12, 1, 0, 'expert').crash, 'Over the bars');
  assert.equal(stopping(HARDTAIL, -0.5, 12, 1, 0, 'normal').crash, 'Over the bars');
  const back = stopping(HARDTAIL, -0.5, 12, 1, 1, 'expert');
  assert.equal(back.crash, '');
  between(back.dist, 14, 40, 'hips back on a 50 % face');
  const easy = stopping(HARDTAIL, -0.5, 12, 1, 0, 'easy');
  assert.equal(easy.crash, '');
  assert.ok(easy.dist < 30, 'Easy brakes safely on the same face');
  // On level ground the same handful of lever is safe at every level: it is the steepness that tips the bike.
  for (const level of DIFFICULTIES) assert.equal(stopping(HARDTAIL, 0, 12, 1, 0, level).crash, '', `${level} on the flat`);
});

test('a locked rear wheel skids: the bike barely slows less, but it has little left to turn with', () => {
  const w = simWorld(straightTrail(0, 200, { width: 90 }));
  const turn = (lever: number): number => {
    let a = 0;
    let skid = false;
    rideTrail(w, HARDTAIL, 'expert', {
      policy: 'coast', coastPedal: 0, fromS: 30, startSpeed: 11, toS: 190, respawn: false, sampleEvery: 0, maxTime: 1.3,
      tweak(inp, c) {
        if (c.t < 0.3) return;
        inp.brake = lever;
        inp.steer = 1;
        inp.lean = 0;
        if (c.t > 0.6 && c.state.speed > 5) a = Math.max(a, Math.abs(c.state.yawVel * c.state.speed));
        skid = skid || c.state.skidding;
      },
    });
    assert.equal(skid, lever > 0.8, `skidding at lever ${lever}`);
    return a;
  };
  const free = turn(0);
  const feathered = turn(0.5);
  const locked = turn(1);
  assert.ok(feathered < free * 0.95, 'braking uses grip the corner wanted');
  assert.ok(locked < free * 0.6, `a locked skid turns far less (${locked.toFixed(1)} against ${free.toFixed(1)} m/s^2)`);
  // In a straight line the skid costs little.
  const a = stopping(HARDTAIL, 0, 12, 0.8, 0).dist;
  const b = stopping(HARDTAIL, 0, 12, 1, 0).dist;
  between(b / a, 0.85, 1.2, 'stopping distance, locked against feathered');
});

// ---------------------------------------------------------------------------------------------
// Corners
// ---------------------------------------------------------------------------------------------

test('corners have a speed limit set by tyre grip', () => {
  between(tyreMu(HARDTAIL), 0.7, 0.8, 'hardtail tyre grip');
  between(tyreMu(DOWNHILL), 0.82, 0.92, 'downhill tyre grip');
  // Bars alone stay inside the limit; nothing on level dirt reaches 1 g without sliding.
  const bars = lateralPeak(HARDTAIL, 10, 1, 0);
  assert.equal(bars.crash, '');
  between(bars.a / GRAVITY, 0.4, tyreMu(HARDTAIL), 'bars only (g)');
  assert.ok(bars.slide < 0.3, 'no slide inside the limit');
  assert.ok(lateralPeak(HARDTAIL, 10, 1, 0, 'expert', 'mud').a < bars.a * 0.7, 'mud holds far less');
  // A flat corner: a 12 m radius is good for about 10 m/s and no more.
  const flat12 = cornerLimit(HARDTAIL, 12, 0);
  between(flat12, 8.5, 12, 'flat 12 m corner');
  assert.ok(cornerLimit(HARDTAIL, 22, 0) > flat12 + 2, 'a wider corner is faster');
});

test('too hot into a flat corner slides wide; it does not rail round', () => {
  const t = new TrailBuilder({ y: 60, heading: 0, width: 5 });
  t.seg(60, { grade: -0.08 });
  const arc = Math.PI * 12 * 0.75;
  t.seg(arc, { turn: 135, berm: 0, grade: -0.08 });
  t.seg(40, { grade: -0.08 });
  const w = simWorld(t.build());
  const run = (v: number, level: Difficulty): { out: number; slid: number; crash: string; lost: number } => {
    const r = rideTrail(w, HARDTAIL, level, { policy: 'coast', coastPedal: 0, fromS: 48, startSpeed: v, toS: 60 + arc + 20, respawn: false });
    const inTurn = r.samples.filter((x) => x.s > 58 && x.s < 62 + arc);
    return {
      out: inTurn.reduce((m, x) => Math.max(m, x.lat), 0),
      slid: inTurn.reduce((m, x) => Math.max(m, x.sliding), 0),
      crash: r.crashes[0]?.reason ?? '',
      lost: v - (inTurn.length ? inTurn[inTurn.length - 1].speed : 0),
    };
  };
  const ok = run(9, 'expert');
  assert.equal(ok.crash, '');
  assert.ok(ok.out < 2 && ok.slid < 0.5, 'at 9 m/s the corner is ridden clean');
  const hot = run(14.5, 'expert');
  assert.ok(hot.crash !== '' || hot.out > 2.6, `at 14.5 m/s the bike leaves the tread or goes down (out ${hot.out.toFixed(1)} m, ${hot.crash || 'no crash'})`);
  assert.ok(hot.slid > 0.6, 'and it is sliding');
});

test('over-asking washes the front out on Expert; Easy never asks for more grip than there is', () => {
  const expert = lateralPeak(HARDTAIL, 10, 1, 1, 'expert');
  assert.equal(expert.crash, 'Washed out');
  const easy = lateralPeak(HARDTAIL, 10, 1, 1, 'easy');
  assert.equal(easy.crash, '');
  assert.ok(easy.slide < 0.4);
  assert.ok(easy.a > lateralPeak(HARDTAIL, 10, 1, 0, 'expert').a, 'leaning the bike buys grip');
});

test('a berm carries more speed than a flat corner of the same radius', () => {
  for (const r of [16, 22]) {
    const flat = cornerLimit(HARDTAIL, r, 0);
    const berm = cornerLimit(HARDTAIL, r, 'auto');
    assert.ok(berm >= flat + 1.5, `R ${r} m: berm ${berm} against flat ${flat} m/s`);
  }
});

// ---------------------------------------------------------------------------------------------
// Rough ground and pumping
// ---------------------------------------------------------------------------------------------

const piece = (build: (t: TrailBuilder) => void, grade = -0.1): SimWorld => {
  const t = new TrailBuilder({ y: 60, heading: 0, width: 5 });
  t.seg(40, { grade });
  build(t);
  t.seg(40);
  return simWorld(t.build());
};
const across = (w: SimWorld, b: BikeSpec, v0: number, pump = false): { delta: number; boosts: number } => {
  const f0 = w.trail.feats[0];
  const a = f0 ? f0.s0 : 40;
  const z = f0 ? f0.s0 + f0.len : 60;
  const r = rideTrail(w, b, 'expert', { policy: 'coast', coastPedal: 0, fromS: 25, startSpeed: v0, toS: z + 30, respawn: false, pump });
  const at = (s: number): number => r.samples.find((x) => x.s >= s)?.speed ?? NaN;
  assert.equal(r.crashes.length, 0);
  return { delta: at(z) - at(a), boosts: r.pumpBoosts };
};

test('rock gardens and roots slow the bike, in proportion to suspension travel and stability', () => {
  assert.ok(harshnessOf(JUMPER) > harshnessOf(HARDTAIL) && harshnessOf(HARDTAIL) > harshnessOf(stock(1)) && harshnessOf(stock(3)) > harshnessOf(DOWNHILL));
  between(harshnessOf(DOWNHILL) / harshnessOf(HARDTAIL), 0.2, 0.45, 'downhill bike against hardtail');
  const plain = piece((t) => t.seg(20));
  const rocks = piece((t) => t.rocks(20, 0.16));
  const roots = piece((t) => t.roots(20, 0.09));
  const smooth = across(plain, HARDTAIL, 9).delta;
  const ht = across(rocks, HARDTAIL, 9).delta;
  const dh = across(rocks, DOWNHILL, 9).delta;
  assert.ok(ht < smooth - 1.2, `rocks cost the hardtail real speed (${ht.toFixed(2)} against ${smooth.toFixed(2)} on smooth dirt)`);
  assert.ok(dh > ht + 1, `the downhill bike carries speed through them (${dh.toFixed(2)} against ${ht.toFixed(2)})`);
  assert.ok(across(roots, HARDTAIL, 9).delta < smooth - 0.8, 'roots too');
  // Smooth shapes are not rough: a roller section costs no more than the flat it replaces.
  const s = rideTrail(piece((t) => t.rollers(5, 0.42, 8.5)), HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 25, startSpeed: 9, toS: 100, respawn: false, sampleEvery: 0 });
  assert.equal(s.bumps, 0);
});

test('pumping the backsides of rollers makes speed; holding pump down a plain hill does not', () => {
  const rollers = piece((t) => t.rollers(5, 0.42, 8.5), -0.03);
  const coast = across(rollers, HARDTAIL, 8);
  const pumped = across(rollers, HARDTAIL, 8, true);
  assert.ok(coast.delta < -1, 'coasting through rollers on a 3 % grade bleeds speed');
  assert.ok(pumped.delta > coast.delta + 1.5, `pumping is worth more than 1.5 m/s over five rollers (${pumped.delta.toFixed(2)} against ${coast.delta.toFixed(2)})`);
  assert.ok(pumped.boosts >= 3, 'and the pumps are counted');
  const hill = simWorld(straightTrail(-0.1, 300));
  const held = rideTrail(hill, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 8, toS: 280, sampleEvery: 0, tweak: (i) => void (i.pumpHeld = true) });
  const free = rideTrail(hill, HARDTAIL, 'expert', { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 8, toS: 280, sampleEvery: 0 });
  between(held.maxSpeed - free.maxSpeed, -0.1, 0.1, 'pump held down a steady slope');
  assert.equal(held.pumpBoosts, 0);
});

// ---------------------------------------------------------------------------------------------
// One jump: cased, sweet spot, overshoot
// ---------------------------------------------------------------------------------------------

const JUMP = simWorld(tableTrail());
const jumpFeature = (w: SimWorld): TrailFeature => w.trail.feats.find((f) => f.lipAt !== undefined)!;

test('a jump has a slow side, a sweet spot and a fast side (Expert)', () => {
  const f = jumpFeature(JUMP);
  const deckEnd = 7; // metres past the lip: where the landing's downslope begins
  // (Entries 14 m before the lip. Since the take-off fix the bike leaves from the top of the lip at
  // its full angle, so this jump's sweet spot sits about 1 m/s lower than it used to.)
  const passes = jumpSweep(JUMP, HARDTAIL, 'expert', [8, 9, 10, 11.25, 11.5, 14, 15]);
  const by = (e: number) => passes.find((p) => p.entry === e)!;

  // Sweet spot: touches down on the downslope, meets it softly, keeps its speed.
  for (const e of [11.25, 11.5]) {
    const p = by(e);
    assert.equal(p.crash, '', `entry ${e}`);
    assert.ok(p.air && p.landedAt > deckEnd && p.landedAt < f.len - (f.lipAt ?? 0), `entry ${e}: lands on the landing (${p.landedAt.toFixed(1)} m past the lip)`);
    assert.ok(p.air!.landSlope < -0.2, `entry ${e}: on a downslope`);
    assert.ok(p.air!.into < 3.5 && p.air!.heavy === 0, `entry ${e}: a soft touchdown (into ${p.air!.into.toFixed(1)})`);
    assert.ok(p.after > 10.5, `entry ${e}: speed kept (${p.after.toFixed(1)} m/s)`);
  }
  // Too slow: lands short, on the deck. A hard hit that kills speed.
  for (const e of [8, 9, 10]) {
    const p = by(e);
    assert.ok(p.air && p.landedAt < deckEnd, `entry ${e}: lands short (${p.landedAt.toFixed(1)} m)`);
    assert.ok(p.air!.into > 4, `entry ${e}: a hard hit (into ${p.air!.into.toFixed(1)})`);
    assert.ok(p.air!.quality !== 'stomped');
    assert.ok(p.after < by(11.5).after - 2.5, `entry ${e}: casing costs speed (${p.after.toFixed(1)} against ${by(11.5).after.toFixed(1)} m/s)`);
  }
  // Too fast: flies the landing and comes down on the flat.
  for (const e of [14, 15]) {
    const p = by(e);
    assert.ok(p.air && p.landedAt > 13, `entry ${e}: goes long (${p.landedAt.toFixed(1)} m)`);
    assert.equal(p.crash, 'Landed too flat', `entry ${e}`);
  }
});

test('the same jump by level: Normal turns the crash into a heavy landing, Easy forgives it', () => {
  const e = [10, 11.5, 14.5];
  const expert = jumpSweep(JUMP, HARDTAIL, 'expert', e);
  const normal = jumpSweep(JUMP, HARDTAIL, 'normal', e);
  const easy = jumpSweep(JUMP, HARDTAIL, 'easy', e);
  // The flight is the same at every level: same lip speed, same distance.
  for (let i = 0; i < e.length; i++) {
    between(normal[i].air!.distance - expert[i].air!.distance, -0.05, 0.05, 'flight distance, normal against expert');
    between(easy[i].air!.distance - expert[i].air!.distance, -0.05, 0.05, 'flight distance, easy against expert');
  }
  // Overshoot.
  assert.equal(expert[2].crash, 'Landed too flat');
  assert.equal(normal[2].crash, '');
  assert.ok(normal[2].air!.heavy > 0.3 && normal[2].after < normal[1].after - 2, 'Normal: heavy, and it costs speed');
  assert.equal(easy[2].crash, '');
  assert.equal(easy[2].air!.heavy, 0);
  assert.ok(easy[2].after > normal[2].after + 2, 'Easy: rides out of it');
  // The sweet spot is free everywhere.
  for (const p of [expert[1], normal[1], easy[1]]) assert.ok(p.crash === '' && p.air!.heavy === 0 && p.after > 10.5);
  // Casing costs speed at every level (it is the same sport), least on Easy.
  assert.ok(easy[0].after >= normal[0].after - 0.05 && normal[0].after >= expert[0].after - 0.05);
  assert.ok(easy[0].after < easy[1].after - 1.5);
});

test('a bigger bike takes a harder landing', () => {
  const big = jumpSweep(JUMP, DOWNHILL, 'expert', [14])[0];
  const small = jumpSweep(JUMP, JUMPER, 'expert', [14])[0];
  assert.equal(small.crash, 'Landed too flat');
  assert.ok(big.crash === '' || big.landedAt > small.landedAt, 'the downhill bike survives it, or went further still');
  const lim = (b: BikeSpec, t: RideTuning): number => t.landHardBase + b.stability * t.landHardStab;
  assert.ok(lim(DOWNHILL, RIDE_TUNING.expert) > lim(HARDTAIL, RIDE_TUNING.expert) + 0.5);
});

test('casing a gap is a crash: short of the landing into a face', () => {
  const t = new TrailBuilder({ y: 80, heading: 0, width: 5 });
  t.seg(60, { grade: -0.1 });
  t.double(1.5, 7, { lip: 25, grade: -0.1 });
  t.seg(80, { grade: -0.1 });
  const w = simWorld(t.build());
  const passes = jumpSweep(w, HARDTAIL, 'expert', [7, 8, 9, 10, 11, 11.5, 12, 13, 14]);
  const show = passes.map((p) => `${p.entry}:${p.crash || (p.air ? `${p.landedAt.toFixed(1)} m` : 'rolled')}`).join(' ');
  // The gap is 7 m from the lip to the knuckle. Slower than a clear, the bike either drops into the
  // gap's floor and is stuck facing the landing (no crash, but it has not cleared it), or meets the
  // face of the landing: a crash, reported as a case.
  const cased = passes.filter((p) => p.crash === 'Cased it');
  const cleared = passes.filter((p) => p.crash === '' && p.air && p.landedAt > 7 && p.air.heavy === 0);
  assert.ok(cased.length >= 1, `some slow entries case it (${show})`);
  assert.ok(cleared.length >= 1, `and there is a speed that clears it clean (${show})`);
  assert.ok(Math.max(...cased.map((p) => p.entry)) < Math.min(...cleared.map((p) => p.entry)), `the cases are the slow side (${show})`);
  for (const p of passes.filter((x) => x.entry < Math.min(...cleared.map((c) => c.entry)))) {
    assert.ok(p.crash !== '' || (p.air && p.landedAt < 7 && !(p.after > 8)), `entry ${p.entry}: short of the gap never rides on as if it had cleared it (${show})`);
  }
  assert.ok(passes.some((p) => p.crash === 'Landed too flat'), `and too fast overshoots the landing (${show})`);
});

test('Easy trims speed toward what a jump was built for, when the jump says; it does nothing otherwise', () => {
  const sized = simWorld(tableTrail());
  const f = jumpFeature(sized) as TrailFeature & { designSpeed?: number; speedWindow?: [number, number] };
  f.designSpeed = 10.7;
  f.speedWindow = [10.1, 11.3];
  const entries = [8, 10, 12, 14, 16];
  const lipSpeeds = (w: SimWorld, level: Difficulty): number[] => jumpSweep(w, HARDTAIL, level, entries, 40).map((p) => p.air!.takeoffSpeed);
  const easy = lipSpeeds(sized, 'easy');
  for (const v of easy) between(v, 10.1, 11.3, 'Easy lip speed with a design speed');
  assert.ok(jumpSweep(sized, HARDTAIL, 'easy', entries, 40).every((p) => p.crash === '' && p.air!.heavy === 0), 'and every one of them lands clean');
  // Normal and Expert get no such help: the same entries spread right across the jump.
  for (const level of ['normal', 'expert'] as const) {
    const v = lipSpeeds(sized, level);
    assert.ok(Math.max(...v) - Math.min(...v) > 4, `${level}: lip speeds follow the entry speed`);
  }
  // A jump that does not say what it was built for is left alone, even on Easy.
  const plain = lipSpeeds(JUMP, 'easy');
  const expert = lipSpeeds(JUMP, 'expert');
  for (let i = 0; i < entries.length; i++) between(plain[i] - expert[i], -0.3, 0.3, 'Easy lip speed without a design speed');
});

test('Easy brakes for a corner the bike could not make; Expert and Normal leave it to the rider', () => {
  // A flat 8 m hairpin at the bottom of a 12 % straight: a rider who never brakes arrives far too fast.
  const t = new TrailBuilder({ y: 80, heading: 0, width: 5 });
  t.seg(70, { grade: -0.12 });
  const arc = Math.PI * 8 * 0.75;
  t.seg(arc, { turn: 135, berm: 0, grade: -0.06 });
  t.seg(40, { grade: -0.06 });
  const w = simWorld(t.build());
  const go = (level: Difficulty, b = HARDTAIL) => {
    const r = rideTrail(w, b, level, { policy: 'coast', coastPedal: 0, fromS: 20, startSpeed: 10, toS: 70 + arc + 20, respawn: false });
    const inTurn = r.samples.filter((x) => x.s > 70 && x.s < 70 + arc);
    return { crash: r.crashes[0]?.reason ?? '', out: inTurn.reduce((m, x) => Math.max(m, Math.abs(x.lat)), 0), entry: r.samples.find((x) => x.s >= 70)?.speed ?? NaN };
  };
  for (const b of [HARDTAIL, JUMPER, DOWNHILL]) {
    const easy = go('easy', b);
    assert.equal(easy.crash, '', `${b.name} on Easy`);
    assert.ok(easy.out < 2.5, `${b.name} on Easy stays on the tread (${easy.out.toFixed(1)} m)`);
    between(easy.entry, 6, 9, `${b.name} on Easy, speed at the corner`);
  }
  const easyEntry = go('easy').entry;
  for (const level of ['normal', 'expert'] as const) {
    const r = go(level);
    assert.ok(r.entry > easyEntry + 2, `${level}: no help on the way in (${r.entry.toFixed(1)} m/s against ${easyEntry.toFixed(1)} on Easy)`);
    assert.ok(r.crash !== '' || r.out > 2.5, `${level}: too fast for the corner (${r.crash || `out ${r.out.toFixed(1)} m`})`);
  }
  // Nothing to brake for on a straight.
  between(terminal(HARDTAIL, -0.12, 'easy') - terminal(HARDTAIL, -0.12, 'expert'), -0.3, 0.3, 'Easy on a straight');
});

test('Easy holds a steep chute to a speed a beginner can ride; Expert lets it run away', () => {
  const w = simWorld(straightTrail(-0.4, 140));
  const go = (level: Difficulty): number => rideTrail(w, HARDTAIL, level, { policy: 'coast', coastPedal: 0, fromS: 10, startSpeed: 5, toS: 130, sampleEvery: 0 }).maxSpeed;
  between(go('easy'), 7.5, 11, 'Easy, hands off, down a 40 % chute');
  assert.ok(go('normal') > 17 && go('expert') > 17);
});

// ---------------------------------------------------------------------------------------------
// Levels
// ---------------------------------------------------------------------------------------------

test('each level is at least as strict as the one before it', () => {
  for (let i = 1; i < DIFFICULTIES.length; i++) {
    const a = RIDE_TUNING[DIFFICULTIES[i - 1]];
    const b = RIDE_TUNING[DIFFICULTIES[i]];
    for (const stab of [1, 1.6, 2.2]) {
      const lim = (t: RideTuning, drop: boolean): number => (t.landHardBase + stab * t.landHardStab) * (drop ? 1 + t.landDropEase : 1);
      assert.ok(lim(b, false) <= lim(a, false), 'jump landing limit');
      assert.ok(lim(b, true) <= lim(a, true), 'drop landing limit');
      assert.ok(lim(b, false) * b.landHeavyFrom <= lim(a, false) * a.landHeavyFrom, 'heavy landing threshold');
      assert.ok(lim(b, false) * b.landSoft <= lim(a, false) * a.landSoft, 'free landing threshold');
    }
    assert.ok(b.landScrub >= a.landScrub && b.landHeavyLoss >= a.landHeavyLoss);
    assert.ok(b.landNoseDown <= a.landNoseDown && b.landNoseUp <= a.landNoseUp && b.landSideways <= a.landSideways);
    assert.ok(b.roughGrip <= a.roughGrip && b.lostBeyond <= a.lostBeyond && b.lostAfter <= a.lostAfter && b.lostNoTrail <= a.lostNoTrail);
    assert.ok(b.obstacleCrash <= a.obstacleCrash);
    for (const off of [0.5, 1, 2, 4, 8]) assert.ok(b.roughDrag * Math.min(off, b.roughReach) >= a.roughDrag * Math.min(off, a.roughReach), `rough drag at ${off} m`);
    assert.ok(b.gripScale <= a.gripScale && b.slipHold <= a.slipHold && b.washAngle <= a.washAngle && b.overAsk >= a.overAsk);
    assert.ok(b.brakeLock <= a.brakeLock && b.steepBack <= a.steepBack && (a.brakeHelp || !b.brakeHelp));
    assert.ok(b.jumpTrim <= a.jumpTrim && b.chuteBrake <= a.chuteBrake && b.cornerTrim <= a.cornerTrim);
    // Rocks and roots on the tread bite at least as hard, knock at least as far, stop the wheel sooner.
    assert.ok(b.rockBite >= a.rockBite && b.rockKnock >= a.rockKnock && b.rockStop <= a.rockStop, 'rocks and roots');
  }
  assert.deepEqual([RIDE_TUNING.expert.rockBite, RIDE_TUNING.expert.rockKnock], [1, 1]);
  assert.ok(RIDE_TUNING.easy.rockStop >= 50, 'a rock never stops the front wheel dead on Easy');
  // Expert is the real thing: no aids and no extra grip. Normal has no aids either.
  const x = RIDE_TUNING.expert;
  assert.deepEqual([x.gripScale, x.slipHold, x.jumpTrim, x.chuteBrake, x.cornerTrim, x.brakeHelp, x.steepBack], [1, 1, 0, 0, 0, false, 0]);
  assert.deepEqual([RIDE_TUNING.normal.jumpTrim, RIDE_TUNING.normal.chuteBrake, RIDE_TUNING.normal.cornerTrim, RIDE_TUNING.normal.brakeHelp], [0, 0, 0, false]);
  assert.ok(RIDE_TUNING.easy.jumpTrim > 0 && RIDE_TUNING.easy.chuteBrake > 0 && RIDE_TUNING.easy.cornerTrim > 0 && RIDE_TUNING.easy.brakeHelp);
});

test('helpers: unknown levels are Easy, a run counts for its level and every easier one, medal times never tighten', () => {
  assert.equal(cleanDifficulty('expert'), 'expert');
  for (const bad of [undefined, null, 3, 'EXPERT', 'hard', {}, []]) assert.equal(cleanDifficulty(bad), 'easy');
  assert.deepEqual(levelsCoveredBy('easy'), ['easy']);
  assert.deepEqual(levelsCoveredBy('expert'), ['easy', 'normal', 'expert']);
  const m = { gold: 55, silver: 61, bronze: 73 };
  assert.equal(medalTimesFor(m, 'easy'), m);
  let prev = m;
  for (const d of DIFFICULTIES.slice(1)) {
    const t = medalTimesFor(m, d);
    assert.ok(t.gold >= prev.gold && t.silver >= prev.silver && t.bronze >= prev.bronze);
    assert.ok(t.gold < t.silver && t.silver < t.bronze);
    prev = t;
  }
  for (const d of DIFFICULTIES) {
    assert.ok(MEDAL_SCALE[d] >= 1);
    assert.ok(DIFFICULTY_BLURB[d].length > 20 && DIFFICULTY_BLURB[d].length < 130, `${d} blurb fits the picker`);
  }
});

// ---------------------------------------------------------------------------------------------
// The nine built-in trails
// ---------------------------------------------------------------------------------------------
// SKIPPED until phase 2 rebuilds the trails. They were laid out for a bike that pedalled to 13-17 m/s
// on 4-7 % grades; under the hill-driven physics a bike coasts them at 4-8 m/s, so their jumps are
// cased and their medal times are out of reach. Un-skip (and re-tune the numbers) once each trail
// has real grades and jumps sized with the trail tools.
const PHASE2 = 'needs the rebuilt trails (phase 2): the old trails are too flat for hill-driven speed';

const worlds = new Map<string, WorldData>();
const worldOf = (zone: string): WorldData => {
  let w = worlds.get(zone);
  if (!w) worlds.set(zone, (w = buildWorld(zone as never)));
  return w;
};

test('every built-in trail can be ridden clean on Expert and Normal when speed is judged', () => {
  for (const z of ZONES) {
    for (const level of ['normal', 'expert'] as const) {
      const r = rideTrail(worldOf(z.id), HARDTAIL, level, { policy: 'judged' });
      assert.ok(r.finished, `${z.id} ${level}: did not finish`);
      assert.deepEqual(r.crashes.map((c) => c.reason), [], `${z.id} ${level}: crashed`);
    }
  }
});

test('every built-in trail can be finished on Easy by a rider who never touches the brakes', () => {
  for (const z of ZONES) {
    const r = rideTrail(worldOf(z.id), HARDTAIL, 'easy', { policy: 'coast' });
    assert.ok(r.finished, `${z.id}: did not finish`);
    assert.ok(r.crashes.length <= 2, `${z.id}: ${r.crashes.length} crashes (${r.crashes.map((c) => c.reason).join(', ')})`);
  }
});

test('coasting in off the brakes lands the jumps; dragging the brakes cases them, the fastest bike goes long', () => {
  for (const zone of ['honey_run', 'slate_works']) {
    // The rolling rider (off the brakes except where a corner or technical piece needs them): what jumps are sized for.
    const coast = rideTrail(worldOf(zone), HARDTAIL, 'expert', rollingOpts(worldOf(zone) as unknown as SimWorld));
    const jumps = coast.airs.filter((a) => !a.fromHop && a.airTime > 0.5);
    assert.ok(jumps.length >= 3, `${zone}: has jumps`);
    // A big drop lands about as hard as its face is tall, so a touch of "heavy" on a drop is allowed; a crash or a real heavy landing is not.
    assert.ok(jumps.filter((a) => !a.crash && (a.heavy ?? 0) < 0.25).length >= jumps.length * 0.8, `${zone}: the rolling rider lands most jumps in the sweet spot`);
    const slow = rideTrail(worldOf(zone), HARDTAIL, 'expert', { policy: 'judged', speedCap: 7 });
    // Too slow costs either hard landings (cased jumps) or, on a green trail built to be rolled slowly, the medals.
    const cased = slow.airs.filter((a) => a.into > 4).length + slow.crashes.length;
    assert.ok(cased >= 2 || slow.time > getZoneMeta(zone as never).medals.bronze, `${zone}: too slow is punished (cased ${cased}, ${slow.time.toFixed(1)} s)`);
    const fast = rideTrail(worldOf(zone), DOWNHILL, 'expert', { policy: 'coast', pump: true });
    assert.ok(fast.heavyLandings.length + fast.crashes.length >= 1, `${zone}: the fastest bike, pumped, has to brake somewhere`);
  }
});

test('riding beside the trail is forgiven on Easy, slow on Normal and ends the run on Expert', () => {
  const on = rideTrail(worldOf('honey_run'), HARDTAIL, 'easy', { policy: 'judged' });
  const easy = rideTrail(worldOf('honey_run'), HARDTAIL, 'easy', { policy: 'judged', lat: 7 });
  const normal = rideTrail(worldOf('honey_run'), HARDTAIL, 'normal', { policy: 'judged', lat: 7 });
  const expert = rideTrail(worldOf('honey_run'), HARDTAIL, 'expert', { policy: 'judged', lat: 7 });
  assert.ok(easy.time < on.time * 1.35, 'easy loses a little');
  assert.ok(normal.time > easy.time * 1.2, 'normal is much slower in the rough');
  assert.ok(expert.crashes.some((c) => c.reason === 'Left the trail'), 'expert loses the trail');
  assert.ok(rideTrail(worldOf('honey_run'), HARDTAIL, 'normal', { policy: 'judged', lat: 10 }).crashes.some((c) => c.reason === 'Left the trail'));
  assert.ok(!rideTrail(worldOf('honey_run'), HARDTAIL, 'easy', { policy: 'judged', lat: 10 }).crashes.some((c) => c.reason === 'Left the trail'));
});

test('Slate Works by level: flat out down the straight line, the slate stops the front wheel on Expert; Easy never throws the rider', () => {
  const w = worldOf('slate_works');
  const flat = (level: Difficulty) => rideTrail(w, HARDTAIL, level, { policy: 'pedal', line: 'straight', sampleEvery: 0 });
  const expert = flat('expert');
  assert.ok(expert.crashes.some((c) => c.reason === 'Front wheel stopped dead'), `Expert: ${expert.crashes.map((c) => c.reason).join(', ') || 'no crash'}`);
  const easy = flat('easy');
  assert.ok(easy.finished && easy.crashes.length === 0, `Easy: ${easy.crashes.map((c) => c.reason).join(', ')}`);
  // At the speed the rock gardens are built for, the straight line rides but costs time: line choice matters.
  const straight = rideTrail(w, HARDTAIL, 'expert', { policy: 'judged', line: 'straight', sampleEvery: 0 });
  const clean = rideTrail(w, HARDTAIL, 'expert', { policy: 'judged', sampleEvery: 0 });
  assert.equal(straight.crashes.length, 0, `judged, straight: ${straight.crashes.map((c) => c.reason).join(', ')}`);
  assert.ok(straight.time > clean.time + 1, `the straight line ${straight.time.toFixed(1)} s against the clean line ${clean.time.toFixed(1)} s`);
  assert.ok(straight.edges.reduce((a, e) => a + e.loss, 0) > 3 * clean.edges.reduce((a, e) => a + e.loss, 0), 'the rocks cost the straight line speed');
});

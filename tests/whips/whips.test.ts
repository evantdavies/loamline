// Whips take time. A whip is thrown with the hips (lean) and the bars (steer) the same way, is bigger
// set up on the lip, builds through the first half of the flight, peaks near the top and has to be
// brought back before touchdown; how far it goes depends on the air time. A 360 is pump + lean.
// These tests fly a synthetic jump (tests/whips/jump.ts) at 0.4, 0.8, 1.2 and 1.8 s of air.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WHIP_MAX, WHIP_SCORE_BIG, WHIP_SCORE_MIN, styleSideways, tabletopScores, whipFromAirRoll, whipPoints, whipReach, whipRoll } from '../../src/bike/whipStyle';
import { DIFFICULTIES, RIDE_TUNING } from '../../src/physics/Difficulty';
import { BIKES } from '../../src/data/bikes';
import { fly, jumpFor, type Control, type Flight } from './jump';

const AIRS = [0.4, 0.8, 1.2, 1.8];
const deg = (r: number): string => `${((r * 180) / Math.PI).toFixed(1)}°`;

/** Lean pressed a moment before the lip (the set-up) and held for `share` of the flight. */
const leanFor = (share: number): Control => (t, air) => ({ lean: t < air * share ? 1 : 0 });
/** The same, with the bars turned the same way (`bars` = 1) or against it (-1) once in the air. */
const barsFor = (share: number, bars = 1, barsShare = share): Control => (t, air) => ({ lean: t < air * share ? 1 : 0, steer: t >= 0 && t < air * barsShare ? bars : 0 });
const HELD: Control = () => ({ lean: 1 });
const HELD_BARS: Control = (t) => ({ lean: 1, steer: t >= 0 ? 1 : 0 });
const dt = 1 / 60;
/** How fast InputManager eases an arrow key in (per second). */
const LEAN_RATE = 20;
/** A key as InputManager reads it: on from `t0` to `t1`, easing in at `rate` per second. */
const key = (t: number, t0: number, t1: number, rate: number): number => (t < t0 || t >= t1 ? 0 : Math.min(1, (t - t0 + dt) * rate));
/** The steer keys ease in more slowly and are shaped (InputManager). */
const steerKey = (t: number, t0: number, t1: number): number => {
  const x = key(t, t0, t1, 2.85);
  return 0.36 * x + 0.64 * x * x;
};
/** Seconds from take-off until the whip first passes `angle`. */
const timeTo = (f: Flight, angle: number): number => f.samples.find((s) => Math.abs(s.whip) >= angle)?.t ?? Infinity;
const PRE = 0.2; // seconds of lean before take-off

const flown = new Map<string, Flight>();
const flight = (air: number, level: (typeof DIFFICULTIES)[number], name: string, control: Control, pre = PRE): Flight => {
  const key = `${air}/${level}/${name}`;
  let f = flown.get(key);
  if (!f) {
    flown.set(key, (f = fly(jumpFor(air), level, control, pre)));
  }
  return f;
};

test('the synthetic jump gives the air times asked for, and lands clean hands-off', () => {
  for (const air of AIRS) {
    const j = jumpFor(air);
    assert.ok(Math.abs(j.airTime - air) < 0.08, `wanted ${air} s of air, the jump gives ${j.airTime.toFixed(2)} s`);
    const f = flight(air, 'expert', 'hands-off', () => ({}), 0);
    assert.equal(f.crash, null, `${air} s hands-off: ${f.crash}`);
    assert.ok(Math.abs(f.peak) < 0.05, `${air} s hands-off: the bike stays straight (${deg(f.peak)})`);
    if (air >= 0.8) assert.notEqual(f.landing, 'sketchy', `${air} s hands-off landing`);
    console.log(`  ${air} s jump: ${j.airTime.toFixed(2)} s of air at ${j.speed.toFixed(1)} m/s run-in, hands-off landing ${f.landing}`);
  }
});

test('the angle is small 0.1 s after take-off whatever the input', () => {
  for (const air of AIRS) {
    const f = flight(air, 'expert', 'held', HELD);
    const early = Math.max(...f.samples.filter((s) => s.t <= 0.1 + 1e-6).map((s) => Math.abs(s.whip)));
    assert.ok(early < 0.175, `${air} s air: ${deg(early)} at 0.1 s (lean held from before the lip)`);
    console.log(`  ${air} s air: ${deg(early)} at 0.1 s`);
  }
});

test('the whip builds through the first half and peaks in the middle third', () => {
  for (const air of AIRS) {
    const f = flight(air, 'expert', 'half', leanFor(0.5));
    const at = f.peakAt / f.airTime;
    assert.ok(at > 1 / 3 && at < 2 / 3, `${air} s air: peak at ${at.toFixed(2)} of the flight`);
    // Still building at a quarter of the way: no snap to the target.
    const held = flight(air, 'expert', 'held', HELD);
    const angleAt = (share: number): number => Math.abs(held.samples[Math.min(held.samples.length - 1, Math.round(share * held.samples.length))].whip);
    if (air >= 0.8) {
      assert.ok(angleAt(0.125) < 0.4 * angleAt(0.5), `${air} s air: ${deg(angleAt(0.125))} an eighth in, ${deg(angleAt(0.5))} at half`);
      assert.ok(angleAt(0.25) < 0.75 * angleAt(0.5), `${air} s air: ${deg(angleAt(0.25))} at a quarter, ${deg(angleAt(0.5))} at half`);
    }
    console.log(`  ${air} s air: peak ${deg(Math.abs(f.peak))} at ${at.toFixed(2)} of the flight; held, a quarter in: ${deg(angleAt(0.25))}`);
    // The bars make it quicker, not a snap.
    if (air >= 0.8) {
      const b = flight(air, 'expert', 'bars', barsFor(0.5));
      const bat = b.peakAt / b.airTime;
      assert.ok(bat > 1 / 3 && bat < 2 / 3, `${air} s with the bars: peak at ${bat.toFixed(2)} of the flight`);
      const hb = flight(air, 'expert', 'held-bars', HELD_BARS);
      const bAt = (share: number): number => Math.abs(hb.samples[Math.min(hb.samples.length - 1, Math.round(share * hb.samples.length))].whip);
      assert.ok(bAt(0.125) < 0.5 * bAt(0.5), `${air} s with the bars: ${deg(bAt(0.125))} an eighth in, ${deg(bAt(0.5))} at half`);
    }
  }
});

test('the peak grows with air time, and only a long flight gets the bike fully sideways', () => {
  const peaks = AIRS.map((air) => Math.abs(flight(air, 'expert', 'half', leanFor(0.5)).peak));
  for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i] > peaks[i - 1] + 0.1, `${AIRS[i]} s (${deg(peaks[i])}) should beat ${AIRS[i - 1]} s (${deg(peaks[i - 1])})`);
  assert.ok(peaks[0] < 0.26, `a 0.4 s hop is a wiggle, not a whip: ${deg(peaks[0])}`);
  assert.ok(peaks[1] < 0.75, `0.8 s of air is a modest whip: ${deg(peaks[1])}`);
  assert.ok(peaks[3] > 1.4 && peaks[3] <= WHIP_MAX * 1.03, `1.8 s of air goes fully sideways: ${deg(peaks[3])}`);
});

test('released by mid-flight, the bike is back within landing tolerance and the landing is clean', () => {
  for (const air of AIRS) {
    for (const level of DIFFICULTIES) {
      const f = flight(air, level, 'half', leanFor(0.5));
      const side = styleSideways(f.endWhip, f.endTabletop);
      assert.equal(f.crash, null, `${air} s, ${level}: crashed (${f.crash})`);
      assert.ok(side < RIDE_TUNING[level].landSideways * 0.5, `${air} s, ${level}: still ${deg(f.endWhip)} sideways at touchdown`);
      if (air >= 0.8) assert.notEqual(f.landing, 'sketchy', `${air} s, ${level}: landing was sketchy`);
    }
  }
});

test('held to the ground on a long flight, the bike lands sideways and that is a crash', () => {
  for (const level of DIFFICULTIES) {
    const bars = flight(1.8, level, 'held-bars', HELD_BARS);
    assert.equal(bars.crash, 'Landed sideways', `1.8 s with the bars held, ${level}`);
    const f = flight(1.8, level, 'held', HELD);
    const side = styleSideways(f.endWhip, f.endTabletop);
    assert.ok(side > RIDE_TUNING[level].landSideways, `1.8 s, ${level}: ${deg(f.endWhip)} at touchdown is inside the tolerance`);
    assert.equal(f.crash, 'Landed sideways', `1.8 s, ${level}`);
    console.log(`  1.8 s held, ${level}: ${deg(f.endWhip)} at touchdown -> ${f.crash}`);
  }
  // On the levels with no reflex the same goes for a 1.2 s flight.
  for (const level of ['normal', 'expert'] as const) {
    const f = flight(1.2, level, 'held', HELD);
    assert.ok(styleSideways(f.endWhip, f.endTabletop) > RIDE_TUNING[level].landSideways, `1.2 s, ${level}: ${deg(f.endWhip)} at touchdown`);
    assert.equal(f.crash, 'Landed sideways', `1.2 s, ${level}`);
  }
});

test('released late, the bike is only part of the way back', () => {
  const half = flight(1.2, 'expert', 'half', leanFor(0.5));
  const late = flight(1.2, 'expert', 'late', leanFor(0.8));
  assert.ok(Math.abs(late.endWhip) > Math.abs(half.endWhip) + 0.2, `late ${deg(late.endWhip)} vs in time ${deg(half.endWhip)}`);
  assert.ok(late.crash !== null || late.landing === 'sketchy', `a 1.2 s whip let go at 80 % should not land clean (${late.landing})`);
});

test('a whip is scored by its peak, and only once it is landed clean', () => {
  const big = flight(1.8, 'expert', 'half', leanFor(0.5));
  assert.deepEqual(big.tricksInAir, [], 'nothing is awarded in the air');
  assert.ok(big.tricks.includes('WHIP') && big.tricks.includes('90° WHIP'), `1.8 s: got [${big.tricks}]`);
  assert.ok(Math.abs(big.peak) >= WHIP_SCORE_BIG);

  const mid = flight(1.2, 'expert', 'half', leanFor(0.5));
  assert.deepEqual(mid.tricksInAir, []);
  assert.ok(mid.tricks.includes('WHIP') && !mid.tricks.includes('90° WHIP'), `1.2 s: got [${mid.tricks}]`);

  const hop = flight(0.4, 'expert', 'half', leanFor(0.5));
  assert.ok(!hop.tricks.includes('WHIP'), 'a hop is not a whip');

  const held = flight(1.8, 'expert', 'held', HELD);
  assert.ok(!held.tricks.includes('WHIP'), 'a whip that is crashed scores nothing');
});

test('setting it up on the lip beats throwing it in the air, but one thrown in the air is still a whip', () => {
  for (const air of [1.2, 1.8]) {
    const setUp = flight(air, 'expert', 'half', leanFor(0.5));
    const inAir = flight(air, 'expert', 'air-only', (t, a) => ({ lean: t > 0.15 && t < a * 0.5 ? 1 : 0 }), 0);
    assert.ok(Math.abs(inAir.peak) < Math.abs(setUp.peak) * 0.85, `${air} s: in the air only ${deg(inAir.peak)}; set up on the lip ${deg(setUp.peak)}`);
    assert.ok(Math.abs(inAir.peak) > Math.abs(setUp.peak) * 0.55, `${air} s: a whip thrown in the air is still a whip: ${deg(inAir.peak)} against ${deg(setUp.peak)} set up`);
    assert.equal(inAir.crash, null);
    assert.ok(inAir.tricks.includes('WHIP'), `${air} s, thrown in the air: [${inAir.tricks}]`);
    console.log(`  ${air} s: set up on the lip ${deg(setUp.peak)}, thrown 0.15 s into the air ${deg(inAir.peak)}`);
  }
  // Late in a long air: smaller again, but it still goes.
  const late = flight(1.8, 'expert', 'air-late', (t, a) => ({ lean: t > 0.3 && t < a * 0.5 ? 1 : 0 }), 0);
  assert.ok(Math.abs(late.peak) > WHIP_SCORE_MIN && late.tricks.includes('WHIP'), `1.8 s, thrown 0.3 s in: ${deg(late.peak)} [${late.tricks}]`);
});

test('the bars turned into the whip take it further and quicker; turned against it, straighter', () => {
  for (const air of [0.8, 1.2]) {
    const hips = flight(air, 'expert', 'half', leanFor(0.5));
    const bars = flight(air, 'expert', 'bars', barsFor(0.5));
    const against = flight(air, 'expert', 'against', barsFor(0.5, -1));
    assert.ok(Math.abs(bars.peak) > Math.abs(hips.peak) * 1.12, `${air} s: with the bars ${deg(bars.peak)}, hips alone ${deg(hips.peak)}`);
    // Quicker: the bars get to most of what the hips alone reach sooner.
    const most = Math.abs(hips.peak) * 0.8;
    assert.ok(timeTo(bars, most) < timeTo(hips, most) - 0.05, `${air} s: ${deg(most)} reached at ${timeTo(bars, most).toFixed(2)} s with the bars, ${timeTo(hips, most).toFixed(2)} s without`);
    assert.ok(Math.abs(against.peak) < Math.abs(hips.peak) * 0.5, `${air} s: bars against ${deg(against.peak)}, hips alone ${deg(hips.peak)}`);
    // Thrown and let go by the top, it still comes back for a clean landing.
    for (const level of DIFFICULTIES) {
      const f = level === 'expert' ? bars : flight(air, level, 'bars', barsFor(0.5));
      assert.equal(f.crash, null, `${air} s with the bars, ${level}: ${f.crash}`);
      assert.ok(styleSideways(f.endWhip, f.endTabletop) < RIDE_TUNING[level].landSideways * 0.5, `${air} s with the bars, ${level}: ${deg(f.endWhip)} at touchdown`);
    }
    assert.notEqual(bars.landing, 'sketchy', `${air} s with the bars`);
    assert.ok(bars.tricks.includes('WHIP'), `${air} s with the bars: [${bars.tricks}]`);
    console.log(`  ${air} s: hips alone ${deg(hips.peak)}, bars into it ${deg(bars.peak)} (${deg(most)} at ${timeTo(hips, most).toFixed(2)} s -> ${timeTo(bars, most).toFixed(2)} s), bars against ${deg(against.peak)}`);
  }
  // Keyboard-shaped bars (A eases in) thrown with the lean in the air: still further than the hips alone.
  const kbHips = flight(1.2, 'expert', 'kb-hips', (t, a) => ({ lean: key(t, 0.15, a * 0.5, LEAN_RATE) }), 0);
  const kbBars = flight(1.2, 'expert', 'kb-bars', (t, a) => ({ lean: key(t, 0.15, a * 0.5, LEAN_RATE), steer: steerKey(t, 0.15, a * 0.5) }), 0);
  assert.ok(Math.abs(kbBars.peak) > Math.abs(kbHips.peak) * 1.12, `keys in the air: A + ← ${deg(kbBars.peak)}, ← alone ${deg(kbHips.peak)}`);
  // Let go of the lean, the bars turned back against the whip pull it straight sooner.
  const plain = flight(1.2, 'expert', 'late', leanFor(0.8));
  const pulled = flight(1.2, 'expert', 'late-pulled', (t, a) => ({ lean: t < a * 0.8 ? 1 : 0, steer: t >= a * 0.8 ? -1 : 0 }));
  assert.ok(Math.abs(pulled.endWhip) < Math.abs(plain.endWhip) - 0.08, `let go late: ${deg(plain.endWhip)} at touchdown, ${deg(pulled.endWhip)} with the bars pulled back`);
});

test('the bars alone in the air turn the front wheel, and do not whip', () => {
  const f = flight(1.2, 'expert', 'bars-only', (t) => ({ steer: t >= 0 ? 1 : 0 }), 0);
  const mid = f.samples[Math.round(f.samples.length / 2)];
  assert.ok(mid.steer > 0.5, `bars turned ${deg(mid.steer)} in mid-air`);
  assert.ok(Math.abs(f.peak) < 0.02, `no whip from the bars alone: ${deg(f.peak)}`);
  assert.equal(f.crash, null);
});

test('steering and leaning the same way in the air is a whip, never a spin', () => {
  for (const air of [1.2, 1.8]) {
    // Pressed together in the air and held to the top, keys and stick both.
    const keys = flight(air, 'expert', 'kb-A+left', (t, a) => ({ lean: key(t, 0.05, a * 0.5, LEAN_RATE), steer: steerKey(t, 0.05, a * 0.5) }), 0);
    const stick = flight(air, 'expert', 'bars', barsFor(0.5));
    for (const f of [keys, stick]) {
      assert.ok(f.samples.every((s) => Math.abs(s.spin) < 1e-6), `${air} s: the bike spun (${deg(Math.max(...f.samples.map((s) => Math.abs(s.spin))))})`);
      assert.ok(!f.tricks.some((n) => /^(360|720|1080)$/.test(n)), `${air} s: [${f.tricks}]`);
      assert.ok(f.tricks.includes('WHIP'), `${air} s: [${f.tricks}] peak ${deg(f.peak)}`);
    }
  }
  // Held hard over to the ground it is still a whip: one that lands sideways.
  const held = flight(1.8, 'expert', 'held-bars', HELD_BARS);
  assert.ok(held.samples.every((s) => Math.abs(s.spin) < 1e-6));
  assert.equal(held.crash, 'Landed sideways');
});

test('pump and lean in the air spin a 360, at the old pace', () => {
  const agility = BIKES[0].agility;
  for (const dir of [1, -1]) {
    const f = flight(1.8, 'expert', `spin${dir}`, (t, a) => ({ lean: key(t, 0.05, a * 0.3, LEAN_RATE) * dir, pump: t > 0.05 && t < a * 0.3 }), 0);
    assert.ok(f.tricks.includes('360'), `Shift + ${dir > 0 ? '←' : '→'}: [${f.tricks}] (${f.crash ?? f.landing})`);
    assert.equal(f.crash, null);
    assert.ok(Math.abs(f.peak) < 0.05, `no whip with pump held: ${deg(f.peak)}`);
    // Spin starts once both are held, turns at 9.4 rad/s times the bike's agility and eases into the last of the turn.
    const on = f.samples.filter((s) => Math.abs(s.spin) > 1e-6);
    const took = on[on.length - 1].t - on[0].t;
    const ideal = (2 * Math.PI) / (9.4 * agility);
    assert.ok(took > ideal * 0.95 && took < ideal * 1.4, `the turn took ${took.toFixed(2)} s (pure rate ${ideal.toFixed(2)} s)`);
    assert.ok(Math.sign(on[Math.floor(on.length / 2)].spin) === dir, 'spins the way of the lean');
    if (dir > 0) console.log(`  Shift + ←: 360 in ${took.toFixed(2)} s, started ${on[0].t.toFixed(2)} s after take-off`);
  }
  // Pump let go mid-spin with the lean still held: the spin finishes, and no whip is kicked the wrong way.
  const letGo = flight(1.8, 'expert', 'spin-letgo', (t, a) => ({ lean: key(t, 0.05, a * 0.45, LEAN_RATE), pump: t > 0.05 && t < 0.3 }), 0);
  assert.ok(letGo.tricks.includes('360'), `[${letGo.tricks}]`);
  assert.ok(Math.min(...letGo.samples.map((x) => x.whip)) > -0.02, `whipped the wrong way: ${deg(Math.min(...letGo.samples.map((x) => x.whip)))}`);
  // Not enough air for a full turn: no spin starts (and no whip either while pump is held).
  const short = flight(0.8, 'expert', 'spin-short', (t, a) => ({ lean: key(t, 0.05, a, LEAN_RATE), pump: t > 0.05 }), 0);
  assert.ok(short.samples.every((s) => Math.abs(s.spin) < 1e-6) && Math.abs(short.peak) < 0.05);
});

test('a whip answers the key within a couple of frames', () => {
  // Lean pressed 0.3 s into a 1.2 s air, nothing set up, as the arrow key reads (it eases in at LEAN_RATE).
  const press = 0.3;
  const f = flight(1.2, 'expert', 'press', (t, a) => ({ lean: key(t, press, a * 0.55, LEAN_RATE) }), 0);
  const after = (n: number) => f.samples.find((s) => s.t > press + n * dt - 1e-6)!;
  const before = f.samples.find((s) => s.t > press - 1e-6)!;
  assert.ok(Math.abs(before.whip) < 1e-3, 'straight before the press');
  assert.ok(after(2).whip > 0.03, `two frames after the press: ${deg(after(2).whip)}`);
  assert.ok(after(4).whip > 0.08, `four frames after the press: ${deg(after(4).whip)}`);
  // The bike starts laying over with it.
  assert.ok(after(4).roll < before.roll - 0.03, `roll ${deg(before.roll)} -> ${deg(after(4).roll)}`);
  console.log(`  pressed in the air: ${deg(after(1).whip)}, ${deg(after(2).whip)}, ${deg(after(4).whip)} after 1, 2, 4 frames`);
  // Pressed again the other way to bring it back, it is the legs' pull: no kick the wrong way.
  const back = flight(1.2, 'expert', 'press-back', (t, a) => ({ lean: t < a * 0.45 ? 1 : t < a * 0.6 ? -1 : 0 }));
  const at = back.samples.findIndex((s) => s.t >= back.airTime * 0.45);
  assert.ok(back.samples[at + 1].whip > back.samples[at].whip - 0.03, 'no snap back');
});

test('yaw and roll go together', () => {
  const f = flight(1.2, 'expert', 'half', leanFor(0.5));
  const top = f.samples.reduce((a, b) => (Math.abs(b.whip) > Math.abs(a.whip) ? b : a));
  assert.ok(top.whip > 0.9 && top.roll < -0.7, `at the peak: yaw ${deg(top.whip)}, roll ${deg(top.roll)}`);
  const last = f.samples[f.samples.length - 1];
  assert.ok(Math.abs(last.roll) < 0.25, `the bike is stood back up by touchdown: roll ${deg(last.roll)}`);
  // The roll that goes with an angle can be turned back into the angle (riders rebuilt from roll alone).
  for (const a of [0.5, 0.9, 1.3, -1.1]) assert.ok(Math.abs(whipFromAirRoll(whipRoll(a, Math.sign(a))) - a) < 0.2, `round trip at ${a}`);
  assert.equal(whipFromAirRoll(0.1), 0);
  assert.equal(whipFromAirRoll(-0.2), 0);
});

test('how far a flight can go: a wiggle on a hop, sideways only with real air', () => {
  assert.ok(whipReach(0.25) < 0.05);
  assert.ok(whipReach(0.4) < 0.15);
  assert.ok(whipReach(0.8) > 0.35 && whipReach(0.8) < 0.7);
  assert.ok(whipReach(1.2) > 1.0 && whipReach(1.2) < WHIP_MAX);
  assert.equal(whipReach(1.8), WHIP_MAX);
  let last = 0;
  for (let t = 0; t <= 3; t += 0.05) {
    const r = whipReach(t);
    assert.ok(r >= last);
    last = r;
  }
});

test('a tabletop takes time too, is scored on landing, and held to the ground is a crash', () => {
  const j = jumpFor(1.2);
  const ok = fly(j, 'expert', (t, air) => ({ tabletop: t > 0.05 && t < air * 0.55 }));
  const early = ok.samples.find((s) => s.t >= 0.15)!;
  assert.ok(early.tabletop < 0.2, `0.15 s in: ${early.tabletop.toFixed(2)}`);
  assert.ok(Math.max(...ok.samples.map((s) => s.tabletop)) > 0.85, 'gets laid flat');
  assert.ok(ok.endTabletop < 0.15, `stood back up: ${ok.endTabletop.toFixed(2)}`);
  assert.deepEqual(ok.tricksInAir, []);
  assert.ok(ok.tricks.includes('TABLETOP'), `got [${ok.tricks}] (${ok.crash ?? ok.landing})`);

  const held = fly(j, 'expert', (t) => ({ tabletop: t > 0.05 }));
  assert.equal(held.crash, 'Landed sideways');
  assert.ok(!held.tricks.includes('TABLETOP'));
});

test('a whip only scores once it is brought back: held out and put down crossed up is not a whip', () => {
  assert.equal(whipPoints(WHIP_SCORE_MIN - 0.01, 0), 0, 'too small to be a whip');
  assert.ok(whipPoints(0.6, 0.05) > 0, 'out to 34 degrees and back');
  assert.equal(whipPoints(0.6, 0.45), 0, 'out to 34 degrees and landed at 26');
  assert.ok(whipPoints(1.5, 0.3) > whipPoints(0.6, 0), 'a bigger whip is worth more');
  assert.ok(tabletopScores(0.9, 0.1) && !tabletopScores(0.9, 0.5) && !tabletopScores(0.6, 0));
  // On a medium jump the same air either scores (let go by the top) or lands crossed up (held).
  const done = flight(0.8, 'expert', 'half', leanFor(0.5));
  const held = flight(0.8, 'expert', 'held', HELD);
  assert.ok(done.tricks.includes('WHIP'), `0.8 s, let go at half: [${done.tricks}] peak ${deg(done.peak)}`);
  assert.ok(!held.tricks.includes('WHIP'), `0.8 s, held: [${held.tricks}] (${held.crash ?? held.landing} at ${deg(held.endWhip)})`);
  assert.ok(held.crash !== null || held.landing === 'sketchy', `0.8 s held lands ${held.landing} at ${deg(held.endWhip)}`);
  console.log(`  0.8 s: let go at half ${deg(done.peak)} -> [${done.tricks}]; held ${deg(held.endWhip)} at touchdown -> ${held.crash ?? held.landing}`);
});

test('a wheel brushing the lip on the way off is still the same jump, and the same whip', (t) => {
  // A short transition into a straight ramp, ridden downhill: the bike leaves a little before the
  // top and its rear wheel touches the lip again (as on the trail builder's tables).
  const kicker = jumpFor(0.8, { speed: 10.5, lip: 0.36, lipLen: 1.4, grade: 0.14, ramp: 3.2 });
  const f = fly(kicker, 'expert', leanFor(0.5), PRE);
  const smooth = flight(0.8, 'expert', 'half', leanFor(0.5));
  const at = f.samples.findIndex((s, i) => i > 0 && s.airTime < f.samples[i - 1].airTime);
  if (at < 0) t.diagnostic('this lip no longer brushes; only the size of the whip is checked');
  else {
    // The swing does not start again from straight after the touch.
    const before = Math.abs(f.samples[at - 1].whip);
    const after = f.samples.slice(at, at + 20).map((s) => Math.abs(s.whip));
    assert.ok(Math.min(...after) >= before - 0.01, `whip ${deg(before)} before the brush, down to ${deg(Math.min(...after))} after`);
  }
  assert.equal(f.crash, null);
  assert.ok(Math.abs(f.peak) > 0.75 * Math.abs(smooth.peak), `with a brush ${deg(f.peak)}, off a smooth lip ${deg(smooth.peak)}`);
  console.log(`  0.8 s off a kicker${at >= 0 ? ` (brushed at ${f.samples[at].t.toFixed(2)} s)` : ''}: ${deg(f.peak)}; smooth lip ${deg(smooth.peak)}`);
});

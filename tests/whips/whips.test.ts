// Whips take time. A whip is set up on the lip, builds through the first half of the flight, peaks
// near the top and has to be brought back before touchdown; how far it goes depends on the air
// time. These tests fly a synthetic jump (tests/whips/jump.ts) at 0.4, 0.8, 1.2 and 1.8 s of air.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WHIP_MAX, WHIP_SCORE_BIG, WHIP_SCORE_MIN, styleSideways, tabletopScores, whipFromAirRoll, whipPoints, whipReach, whipRoll } from '../../src/bike/whipStyle';
import { DIFFICULTIES, RIDE_TUNING } from '../../src/physics/Difficulty';
import { fly, jumpFor, type Control, type Flight } from './jump';

const AIRS = [0.4, 0.8, 1.2, 1.8];
const deg = (r: number): string => `${((r * 180) / Math.PI).toFixed(1)}°`;

/** Lean pressed a moment before the lip (the set-up) and held for `share` of the flight. */
const leanFor = (share: number): Control => (t, air) => ({ lean: t < air * share ? 1 : 0 });
const HELD: Control = () => ({ lean: 1 });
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

test('setting it up on the lip beats throwing it late in the air', () => {
  const setUp = flight(1.8, 'expert', 'half', leanFor(0.5));
  const inAir = flight(1.8, 'expert', 'air-only', (t, air) => ({ lean: t > 0.3 && t < air * 0.5 ? 1 : 0 }), 0);
  assert.ok(Math.abs(inAir.peak) < Math.abs(setUp.peak) * 0.75, `in the air only: ${deg(inAir.peak)}; set up on the lip: ${deg(setUp.peak)}`);
  console.log(`  1.8 s: set up on the lip ${deg(setUp.peak)}, thrown 0.3 s into the air ${deg(inAir.peak)}`);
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

// Tampered runs fail, each with the right code: a changed time, inflated input, forged snapshots, a
// rewind that goes forward, a cut-out segment, the wrong trail / build / level / bike, damaged bytes,
// an old trail of the day, another condition. Plus the drift tolerance: honest last-bit noise passes.
import '../../src/verify/detmath'; // first: the game's deterministic Math
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { BikePhysics } from '../../src/physics/BikePhysics';
import { crc32 } from '../../src/share/codec';
import { dailyZoneId } from '../../src/world/TrailGen';
import { INPUT_BYTES } from '../../src/verify/input';
import { decodeProof, encodeProof, MAX_PROOF_STEPS, type DecodedProof, type ProofEvent, type ProofSnapshot } from '../../src/verify/proof';
import { boardCondition } from '../../src/verify/rules';
import { placeRider, rewindPoint, rewindSpeedAt, SNAPSHOT_EVERY } from '../../src/verify/runCore';
import { DRIFT_TOLERANCE, verifyRun, type VerifyCode } from '../../src/verify/verify';
import { ride, worlds, type RideResult } from './ride';

const DAY = 86_400_000;
const noop = (): void => undefined;
const layout = new BikePhysics(getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 }), {
  onHop: noop,
  onLanding: noop,
  onPumpBoost: noop,
  onTrick: noop,
  onManualComplete: noop,
  onStoppieComplete: noop,
  onCrash: noop,
});
const NAMES = layout.stateLayout();
const KINDS = layout.stateKinds();
const slot = (name: string): number => {
  const i = NAMES.indexOf(name);
  assert.ok(i >= 0, name);
  return i;
};

let base: RideResult | null = null;
function honest(): RideResult {
  base ??= ride('honey_run');
  assert.ok(base.finished && base.bytes);
  return base;
}

async function decoded(bytes: Uint8Array): Promise<DecodedProof> {
  const p = await decodeProof(bytes);
  assert.ok(p, 'decodes');
  return p!;
}

const clone = (p: DecodedProof): DecodedProof => ({
  ...p,
  meta: { ...p.meta, upgrades: { ...p.meta.upgrades } },
  inputs: p.inputs.slice(),
  events: p.events.map((e) => ({ ...e })),
  snapshots: p.snapshots.map((s) => ({ step: s.step, state: s.state.slice() })),
});

const encode = (p: DecodedProof): Uint8Array => encodeProof(p.meta, p.inputs, p.events, p.snapshots);

async function expectFail(bytes: Uint8Array, code: VerifyCode, why: string, nowMs?: number): Promise<string> {
  const v = await verifyRun(bytes, { worldCache: worlds, nowMs });
  assert.equal(v.ok, false, `${why}: should fail`);
  if (v.ok) return '';
  assert.equal(v.code, code, `${why}: ${v.code} ${v.reason}`);
  return v.reason;
}

test('the untampered base run verifies, and re-encoding it changes nothing', async () => {
  const r = honest();
  const v = await verifyRun(encode(await decoded(r.bytes!)), { worldCache: worlds });
  assert.ok(v.ok && v.timeCs === r.timeCs && v.maxDrift === 0);
});

test('a changed claimed time fails (mismatch)', async () => {
  const p = clone(await decoded(honest().bytes!));
  p.meta.goStep += 120; // claim the gate a second later: a second off the time
  await expectFail(encode(p), 'mismatch', 'later GO');
  const q = clone(await decoded(honest().bytes!));
  q.meta.goStep -= 1;
  await expectFail(encode(q), 'mismatch', 'one step earlier GO');
});

test('an inflated input fails: out of range (format), or more throttle than ridden (mismatch)', async () => {
  const p = clone(await decoded(honest().bytes!));
  p.inputs[5000 * INPUT_BYTES + 3] = 255; // steer +128/127
  await expectFail(encode(p), 'format', 'steer out of range');
  const q = clone(await decoded(honest().bytes!));
  let n = 0;
  for (let k = 4000; k < 4600; k++) {
    if (q.inputs[k * INPUT_BYTES] < 255) n++;
    q.inputs[k * INPUT_BYTES] = 255; // full throttle for 5 s
  }
  assert.ok(n > 0);
  await expectFail(encode(q), 'mismatch', 'throttle');
  const r = clone(await decoded(honest().bytes!));
  r.inputs[1 * INPUT_BYTES + 6] |= 64; // an unknown button
  await expectFail(encode(r), 'format', 'unknown button');
});

test('a forged snapshot fails: +0.3 m/s, or 0.5 m further on (mismatch)', async () => {
  const p = clone(await decoded(honest().bytes!));
  const i = 6;
  p.snapshots[i].state[slot('state.speed')] += 0.3;
  const why = await expectFail(encode(p), 'mismatch', 'speed');
  assert.match(why, new RegExp(`step ${p.snapshots[i].step}\\b`));
  const q = clone(await decoded(honest().bytes!));
  const st = q.snapshots[i].state;
  const yaw = st[slot('state.yaw')];
  st[slot('state.x')] += 0.5 * Math.sin(yaw);
  st[slot('state.z')] += 0.5 * Math.cos(yaw);
  await expectFail(encode(q), 'mismatch', 'position');
  // Flags too: un-crash, or another pivot mode.
  const c = clone(await decoded(honest().bytes!));
  c.snapshots[3].state[slot('state.crashed')] = 1;
  await expectFail(encode(c), 'mismatch', 'crashed flag');
  const m = clone(await decoded(honest().bytes!));
  m.snapshots[3].state[slot('mode')] += 1e-6; // a string code nudged inside the number tolerance
  await expectFail(encode(m), 'mismatch', 'mode code');
});

test('an extra forward teleport fails (mismatch)', async () => {
  // A "rewind" that actually puts the rider 40 m ahead, recorded like any rewind.
  let done = false;
  const r = ride('honey_run', {
    onFrame: ({ run, world, physics, rec }) => {
      if (done || run.elapsed < 30) return;
      done = true;
      const s = physics.state.trailS + 40;
      const v = rewindSpeedAt(world, s);
      placeRider(physics, world, s, v, 0);
      rec.rewind(run, s, v);
    },
  });
  assert.ok(r.finished && r.bytes && r.timeCs < honest().timeCs);
  const why = await expectFail(r.bytes!, 'mismatch', 'forward rewind');
  assert.match(why, /ahead/);
  // A rewind to a legal point, but faster than the restart rule.
  let fast = false;
  const f = ride('honey_run', {
    onFrame: ({ run, world, physics, rec }) => {
      if (fast || run.elapsed < 30) return;
      fast = true;
      const pt = rewindPoint(world, run.lastSafeS);
      placeRider(physics, world, pt.s, pt.v + 4, 0);
      rec.rewind(run, pt.s, pt.v + 4);
    },
  });
  assert.match(await expectFail(f.bytes!, 'mismatch', 'fast rewind'), /too fast/);
  // A rewind whose snapshot shows the rider somewhere else than the rewind says.
  const p = clone(await decoded(ride('honey_run', { rewindsAt: [20] }).bytes!));
  const e = p.events[0];
  const sn = p.snapshots.find((s) => s.step === e.step)!;
  sn.state[slot('state.speed')] += 2;
  await expectFail(encode(p), 'mismatch', 'rewind snapshot');
});

test('a dropped segment fails (mismatch)', async () => {
  const p = clone(await decoded(honest().bytes!));
  const a = SNAPSHOT_EVERY * 12; // cut 2 s out of the middle, snapshots renumbered to fit
  assert.ok(p.meta.goStep < a && p.meta.finishStep > a + 2 * SNAPSHOT_EVERY);
  const cut = SNAPSHOT_EVERY;
  const inputs = new Uint8Array((p.meta.steps - cut) * INPUT_BYTES);
  inputs.set(p.inputs.subarray(0, a * INPUT_BYTES));
  inputs.set(p.inputs.subarray((a + cut) * INPUT_BYTES), a * INPUT_BYTES);
  const snaps: ProofSnapshot[] = p.snapshots.filter((s) => s.step !== a).map((s) => ({ step: s.step > a ? s.step - cut : s.step, state: s.state }));
  const events: ProofEvent[] = p.events.map((e) => ({ ...e, step: e.step > a ? e.step - cut : e.step }));
  const meta = { ...p.meta, steps: p.meta.steps - cut, finishStep: p.meta.finishStep - cut };
  const why = await expectFail(encodeProof(meta, inputs, events, snaps), 'mismatch', 'cut');
  assert.match(why, new RegExp(`step ${a}\\b`));
  // Just a missing snapshot: out of schedule.
  const q = clone(await decoded(honest().bytes!));
  q.snapshots.splice(4, 1);
  await expectFail(encode(q), 'format', 'missing snapshot');
});

test('wrong signature (trail), rules hash (rules), level or bike (mismatch)', async () => {
  const p = clone(await decoded(honest().bytes!));
  p.meta.sig = 'abc123';
  await expectFail(encode(p), 'trail', 'sig');
  const q = clone(await decoded(honest().bytes!));
  q.meta.rules = 'deadbeefdeadbeef';
  await expectFail(encode(q), 'rules', 'rules');
  const l = clone(await decoded(honest().bytes!));
  l.meta.level = 'expert';
  await expectFail(encode(l), 'mismatch', 'level');
  const b = clone(await decoded(honest().bytes!));
  b.meta.bikeId = BIKES[3].id;
  await expectFail(encode(b), 'mismatch', 'bike');
  const u = clone(await decoded(honest().bytes!));
  u.meta.upgrades = { ...u.meta.upgrades, tires: 3 };
  await expectFail(encode(u), 'mismatch', 'upgrades');
  const x = clone(await decoded(honest().bytes!));
  x.meta.bikeId = 'rocket_sled';
  await expectFail(encode(x), 'format', 'unknown bike');
});

test('truncated, garbage and damaged bytes fail (format); oversized ones (limits); nothing throws', async () => {
  const bytes = honest().bytes!;
  await expectFail(bytes.subarray(0, bytes.length - 9), 'format', 'truncated');
  await expectFail(bytes.subarray(0, bytes.length >> 1), 'format', 'half');
  await expectFail(new Uint8Array(0), 'format', 'empty');
  await expectFail(new Uint8Array([3, 0, 0]), 'format', 'tiny');
  let x = 99;
  const rnd = (): number => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 16) & 255;
  for (let n = 0; n < 20; n++) await expectFail(Uint8Array.from({ length: 50 + n * 997 }, rnd), 'format', 'garbage');
  await expectFail(new Uint8Array(2 * 1024 * 1024 + 1), 'limits', 'too big');
  const v = await verifyRun('not bytes' as unknown as Uint8Array);
  assert.equal(v.ok, false);
  // Damaged compressed bytes: the checksum or the inflate catches every one.
  for (let n = 0; n < 60; n++) {
    const b = bytes.slice();
    const i = 1 + (rnd() * 997 + n * 131) % (b.length - 1);
    b[i] ^= 1 << (n & 7);
    const r = await verifyRun(b, { worldCache: worlds });
    assert.equal(r.ok, false, `flip at ${i}`);
  }
  // Damage under a valid checksum (a forger can recompute it): decoding is strict, the re-run does
  // the rest; nothing throws and nothing gets a different time.
  const p = await decoded(bytes);
  const raw = encodeProof(p.meta, p.inputs, p.events, p.snapshots, { compress: false });
  for (let n = 0; n < 80; n++) {
    const b = raw.slice();
    const i = 1 + ((rnd() << 8) | rnd()) % (b.length - 5);
    b[i] = rnd();
    const len = b.length - 4;
    const c = crc32(b.subarray(1, len));
    b[len] = c & 255;
    b[len + 1] = (c >>> 8) & 255;
    b[len + 2] = (c >>> 16) & 255;
    b[len + 3] = (c >>> 24) & 255;
    const r = await verifyRun(b, { worldCache: worlds });
    if (r.ok) assert.equal(r.timeCs, honest().timeCs, `byte ${i} changed the time`);
  }
  // Over 30 minutes of steps.
  const long = clone(p);
  long.meta.steps = long.meta.finishStep = MAX_PROOF_STEPS + 1;
  await expectFail(encodeProof(long.meta, new Uint8Array(0), [], [], { compress: false }), 'limits', '31 minutes');
});

test('a trail of the day from last week is not eligible; another condition on a built-in trail neither', async () => {
  const day = Date.UTC(2026, 11, 9, 15);
  const id = dailyZoneId(day);
  const r = ride(id, { cond: boardCondition(id), maxS: 900 });
  assert.ok(r.finished);
  const ok = await verifyRun(r.bytes!, { worldCache: worlds, nowMs: day + DAY / 2 });
  assert.ok(ok.ok, ok.ok ? '' : ok.reason);
  await expectFail(r.bytes!, 'ineligible', 'last week', day + 7 * DAY);
  const wet = ride('honey_run', { cond: '120000' });
  assert.ok(wet.finished);
  await expectFail(wet.bytes!, 'ineligible', 'wet built-in trail');
  // The daily in another condition than its own.
  const p = clone(await decoded(r.bytes!));
  p.meta.cond = '100000' === p.meta.cond ? '110000' : '100000';
  await expectFail(encode(p), 'ineligible', 'daily in another condition', day);
});

test('drift tolerance: every snapshot nudged by 1e-12 still verifies; beyond the tolerance fails', async () => {
  const p = clone(await decoded(honest().bytes!));
  let nudged = 0;
  for (const s of p.snapshots) {
    for (let i = 0; i < s.state.length; i++) {
      if (KINDS[i] !== 0 || Number.isInteger(s.state[i])) continue;
      s.state[i] *= 1 + (i % 2 ? 1e-12 : -1e-12);
      nudged++;
    }
  }
  assert.ok(nudged > 1000);
  const v = await verifyRun(encode(p), { worldCache: worlds });
  assert.ok(v.ok, v.ok ? '' : v.reason);
  if (v.ok) {
    assert.equal(v.timeCs, honest().timeCs);
    // (The physics grows a nudge about a thousandfold over a 2 s segment: 1e-12 arrives as ~1e-9.)
    assert.ok(v.maxDrift > 0 && v.maxDrift < DRIFT_TOLERANCE / 10, `maxDrift ${v.maxDrift}`);
    console.log(`  1e-12 nudges: max drift at the next snapshot ${v.maxDrift.toExponential(2)}`);
  }
  const q = clone(await decoded(honest().bytes!));
  q.snapshots[2].state[slot('state.vx')] *= 1 + DRIFT_TOLERANCE * 3;
  await expectFail(encode(q), 'mismatch', 'beyond tolerance');
});

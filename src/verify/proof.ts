/**
 * Run proofs: everything the server needs to re-run a solo run and time it itself.
 * Pure: no DOM, no three.js. The only platform call is `DecompressionStream('deflate-raw')`.
 *
 * A proof is attacker-controlled. `decodeProof` never throws, checks every field and enforces the
 * limits (at most 30 minutes of steps, 2 MB); what it returns is well-formed, not true: that is the
 * verifier's job (src/verify/verify.ts).
 *
 * Wire format, version 1 (integers are LEB128 varints unless noted):
 *   byte 0      (version << 1) | compressed
 *   payload     body + CRC-32 of the body (4 bytes LE); deflate-raw'd when compressed = 1
 *   body        rules hash, zone id, trail signature, condition (each len + ASCII), level (1 byte:
 *               0 easy, 1 normal, 2 expert), bike id (len + ASCII), upgrades (1 byte: four 2-bit
 *               levels - 1, as in src/share/codec.ts), steps, GO step, finish step, state length
 *               (numbers per snapshot),
 *               inputs: run count, then per run a byte saying which of the 7 input bytes change from
 *                 the previous run (bit i = byte i), those bytes, and the run length;
 *               events: count, then per event the step, a kind byte (1 = rewind), s and v (float64 LE);
 *               snapshots: count, then per snapshot the step and the state (float64 LE each).
 * Inputs are src/verify/input.ts's seven bytes per step. A snapshot at step k is the physics state
 * (BikePhysics.saveState) after k steps and after any events at k, before step k + 1.
 */
import type { BikeUpgrades } from '../types';
import { crc32 } from '../share/codec';
import { deflateRawSync } from './deflate';
import { INPUT_BYTES, inputBytesValid } from './input';
import { isBoardLevel, type BoardLevel } from './rules';
import { STEP_HZ } from './runCore';

export const PROOF_VERSION = 1;
/** Longest run a proof may hold: 30 minutes of steps. */
export const MAX_PROOF_STEPS = 30 * 60 * STEP_HZ;
/** Largest proof accepted, as sent (and as inflated). */
export const MAX_PROOF_BYTES = 2 * 1024 * 1024;
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const MAX_EVENTS = 4000;
const MAX_STATE = 1024;
const MAX_STR = 1024;
const ID_CHARS = /^[\x21-\x7e]+$/;

export interface ProofMeta {
  /** RULES_HASH of the build that recorded it. */
  rules: string;
  zoneId: string;
  /** `Trail.signature()` of the trail as ridden. */
  sig: string;
  /** Condition code ridden in. */
  cond: string;
  level: BoardLevel;
  bikeId: string;
  upgrades: BikeUpgrades;
  /** Steps from the spawn to the start gate, and to the finish. Time = (finishStep - goStep) / 120. */
  goStep: number;
  finishStep: number;
  /** Steps recorded (equals finishStep: a proof ends at the finish). */
  steps: number;
}

/** A rewind: the rider was put back at `s` along the trail, rolling at `v`, before step `step` + 1. */
export interface ProofEvent {
  step: number;
  kind: 'rewind';
  s: number;
  v: number;
}

export interface ProofSnapshot {
  step: number;
  state: Float64Array;
}

export interface DecodedProof {
  meta: ProofMeta;
  /** INPUT_BYTES per step, `meta.steps` steps. */
  inputs: Uint8Array;
  events: ProofEvent[];
  snapshots: ProofSnapshot[];
  /** Numbers per snapshot. */
  stateLength: number;
  compressed: boolean;
}

const LEVELS: BoardLevel[] = ['easy', 'normal', 'expert'];

class Bad extends Error {
  constructor(
    message: string,
    public readonly limits = false
  ) {
    super(message);
  }
}

class ByteOut {
  public buf = new Uint8Array(4096);
  public pos = 0;
  private room(n: number): void {
    if (this.pos + n <= this.buf.length) return;
    let size = this.buf.length * 2;
    while (size < this.pos + n) size *= 2;
    const b = new Uint8Array(size);
    b.set(this.buf.subarray(0, this.pos));
    this.buf = b;
  }
  u8(v: number): void {
    this.room(1);
    this.buf[this.pos++] = v & 255;
  }
  varint(v: number): void {
    let x = Math.max(0, Math.floor(v));
    this.room(8);
    while (x >= 128) {
      this.buf[this.pos++] = (x % 128) | 128;
      x = Math.floor(x / 128);
    }
    this.buf[this.pos++] = x;
  }
  str(s: string): void {
    this.varint(s.length);
    this.room(s.length);
    for (let i = 0; i < s.length; i++) this.buf[this.pos++] = s.charCodeAt(i) & 127;
  }
  f64(v: number): void {
    this.room(8);
    new DataView(this.buf.buffer, this.buf.byteOffset + this.pos, 8).setFloat64(0, v, true);
    this.pos += 8;
  }
  f64s(a: Float64Array): void {
    this.room(a.length * 8);
    const dv = new DataView(this.buf.buffer, this.buf.byteOffset + this.pos, a.length * 8);
    for (let i = 0; i < a.length; i++) dv.setFloat64(i * 8, a[i], true);
    this.pos += a.length * 8;
  }
  bytes(): Uint8Array {
    return this.buf.slice(0, this.pos);
  }
}

class ByteIn {
  private pos = 0;
  private dv: DataView;
  constructor(private b: Uint8Array) {
    this.dv = new DataView(b.buffer, b.byteOffset, b.length);
  }
  get left(): number {
    return this.b.length - this.pos;
  }
  u8(): number {
    if (this.pos >= this.b.length) throw new Bad('truncated');
    return this.b[this.pos++];
  }
  varint(max: number): number {
    let v = 0;
    let mul = 1;
    for (let i = 0; i < 8; i++) {
      const c = this.u8();
      v += (c & 127) * mul;
      if (!(c & 128)) {
        if (v > max) throw new Bad('number out of range', max === MAX_PROOF_STEPS);
        return v;
      }
      mul *= 128;
    }
    throw new Bad('varint');
  }
  str(maxLen: number): string {
    const n = this.varint(maxLen);
    if (n > this.left) throw new Bad('truncated');
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(this.b[this.pos++]);
    return s;
  }
  f64(): number {
    if (this.left < 8) throw new Bad('truncated');
    const v = this.dv.getFloat64(this.pos, true);
    this.pos += 8;
    return v;
  }
  f64s(n: number): Float64Array {
    if (this.left < n * 8) throw new Bad('truncated');
    const a = new Float64Array(n);
    for (let i = 0; i < n; i++) a[i] = this.dv.getFloat64(this.pos + i * 8, true);
    this.pos += n * 8;
    return a;
  }
  slice(n: number): Uint8Array {
    if (this.left < n) throw new Bad('truncated');
    const s = this.b.subarray(this.pos, this.pos + n);
    this.pos += n;
    return s;
  }
}

/** Write a proof's body (no checksum, no header). Throws on input the game could not have made. */
function packBody(meta: ProofMeta, inputs: Uint8Array, events: readonly ProofEvent[], snapshots: readonly ProofSnapshot[], stateLength: number): Uint8Array {
  const o = new ByteOut();
  for (const s of [meta.rules, meta.zoneId, meta.sig, meta.cond, meta.bikeId]) {
    if (typeof s !== 'string' || s.length > MAX_STR || (s && !ID_CHARS.test(s))) throw new Error('bad proof string');
  }
  o.str(meta.rules);
  o.str(meta.zoneId);
  o.str(meta.sig);
  o.str(meta.cond);
  o.u8(Math.max(0, LEVELS.indexOf(meta.level)));
  o.str(meta.bikeId);
  const lvl = (v: number): number => Math.min(3, Math.max(1, Math.round(Number.isFinite(v) ? v : 1))) - 1;
  const u = meta.upgrades;
  o.u8(lvl(u.fork) | (lvl(u.shock) << 2) | (lvl(u.tires) << 4) | (lvl(u.brakes) << 6));
  o.varint(meta.steps);
  o.varint(meta.goStep);
  o.varint(meta.finishStep);
  o.varint(stateLength);

  // Inputs: runs of identical steps, each written as the bytes that changed.
  const steps = meta.steps;
  const runs: number[] = []; // start step of each run
  for (let k = 0; k < steps; k++) {
    if (k === 0) {
      runs.push(0);
      continue;
    }
    const a = (k - 1) * INPUT_BYTES;
    const b = k * INPUT_BYTES;
    for (let j = 0; j < INPUT_BYTES; j++) {
      if (inputs[a + j] !== inputs[b + j]) {
        runs.push(k);
        break;
      }
    }
  }
  o.varint(runs.length);
  for (let r = 0; r < runs.length; r++) {
    const k = runs[r];
    const end = r + 1 < runs.length ? runs[r + 1] : steps;
    let mask = 0;
    for (let j = 0; j < INPUT_BYTES; j++) if (k === 0 || inputs[(k - 1) * INPUT_BYTES + j] !== inputs[k * INPUT_BYTES + j]) mask |= 1 << j;
    o.u8(mask);
    for (let j = 0; j < INPUT_BYTES; j++) if (mask & (1 << j)) o.u8(inputs[k * INPUT_BYTES + j]);
    o.varint(end - k);
  }

  o.varint(events.length);
  for (const e of events) {
    o.varint(e.step);
    o.u8(1);
    o.f64(e.s);
    o.f64(e.v);
  }
  o.varint(snapshots.length);
  for (const sn of snapshots) {
    if (sn.state.length !== stateLength) throw new Error('bad snapshot');
    o.varint(sn.step);
    o.f64s(sn.state);
  }
  return o.bytes();
}

/**
 * Encode a proof: compact binary, deflate-raw'd (src/verify/deflate.ts) when that makes it smaller.
 * `inputs` holds INPUT_BYTES per step for `meta.steps` steps. Throws on input the game could not have made.
 */
export function encodeProof(
  meta: ProofMeta,
  inputs: Uint8Array,
  events: readonly ProofEvent[],
  snapshots: readonly ProofSnapshot[],
  opts: { compress?: boolean } = {}
): Uint8Array {
  const stateLength = snapshots.length ? snapshots[0].state.length : 0;
  const raw = packBody(meta, inputs, events, snapshots, stateLength);
  const body = new Uint8Array(raw.length + 4);
  body.set(raw);
  const crc = crc32(raw);
  body[raw.length] = crc & 255;
  body[raw.length + 1] = (crc >>> 8) & 255;
  body[raw.length + 2] = (crc >>> 16) & 255;
  body[raw.length + 3] = (crc >>> 24) & 255;
  let payload: Uint8Array = body;
  let flag = 0;
  if (opts.compress !== false) {
    const z = deflateRawSync(body);
    if (z.length < body.length) {
      payload = z;
      flag = 1;
    }
  }
  const out = new Uint8Array(payload.length + 1);
  out[0] = (PROOF_VERSION << 1) | flag;
  out.set(payload, 1);
  return out;
}

async function inflate(data: Uint8Array, limit: number): Promise<Uint8Array | null> {
  try {
    if (typeof DecompressionStream !== 'function') return null;
    const stream = new DecompressionStream('deflate-raw');
    const writer = stream.writable.getWriter();
    writer.write(new Uint8Array(data)).catch(() => undefined);
    writer.close().catch(() => undefined);
    const reader = stream.readable.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > limit) {
        reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
    const out = new Uint8Array(total);
    let o = 0;
    for (const c of chunks) {
      out.set(c, o);
      o += c.length;
    }
    return out;
  } catch {
    return null;
  }
}

export type ProofDecodeResult = { ok: true; proof: DecodedProof } | { ok: false; code: 'format' | 'limits'; reason: string };

/** Decode with a reason when it fails. Never throws. */
export async function decodeProofResult(bytes: unknown): Promise<ProofDecodeResult> {
  const fail = (reason: string, code: 'format' | 'limits' = 'format'): ProofDecodeResult => ({ ok: false, code, reason });
  try {
    if (!(bytes instanceof Uint8Array)) return fail('not bytes');
    if (bytes.length > MAX_PROOF_BYTES) return fail('proof too large', 'limits');
    if (bytes.length < 8) return fail('too short');
    const version = bytes[0] >> 1;
    if (version !== PROOF_VERSION) return fail('unknown version');
    const compressed = (bytes[0] & 1) === 1;
    let body: Uint8Array = bytes.subarray(1);
    if (compressed) {
      const raw = await inflate(body, MAX_BODY_BYTES);
      if (!raw) return fail('inflate');
      body = raw;
    }
    if (body.length < 8) return fail('too short');
    const len = body.length - 4;
    const want = (body[len] | (body[len + 1] << 8) | (body[len + 2] << 16) | (body[len + 3] << 24)) >>> 0;
    if (crc32(body.subarray(0, len)) !== want) return fail('checksum');
    return { ok: true, proof: unpackBody(body.subarray(0, len), compressed) };
  } catch (err) {
    if (err instanceof Bad) return fail(err.message, err.limits ? 'limits' : 'format');
    return fail('exception');
  }
}

/** Decode and check a proof's form. Never throws; null for anything malformed or over the limits. */
export async function decodeProof(bytes: Uint8Array): Promise<DecodedProof | null> {
  const r = await decodeProofResult(bytes);
  return r.ok ? r.proof : null;
}

function unpackBody(b: Uint8Array, compressed: boolean): DecodedProof {
  const r = new ByteIn(b);
  const id = (s: string, empty = false): string => {
    if (!(empty && s === '') && !ID_CHARS.test(s)) throw new Bad('bad string');
    return s;
  };
  const rules = id(r.str(64));
  const zoneId = id(r.str(MAX_STR));
  const sig = id(r.str(32), true);
  const cond = id(r.str(32));
  const lv = r.u8();
  const level = LEVELS[lv];
  if (!isBoardLevel(level)) throw new Bad('bad level');
  const bikeId = id(r.str(32));
  const ub = r.u8();
  const upgrades: BikeUpgrades = { fork: (ub & 3) + 1, shock: ((ub >> 2) & 3) + 1, tires: ((ub >> 4) & 3) + 1, brakes: ((ub >> 6) & 3) + 1 };
  if (upgrades.fork > 3 || upgrades.shock > 3 || upgrades.tires > 3 || upgrades.brakes > 3) throw new Bad('bad upgrades');
  const steps = r.varint(MAX_PROOF_STEPS);
  const goStep = r.varint(MAX_PROOF_STEPS);
  const finishStep = r.varint(MAX_PROOF_STEPS);
  if (!(goStep < finishStep && finishStep === steps)) throw new Bad('bad steps');
  const stateLength = r.varint(MAX_STATE);
  if (stateLength < 1) throw new Bad('bad state length');

  const inputs = new Uint8Array(steps * INPUT_BYTES);
  const nRuns = r.varint(steps);
  let k = 0;
  const cur = new Uint8Array(INPUT_BYTES);
  for (let i = 0; i < nRuns; i++) {
    const mask = r.u8();
    if (mask >= 1 << INPUT_BYTES || (i === 0 && mask !== (1 << INPUT_BYTES) - 1) || (i > 0 && mask === 0)) throw new Bad('bad input run');
    for (let j = 0; j < INPUT_BYTES; j++) if (mask & (1 << j)) cur[j] = r.u8();
    if (!inputBytesValid(cur, 0)) throw new Bad('input out of range');
    const n = r.varint(steps);
    if (n < 1 || k + n > steps) throw new Bad('bad input run');
    for (let s = 0; s < n; s++) inputs.set(cur, (k + s) * INPUT_BYTES);
    k += n;
  }
  if (k !== steps) throw new Bad('inputs do not cover the run');

  const nEvents = r.varint(MAX_EVENTS);
  const events: ProofEvent[] = [];
  let last = 0;
  for (let i = 0; i < nEvents; i++) {
    const step = r.varint(steps);
    if (step < last || step >= steps) throw new Bad('bad event step');
    last = step;
    if (r.u8() !== 1) throw new Bad('unknown event');
    const s = r.f64();
    const v = r.f64();
    if (!Number.isFinite(s) || !Number.isFinite(v)) throw new Bad('bad event');
    events.push({ step, kind: 'rewind', s, v });
  }

  const maxSnaps = Math.floor(steps / 240) + nEvents + 2;
  const nSnaps = r.varint(maxSnaps);
  const snapshots: ProofSnapshot[] = [];
  let prev = -1;
  for (let i = 0; i < nSnaps; i++) {
    const step = r.varint(steps);
    if (step <= prev) throw new Bad('bad snapshot step');
    prev = step;
    const state = r.f64s(stateLength);
    for (let j = 0; j < stateLength; j++) if (!Number.isFinite(state[j])) throw new Bad('bad snapshot');
    snapshots.push({ step, state });
  }
  if (r.left !== 0) throw new Bad('trailing bytes');
  return {
    meta: { rules, zoneId, sig, cond, level, bikeId, upgrades, goStep, finishStep, steps },
    inputs,
    events,
    snapshots,
    stateLength,
    compressed,
  };
}

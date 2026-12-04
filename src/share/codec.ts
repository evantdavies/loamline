/**
 * Ghost links: a whole run packed into a short URL-safe string (`#g=<code>`).
 *
 * Pure: no DOM, no three.js. The only platform call is the optional `CompressionStream` /
 * `DecompressionStream` ('deflate-raw'); a link made without it (format flag 0) decodes anywhere.
 *
 * A link is attacker-controlled. `decodeRun` never throws, and only returns a run when every field
 * passed validation: known version, intact checksum, known trail and bike, sane times, finite
 * positions in range, a cleaned-up rider name. Times are NOT verified: anyone can edit a link and
 * re-encode it. That is fine for racing friends and is said so in the UI.
 *
 * Wire format, version 2 (all integers are LEB128 varints unless noted):
 *   byte 0          (version << 1) | compressed
 *   payload         body + CRC-32 (4 bytes, little-endian), deflate-raw'd when compressed = 1
 *   body            zoneId (len + ASCII), layout signature (4 bytes LE, Trail.signature() as a
 *                   uint32; 0 = unknown), time (centiseconds), score, name (len + UTF-8),
 *                   bikeId (len + ASCII), upgrades (1 byte: four 2-bit levels - 1),
 *                   livery (4 x RGB bytes, 1 pattern byte), date (days since 2024-01-01),
 *                   hz (1 byte), sample count, flag runs (count, then [flag byte, run length]...),
 *                   then a bit stream: six channels (x, y, z, yaw, pitch, roll), each delta coded
 *                   (second-order: predicted from the previous step; angles wrapped), zigzagged and
 *                   bit-packed in blocks of 16 with a 5-bit width per block.
 * Version 1 is the same without the signature; it still decodes, with `sig: ''` (unknown layout),
 * so the game can say the ghost was recorded on an older version of the trail.
 * Version 3 adds the riding condition (len + ASCII, src/world/Conditions.ts) right after the
 * signature. A run in standard conditions is still written as version 2, so standard links stay
 * readable by older pages; versions 1 and 2 decode as standard.
 * Version 4 adds the rider level (1 byte: 1 normal, 2 expert; src/physics/Difficulty.ts) right after
 * the condition. Only a run at Normal or Expert is written as version 4; an Easy run is written
 * exactly as before (version 2 or 3), and versions 1 to 3 decode as Easy.
 *
 * The layout signature is only carried here, never computed: comparing it with the built trail
 * happens when the trail is built anyway (run start), so decoding a link stays cheap.
 */
import { BIKES } from '../data/bikes';
import { isZoneId } from '../data/zones';
import type { BikeUpgrades, LiveryConfig, LiveryPattern, ZoneId } from '../types';
import { decimate, isSampleArray, STRIDE } from './frames';
import { MAX_NAME_CHARS, sanitizeName } from './names';
import { isConditionCode, STANDARD_CODE } from '../world/Conditions';
import { isDifficulty, type Difficulty } from '../physics/Difficulty';

export { MAX_NAME_CHARS, sanitizeName };

/** Newest format version this build reads and writes (3: carries the riding condition, 4: and the rider level). */
export const SHARE_FORMAT_VERSION = 4;
/** Level byte in version 4. Easy is never written (an Easy run is version 2 or 3). */
const LEVEL_BYTES: Difficulty[] = ['easy', 'normal', 'expert'];
/** Oldest format version this build still reads. */
const OLDEST_VERSION = 1;
/** Longest code accepted from a link. A 15-minute run is well under this. */
export const MAX_CODE_CHARS = 60000;

const MAX_BODY_BYTES = 262144;
const MAX_ZONE_BYTES = 1024;
const MAX_NAME_BYTES = 64;
const MAX_BIKE_BYTES = 32;
const MIN_TIME_CS = 100;
const MAX_TIME_S = 3600;
const MAX_SCORE = 100_000_000;
/** Metres per position unit. */
const POS_Q = 0.02;
const XZ_LIMIT = 20000;
const Y_LIMIT = 6000;
/** Steps per full turn for yaw, pitch and roll. */
const ANGLE_STEPS = [2048, 1024, 1024];
const BLOCK = 16;
const MAX_WIDTH = 26;
/** Largest move between two samples (a rewind teleports back up the trail). */
const MAX_STEP_M = 400;
const PATTERNS: LiveryPattern[] = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
const DAY_MS = 86_400_000;
const FIRST_DAY = Math.floor(Date.UTC(2024, 0, 1) / DAY_MS);
/** Runs longer than this are shared at half rate to keep the link short. */
const HALF_RATE_AFTER_S = 120;
const HEX = /^#[0-9a-fA-F]{6}$/;
const ID_CHARS = /^[\x21-\x7e]+$/;

export interface SharedRun {
  zoneId: ZoneId;
  /**
   * Layout fingerprint of the trail the run was recorded on (`Trail.signature()`, base 36), or ''
   * when unknown (old links). A run only matches a trail with the same signature.
   */
  sig: string;
  /** Finish time in seconds (centisecond precision). */
  time: number;
  score: number;
  /** Rider name, already cleaned (see sanitizeName). */
  name: string;
  bikeId: string;
  upgrades: BikeUpgrades;
  livery: LiveryConfig;
  /** When the run was ridden: UTC midnight of that day, in ms. */
  date: number;
  /** Samples per second of `f`. */
  hz: number;
  /** Flat samples, see frames.ts. */
  f: number[];
  /** Riding condition code the run was ridden in; absent or standard = standard. */
  cond?: string;
  /** Rider level the run was ridden at; absent = Easy. */
  level?: Difficulty;
}

/** The format a run is written in: 4 at Normal or Expert, else 3 only when it needs to carry a non-standard condition. */
export function versionFor(run: Pick<SharedRun, 'cond' | 'level'>): number {
  if (isDifficulty(run.level) && run.level !== 'easy') return 4;
  return run.cond && run.cond !== STANDARD_CODE && isConditionCode(run.cond) ? 3 : 2;
}

export type DecodeResult =
  | { ok: true; run: SharedRun; compressed: boolean }
  | { ok: false; error: string; reason: string };

// ---- base64url ----------------------------------------------------------------------------------

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64_REV = (() => {
  const r = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) r[B64.charCodeAt(i)] = i;
  return r;
})();

export function toBase64Url(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const v = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64[v >> 18] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63] + B64[v & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const v = bytes[i] << 16;
    out += B64[v >> 18] + B64[(v >> 12) & 63];
  } else if (rest === 2) {
    const v = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += B64[v >> 18] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63];
  }
  return out;
}

/** Strict decode: returns null for any character outside the alphabet or a non-canonical tail. */
export function fromBase64Url(s: string): Uint8Array | null {
  if (s.length % 4 === 1) return null;
  const n = Math.floor((s.length * 3) / 4);
  const out = new Uint8Array(n);
  let o = 0;
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const v = c < 128 ? B64_REV[c] : -1;
    if (v < 0) return null;
    acc = ((acc << 6) | v) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (acc >> bits) & 255;
    }
  }
  // Leftover bits must be zero, or two different strings would decode to the same bytes.
  if (bits > 0 && (acc & ((1 << bits) - 1)) !== 0) return null;
  return o === n ? out : out.subarray(0, o);
}

// ---- CRC-32 -------------------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ---- byte and bit streams -----------------------------------------------------------------------

class Bad extends Error {}

class ByteOut {
  public b: number[] = [];
  u8(v: number): void {
    this.b.push(v & 255);
  }
  varint(v: number): void {
    let x = Math.max(0, Math.floor(v));
    while (x >= 128) {
      this.b.push((x % 128) | 128);
      x = Math.floor(x / 128);
    }
    this.b.push(x);
  }
  bytes(a: ArrayLike<number>): void {
    for (let i = 0; i < a.length; i++) this.b.push(a[i] & 255);
  }
  str(s: string): void {
    const e = new TextEncoder().encode(s);
    this.varint(e.length);
    this.bytes(e);
  }
}

class ByteIn {
  public pos = 0;
  constructor(private b: Uint8Array) {}
  get left(): number {
    return this.b.length - this.pos;
  }
  u8(): number {
    if (this.pos >= this.b.length) throw new Bad('truncated');
    return this.b[this.pos++];
  }
  varint(): number {
    let v = 0;
    let mul = 1;
    for (let i = 0; i < 7; i++) {
      const x = this.u8();
      v += (x & 127) * mul;
      if (!(x & 128)) {
        // Reject padded encodings (a trailing zero group), so each value has one spelling.
        if (i > 0 && x === 0) throw new Bad('varint');
        return v;
      }
      mul *= 128;
    }
    throw new Bad('varint');
  }
  take(n: number): Uint8Array {
    if (n < 0 || n > this.left) throw new Bad('truncated');
    const out = this.b.subarray(this.pos, this.pos + n);
    this.pos += n;
    return out;
  }
  str(max: number): Uint8Array {
    const n = this.varint();
    if (n > max) throw new Bad('string too long');
    return this.take(n);
  }
}

class BitOut {
  public bytes: number[] = [];
  private cur = 0;
  private n = 0;
  write(v: number, w: number): void {
    for (let i = w - 1; i >= 0; i--) {
      this.cur = (this.cur << 1) | ((v >>> i) & 1);
      if (++this.n === 8) {
        this.bytes.push(this.cur);
        this.cur = 0;
        this.n = 0;
      }
    }
  }
  finish(): number[] {
    if (this.n > 0) this.bytes.push((this.cur << (8 - this.n)) & 255);
    this.cur = 0;
    this.n = 0;
    return this.bytes;
  }
}

class BitIn {
  private pos = 0;
  constructor(private b: Uint8Array) {}
  read(w: number): number {
    let v = 0;
    for (let i = 0; i < w; i++) {
      const byte = this.pos >> 3;
      if (byte >= this.b.length) throw new Bad('truncated bits');
      v = v * 2 + ((this.b[byte] >> (7 - (this.pos & 7))) & 1);
      this.pos++;
    }
    return v;
  }
  /** Only zero padding may follow the last value. */
  done(): boolean {
    const total = this.b.length * 8;
    if (total - this.pos >= 8) return false;
    while (this.pos < total) if (this.read(1) !== 0) return false;
    return true;
  }
}

const zig = (v: number): number => (v >= 0 ? v * 2 : -v * 2 - 1);
const unzig = (u: number): number => (u % 2 === 0 ? u / 2 : -(u + 1) / 2);
const bitLen = (u: number): number => (u === 0 ? 0 : Math.floor(Math.log2(u)) + 1);

function wrapTo(v: number, n: number): number {
  const h = n / 2;
  return ((((v + h) % n) + n) % n) - h;
}

/** Delta order per channel: 2 = predict from the previous step (best for all six on real runs), 1 = from the last value. */
const ORDER = [2, 2, 2, 2, 2, 2];

function writeChannel(bits: BitOut, q: number[], order: number, wrapN: number): void {
  const n = q.length;
  const r: number[] = new Array(n);
  let prevD = 0;
  for (let i = 0; i < n; i++) {
    let d = i === 0 ? q[0] : q[i] - q[i - 1];
    if (wrapN && i > 0) d = wrapTo(d, wrapN);
    let v = d;
    if (order === 2 && i >= 2) {
      v = d - prevD;
      if (wrapN) v = wrapTo(v, wrapN);
    }
    r[i] = zig(v);
    prevD = d;
  }
  for (let i = 0; i < n; i += BLOCK) {
    let max = 0;
    const end = Math.min(n, i + BLOCK);
    for (let k = i; k < end; k++) if (r[k] > max) max = r[k];
    const w = bitLen(max);
    if (w > MAX_WIDTH) throw new Error('value out of range');
    bits.write(w, 5);
    for (let k = i; k < end; k++) bits.write(r[k], w);
  }
}

function readChannel(bits: BitIn, n: number, order: number, wrapN: number): number[] {
  const q: number[] = new Array(n);
  let prevD = 0;
  for (let i = 0; i < n; i += BLOCK) {
    const w = bits.read(5);
    if (w > MAX_WIDTH) throw new Bad('width');
    const end = Math.min(n, i + BLOCK);
    for (let k = i; k < end; k++) {
      const v = unzig(bits.read(w));
      let d = v;
      if (order === 2 && k >= 2) {
        d = v + prevD;
        if (wrapN) d = wrapTo(d, wrapN);
      }
      if (k === 0) {
        if (wrapN && (d < 0 || d >= wrapN)) throw new Bad('angle');
        q[0] = d;
      } else {
        if (wrapN && (d < -wrapN / 2 || d >= wrapN / 2)) throw new Bad('angle step');
        q[k] = wrapN ? (((q[k - 1] + d) % wrapN) + wrapN) % wrapN : q[k - 1] + d;
      }
      prevD = d;
    }
  }
  return q;
}

// ---- pack / unpack ------------------------------------------------------------------------------

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

function hexBytes(hex: string): number[] {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function bytesHex(b: Uint8Array, o: number): string {
  return '#' + [b[o], b[o + 1], b[o + 2]].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Rate actually used for a run of this length. */
function shareRate(time: number, hz: number): { hz: number; step: number } {
  if (hz === 10 && time > HALF_RATE_AFTER_S) return { hz: 5, step: 2 };
  return { hz, step: 1 };
}

/** Serialise a run (body + CRC). Throws on input this game could not have produced. */
export function packRun(run: SharedRun, version: number = versionFor(run)): Uint8Array {
  const zoneBytes = new TextEncoder().encode(run.zoneId);
  if (!ID_CHARS.test(run.zoneId) || zoneBytes.length > MAX_ZONE_BYTES) throw new Error('bad zone id');
  if (!Number.isFinite(run.time) || run.time * 100 < MIN_TIME_CS || run.time > MAX_TIME_S) throw new Error('bad time');
  if (!Number.isInteger(run.hz) || run.hz < 1 || run.hz > 20) throw new Error('bad rate');
  if (!isSampleArray(run.f)) throw new Error('bad samples');
  const bike = BIKES.find((b) => b.id === run.bikeId) ?? BIKES[0];
  const { hz, step } = shareRate(run.time, run.hz);
  const f = step > 1 ? decimate(run.f, step) : run.f;
  const n = f.length / STRIDE;

  const o = new ByteOut();
  o.str(run.zoneId);
  const sigNum = sigToNumber(run.sig);
  if (version >= 2) o.bytes([sigNum & 255, (sigNum >>> 8) & 255, (sigNum >>> 16) & 255, (sigNum >>> 24) & 255]);
  if (version >= 3) o.str(run.cond && isConditionCode(run.cond) ? run.cond : STANDARD_CODE);
  if (version >= 4) o.u8(Math.max(0, LEVEL_BYTES.indexOf(isDifficulty(run.level) ? run.level : 'easy')));
  o.varint(Math.round(run.time * 100));
  o.varint(clamp(Math.round(Number.isFinite(run.score) ? run.score : 0), 0, MAX_SCORE));
  o.str(sanitizeName(run.name) || 'Rider');
  o.str(bike.id);
  const lvl = (v: number): number => clamp(Math.round(Number.isFinite(v) ? v : 1), 1, 3) - 1;
  const u = run.upgrades;
  o.u8(lvl(u.fork) | (lvl(u.shock) << 2) | (lvl(u.tires) << 4) | (lvl(u.brakes) << 6));
  const d = bike.defaultLivery;
  const col = (v: string, def: string): string => (typeof v === 'string' && HEX.test(v) ? v : def);
  const L = run.livery;
  o.bytes(hexBytes(col(L.primaryColor, d.primaryColor)));
  o.bytes(hexBytes(col(L.accentColor, d.accentColor)));
  o.bytes(hexBytes(col(L.forkColor, d.forkColor)));
  o.bytes(hexBytes(col(L.rimColor, d.rimColor)));
  o.u8(Math.max(0, PATTERNS.indexOf(L.pattern)));
  o.varint(Math.max(0, Math.floor((Number.isFinite(run.date) ? run.date : Date.now()) / DAY_MS) - FIRST_DAY));
  o.u8(hz);
  o.varint(n);

  // Flags, run-length coded.
  const runs: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    let fl = f[i * STRIDE + 6] & 7;
    if (fl & 2 && fl & 4) fl &= ~4;
    const last = runs[runs.length - 1];
    if (last && last[0] === fl) last[1]++;
    else runs.push([fl, 1]);
  }
  o.varint(runs.length);
  for (const [fl, len] of runs) {
    o.u8(fl);
    o.varint(len);
  }

  const bits = new BitOut();
  const TAU = Math.PI * 2;
  for (let c = 0; c < 6; c++) {
    const q: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
      const v = f[i * STRIDE + c];
      if (c < 3) {
        const lim = c === 1 ? Y_LIMIT : XZ_LIMIT;
        q[i] = Math.round(clamp(v, -lim, lim) / POS_Q);
      } else {
        const N = ANGLE_STEPS[c - 3];
        q[i] = ((Math.round((v / TAU) * N) % N) + N) % N;
      }
    }
    writeChannel(bits, q, ORDER[c], c < 3 ? 0 : ANGLE_STEPS[c - 3]);
  }
  o.bytes(bits.finish());

  if (o.b.length > MAX_BODY_BYTES) throw new Error('run too long to share');
  const body = new Uint8Array(o.b.length + 4);
  body.set(o.b);
  const crc = crc32(body.subarray(0, o.b.length));
  body[o.b.length] = crc & 255;
  body[o.b.length + 1] = (crc >>> 8) & 255;
  body[o.b.length + 2] = (crc >>> 16) & 255;
  body[o.b.length + 3] = (crc >>> 24) & 255;
  return body;
}

const BAD_LINK = 'This ghost link is damaged or incomplete.';

function fail(reason: string, error = BAD_LINK): DecodeResult {
  return { ok: false, error, reason };
}

/** Parse and validate a body (+ CRC). Never throws. */
/** A signature string as a uint32 (0 = unknown / not a signature). */
function sigToNumber(sig: unknown): number {
  if (typeof sig !== 'string' || !/^[0-9a-z]{1,7}$/.test(sig)) return 0;
  const v = parseInt(sig, 36);
  return Number.isFinite(v) && v > 0 && v <= 0xffffffff ? v >>> 0 : 0;
}

export function unpackRun(body: Uint8Array, now: number = Date.now(), version: number = SHARE_FORMAT_VERSION): DecodeResult {
  try {
    if (body.length < 8 || body.length > MAX_BODY_BYTES + 4) return fail('size');
    const len = body.length - 4;
    const want = (body[len] | (body[len + 1] << 8) | (body[len + 2] << 16) | (body[len + 3] << 24)) >>> 0;
    if (crc32(body.subarray(0, len)) !== want) return fail('checksum');
    const r = new ByteIn(body.subarray(0, len));
    const ascii = (b: Uint8Array): string => String.fromCharCode(...b);

    const zoneId = ascii(r.str(MAX_ZONE_BYTES));
    if (!ID_CHARS.test(zoneId)) return fail('zone chars');
    if (!isZoneId(zoneId)) return fail('unknown zone', 'This ghost is for a trail this version of Loamline cannot build.');
    let sig = '';
    if (version >= 2) {
      const sb = r.take(4);
      const v = (sb[0] | (sb[1] << 8) | (sb[2] << 16) | (sb[3] << 24)) >>> 0;
      sig = v ? v.toString(36) : '';
    }
    let cond = STANDARD_CODE;
    if (version >= 3) {
      cond = ascii(r.str(8));
      if (!isConditionCode(cond)) return fail('condition', 'This ghost was ridden in conditions this version of Loamline does not know. Reload the page to update.');
    }
    let level: Difficulty = 'easy';
    if (version >= 4) {
      const lb = r.u8();
      if (lb >= LEVEL_BYTES.length) return fail('level', 'This ghost was ridden at a rider level this version of Loamline does not know. Reload the page to update.');
      level = LEVEL_BYTES[lb];
    }

    const cs = r.varint();
    if (cs < MIN_TIME_CS || cs > MAX_TIME_S * 100) return fail('time');
    const time = cs / 100;
    const score = r.varint();
    if (score > MAX_SCORE) return fail('score');

    let rawName: string;
    try {
      rawName = new TextDecoder('utf-8', { fatal: true }).decode(r.str(MAX_NAME_BYTES));
    } catch {
      return fail('name utf8');
    }
    const name = sanitizeName(rawName) || 'Rider';

    const bikeId = ascii(r.str(MAX_BIKE_BYTES));
    if (!BIKES.some((b) => b.id === bikeId)) return fail('bike');

    const ub = r.u8();
    const lv = [ub & 3, (ub >> 2) & 3, (ub >> 4) & 3, (ub >> 6) & 3];
    if (lv.some((v) => v > 2)) return fail('upgrades');
    const upgrades: BikeUpgrades = { fork: lv[0] + 1, shock: lv[1] + 1, tires: lv[2] + 1, brakes: lv[3] + 1 };

    const lb = r.take(12);
    const pat = r.u8();
    if (pat >= PATTERNS.length) return fail('pattern');
    const livery: LiveryConfig = {
      primaryColor: bytesHex(lb, 0),
      accentColor: bytesHex(lb, 3),
      forkColor: bytesHex(lb, 6),
      rimColor: bytesHex(lb, 9),
      pattern: PATTERNS[pat],
    };

    const day = r.varint() + FIRST_DAY;
    if (day > Math.floor(now / DAY_MS) + 2) return fail('date');
    const date = day * DAY_MS;

    const hz = r.u8();
    if (hz < 1 || hz > 20) return fail('rate');
    const n = r.varint();
    if (n < 2 || n > MAX_TIME_S * hz + 1) return fail('count');
    if (Math.abs(n - 1 - time * hz) > hz * 1.5) return fail('count vs time');

    const runCount = r.varint();
    if (runCount < 1 || runCount > n) return fail('flag runs');
    const flags = new Uint8Array(n);
    let k = 0;
    for (let i = 0; i < runCount; i++) {
      const fl = r.u8();
      if (fl > 5) return fail('flag value');
      const rl = r.varint();
      if (rl < 1 || k + rl > n) return fail('flag run length');
      flags.fill(fl, k, k + rl);
      k += rl;
    }
    if (k !== n) return fail('flag total');

    const bits = new BitIn(r.take(r.left));
    const chans: number[][] = [];
    for (let c = 0; c < 6; c++) chans.push(readChannel(bits, n, ORDER[c], c < 3 ? 0 : ANGLE_STEPS[c - 3]));
    if (!bits.done()) return fail('trailing data');

    const TAU = Math.PI * 2;
    const f: number[] = new Array(n * STRIDE);
    for (let i = 0; i < n; i++) {
      const x = chans[0][i] * POS_Q;
      const y = chans[1][i] * POS_Q;
      const z = chans[2][i] * POS_Q;
      if (Math.abs(x) > XZ_LIMIT || Math.abs(z) > XZ_LIMIT || Math.abs(y) > Y_LIMIT) return fail('position range');
      const o = i * STRIDE;
      f[o] = Math.round(x * 1000) / 1000;
      f[o + 1] = Math.round(y * 1000) / 1000;
      f[o + 2] = Math.round(z * 1000) / 1000;
      for (let a = 0; a < 3; a++) {
        const N = ANGLE_STEPS[a];
        let ang = (chans[3 + a][i] / N) * TAU;
        if (ang > Math.PI) ang -= TAU;
        f[o + 3 + a] = Math.round(ang * 10000) / 10000;
      }
      f[o + 6] = flags[i];
      if (i > 0) {
        const step = Math.hypot(f[o] - f[o - STRIDE], f[o + 1] - f[o + 1 - STRIDE], f[o + 2] - f[o + 2 - STRIDE]);
        if (step > MAX_STEP_M) return fail('step');
      }
    }

    return {
      ok: true,
      compressed: false,
      run: { zoneId: zoneId as ZoneId, sig, time, score, name, bikeId, upgrades, livery, date, hz, f, cond, ...(level !== 'easy' ? { level } : {}) },
    };
  } catch (err) {
    return fail(err instanceof Bad ? err.message : 'exception');
  }
}

// ---- compression --------------------------------------------------------------------------------

export function canCompress(): boolean {
  try {
    if (typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') return false;
    new CompressionStream('deflate-raw');
    new DecompressionStream('deflate-raw');
    return true;
  } catch {
    return false;
  }
}

async function pump(stream: GenericTransformStream, data: Uint8Array, limit: number): Promise<Uint8Array | null> {
  const writer = (stream.writable as WritableStream<Uint8Array>).getWriter();
  writer.write(data).catch(() => undefined);
  writer.close().catch(() => undefined);
  const reader = (stream.readable as ReadableStream<Uint8Array>).getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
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
  } catch {
    return null;
  }
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

// ---- public API ---------------------------------------------------------------------------------

/** Encode a run as a URL-safe code. Compresses when the browser can and it helps. */
export async function encodeRun(run: SharedRun, opts: { compress?: boolean; version?: number } = {}): Promise<string> {
  const version = opts.version ?? versionFor(run);
  const body = packRun(run, version);
  let payload = body;
  let flag = 0;
  if (opts.compress !== false && canCompress()) {
    const z = await pump(new CompressionStream('deflate-raw'), body, MAX_BODY_BYTES * 2);
    if (z && z.length < body.length) {
      payload = z;
      flag = 1;
    }
  }
  const out = new Uint8Array(payload.length + 1);
  out[0] = (version << 1) | flag;
  out.set(payload, 1);
  return toBase64Url(out);
}

/** Decode and validate a code. Never throws; a bad code gives `{ ok: false }` with a plain message. */
export async function decodeRun(code: unknown, now: number = Date.now()): Promise<DecodeResult> {
  try {
    if (typeof code !== 'string') return fail('not a string');
    const s = code.trim();
    if (s.length < 8) return fail('too short');
    if (s.length > MAX_CODE_CHARS) return fail('too long');
    const bytes = fromBase64Url(s);
    if (!bytes || bytes.length < 2) return fail('base64');
    const version = bytes[0] >> 1;
    const compressed = (bytes[0] & 1) === 1;
    if (version < OLDEST_VERSION || version > SHARE_FORMAT_VERSION) {
      return version > SHARE_FORMAT_VERSION && version < 16
        ? fail('newer version', 'This ghost link was made by a newer version of Loamline. Reload the page to update.')
        : fail('version');
    }
    let body = bytes.subarray(1);
    if (compressed) {
      if (!canCompress()) return fail('no inflate', 'This browser cannot open compressed ghost links.');
      const raw = await pump(new DecompressionStream('deflate-raw'), body, MAX_BODY_BYTES + 4);
      if (!raw) return fail('inflate');
      body = raw;
    }
    const res = unpackRun(body, now, version);
    if (res.ok) res.compressed = compressed;
    return res;
  } catch {
    return fail('exception');
  }
}

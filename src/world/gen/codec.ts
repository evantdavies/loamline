/**
 * Generated-trail ids. Three kinds, in two versions:
 *
 *   gen:2.d20261203            trail of the day (UTC date); options come from the date
 *   gen:2.sK7MQXP.m3x0         seeded: 6-letter seed, then length (s/m/l), difficulty (1-5),
 *                              style (f flow, j jumps, t technical, x mixed), theme (0 auto, 1-9)
 *   gen:2.c310.S43L2A2C...     custom (builder): theme (1-9), width (0-2), hillside (0-2), then the
 *                              packed pieces: a letter each, followed by its parameter digits
 *
 * Version 2 (the realism overhaul: gravity 9.81, speed from the hill) has its own generator and
 * compiler (generator2.ts, compile2.ts) and one more piece letter (H, chute). Version 1 ids are
 * still read and build exactly what they always did, with the old generator and compiler; new ids
 * are always version 2.
 *
 * Parsing never throws: anything malformed, too long or from a newer version reads as null.
 */
import { isPieceKind, isValidPiece, MAX_PIECES, Piece, pieceArity, PIECE_SPECS, TrailHeader, V1_KINDS } from './pieces';

/** Version of the ids this build makes. */
export const GEN_VERSION = 2;
/** Versions this build reads. */
export type GenVersion = 1 | 2;
export const GEN_PREFIX = 'gen:';
export const MAX_GEN_ID_LENGTH = 900;

/** Seed letters: no 0/O or 1/I, so a code can be read out loud. */
export const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const SEED_LEN = 6;

export type TrailLength = 's' | 'm' | 'l';
export type TrailStyle = 'f' | 'j' | 't' | 'x';

export interface GenOptions {
  length: TrailLength;
  difficulty: number; // 1..5
  style: TrailStyle;
  /** 0 = pick from the seed and style, 1..9 = THEME_IDS[theme - 1]. */
  theme: number;
}

export const DEFAULT_OPTIONS: GenOptions = { length: 'm', difficulty: 3, style: 'x', theme: 0 };

export type ParsedGenId = { version: GenVersion } & (
  | { kind: 'daily'; ymd: number; seed: number; options: GenOptions }
  | { kind: 'seeded'; seedCode: string; seed: number; options: GenOptions }
  | { kind: 'custom'; header: TrailHeader; pieces: Piece[] }
);

const LENGTHS: TrailLength[] = ['s', 'm', 'l'];
const STYLES: TrailStyle[] = ['f', 'j', 't', 'x'];

/** Seed letters -> 30-bit integer. */
export function seedFromCode(code: string): number {
  let v = 0;
  for (let i = 0; i < code.length; i++) v = v * 32 + SEED_ALPHABET.indexOf(code[i]);
  return v >>> 0;
}

/** 30-bit integer -> seed letters. */
export function codeFromSeed(seed: number): string {
  let v = Math.floor(Math.abs(seed)) % 2 ** 30;
  let out = '';
  for (let i = 0; i < SEED_LEN; i++) {
    out = SEED_ALPHABET[v % 32] + out;
    v = Math.floor(v / 32);
  }
  return out;
}

/** Day of week (0 = Sunday) for a UTC calendar date, without touching the local time zone. */
function utcWeekday(y: number, m: number, d: number): number {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function validDate(ymd: number): { y: number; m: number; d: number } | null {
  const y = Math.floor(ymd / 10000);
  const m = Math.floor(ymd / 100) % 100;
  const d = ymd % 100;
  if (y < 2024 || y > 2199 || m < 1 || m > 12 || d < 1) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return { y, m, d };
}

/** The daily trail's options: a weekly rhythm of difficulty, a style from the date. */
export function dailyOptions(ymd: number, seed: number): GenOptions {
  const dt = validDate(ymd);
  const wd = dt ? utcWeekday(dt.y, dt.m, dt.d) : 0;
  // Sun..Sat: weekends are a little bigger, Mondays gentle.
  const difficulty = [4, 2, 3, 2, 3, 3, 4][wd];
  const style = STYLES[seed % 4];
  return { length: 'm', difficulty, style, theme: 0 };
}

export function dailySeed(ymd: number): number {
  // Spread consecutive dates far apart.
  let h = Math.imul(ymd ^ 0x5bd1e995, 0x27d4eb2d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x165667b1);
  h ^= h >>> 13;
  // 30 bits, like a seed code, so the day's trail can also be shared as a code.
  return (h >>> 2) >>> 0;
}

export function formatDailyId(ymd: number, version: GenVersion = GEN_VERSION): `gen:${string}` {
  return `gen:${version}.d${ymd}`;
}

export function formatSeededId(seedCode: string, o: GenOptions, version: GenVersion = GEN_VERSION): `gen:${string}` {
  return `gen:${version}.s${seedCode}.${o.length}${o.difficulty}${o.style}${o.theme}`;
}

export function packPieces(pieces: readonly Piece[]): string {
  let s = '';
  for (const p of pieces) {
    const spec = PIECE_SPECS[p.k];
    s += p.k;
    if (spec.a) s += String(p.a);
    if (spec.b) s += String(p.b);
  }
  return s;
}

export function formatCustomId(header: TrailHeader, pieces: readonly Piece[], version: GenVersion = GEN_VERSION): `gen:${string}` {
  return `gen:${version}.c${header.theme + 1}${header.width}${header.slope}.${packPieces(pieces)}`;
}

function unpackPieces(s: string, version: GenVersion): Piece[] | null {
  const out: Piece[] = [];
  let i = 0;
  while (i < s.length) {
    const k = s[i++];
    if (!isPieceKind(k)) return null;
    if (version === 1 && !V1_KINDS.includes(k)) return null;
    const spec = PIECE_SPECS[k];
    const n = pieceArity(k);
    if (i + n > s.length) return null;
    const digits: number[] = [];
    for (let j = 0; j < n; j++) {
      const c = s.charCodeAt(i++) - 48;
      if (c < 0 || c > 9) return null;
      digits.push(c);
    }
    const p: Piece = { k, a: spec.a ? digits[0] : 0, b: spec.b ? digits[spec.a ? 1 : 0] : 0 };
    if (!isValidPiece(p)) return null;
    out.push(p);
    if (out.length > MAX_PIECES) return null;
  }
  return out;
}

const DAILY_RE = /^d(\d{8})$/;
const SEEDED_RE = /^s([A-HJ-NP-Z2-9]{6})\.([sml])([1-5])([fjtx])([0-9])$/;
const CUSTOM_RE = /^c([1-9])([0-2])([0-2])\.([A-Z0-9]{1,320})$/;

/** Read an id. Returns null for anything that is not a well-formed id this build understands. */
export function parseGenId(id: unknown): ParsedGenId | null {
  if (typeof id !== 'string' || id.length > MAX_GEN_ID_LENGTH || !id.startsWith(GEN_PREFIX)) return null;
  const rest = id.slice(GEN_PREFIX.length);
  const dot = rest.indexOf('.');
  if (dot < 1 || dot > 4) return null;
  const ver = rest.slice(0, dot);
  if (ver !== '1' && ver !== '2') return null;
  const version: GenVersion = ver === '1' ? 1 : 2;
  const body = rest.slice(dot + 1);

  let m = DAILY_RE.exec(body);
  if (m) {
    const ymd = Number(m[1]);
    if (!validDate(ymd)) return null;
    const seed = dailySeed(ymd);
    return { version, kind: 'daily', ymd, seed, options: dailyOptions(ymd, seed) };
  }
  m = SEEDED_RE.exec(body);
  if (m) {
    return {
      version,
      kind: 'seeded',
      seedCode: m[1],
      seed: seedFromCode(m[1]),
      options: { length: m[2] as TrailLength, difficulty: Number(m[3]), style: m[4] as TrailStyle, theme: Number(m[5]) },
    };
  }
  m = CUSTOM_RE.exec(body);
  if (m) {
    const pieces = unpackPieces(m[4], version);
    if (!pieces || pieces.length === 0) return null;
    return { version, kind: 'custom', header: { theme: Number(m[1]) - 1, width: Number(m[2]), slope: Number(m[3]) }, pieces };
  }
  return null;
}

/** The code a player reads out for a seeded trail, e.g. "K7MQXP-M3X0". */
export function seedCodeFor(seedCode: string, o: GenOptions): string {
  return `${seedCode}-${o.length}${o.difficulty}${o.style}${o.theme}`.toUpperCase();
}

/**
 * Turn whatever a player pasted (a seed code, a gen id, or a whole link) into an id, or null.
 */
export function idFromUserText(text: string): `gen:${string}` | null {
  if (typeof text !== 'string') return null;
  const raw = text.trim().slice(0, MAX_GEN_ID_LENGTH * 3 + 200);
  if (!raw) return null;
  // A link: take its ?trail= parameter.
  const q = raw.match(/[?&]trail=([^&#\s]+)/);
  if (q) {
    let v = q[1];
    try {
      v = decodeURIComponent(v);
    } catch {
      return null;
    }
    return parseGenId(v) ? (v as `gen:${string}`) : null;
  }
  if (raw.startsWith(GEN_PREFIX)) return parseGenId(raw) ? (raw as `gen:${string}`) : null;
  const code = raw.toUpperCase().replace(/[\s·.]+/g, '-');
  const m = /^([A-HJ-NP-Z2-9]{6})-?([SML])([1-5])([FJTX])([0-9])?$/.exec(code);
  if (m) {
    const o: GenOptions = {
      length: m[2].toLowerCase() as TrailLength,
      difficulty: Number(m[3]),
      style: m[4].toLowerCase() as TrailStyle,
      theme: m[5] ? Number(m[5]) : 0,
    };
    return formatSeededId(m[1], o);
  }
  if (/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return formatSeededId(code, DEFAULT_OPTIONS);
  return null;
}

export const LENGTH_CHOICES = LENGTHS;
export const STYLE_CHOICES = STYLES;

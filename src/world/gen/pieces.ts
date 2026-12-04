/**
 * The piece language shared by the trail generator and the trail builder.
 *
 * A generated or hand-built trail is a header (theme, width, hillside) plus an ordered list of
 * pieces. Each piece is a letter and one or two small integer parameters, so a whole trail packs
 * into a short string (see `codec.ts`). `compileTrail` turns pieces into `TrailBuilder` calls, adding
 * the fixed start (deck and roll-in) and finish (wide flat run-out) and placing cowbells.
 *
 * Every jump, drop and bridge piece carries its own landing run-out, so a list of pieces can never
 * leave a rider landing into a turn. Run-ins are the author's job (the generator always adds one;
 * the builder warns when one is missing).
 *
 * A later pass can add split lines: give the compiler a piece kind that emits the split call and
 * have `generator.ts` choose it like any other block. Nothing else here depends on the piece list
 * being a single lane.
 */
import { LaneBuilder, Trail, TrailBuilder } from '../Trail';
import type { SurfaceType } from '../../types';

export type PieceKind = 'S' | 'L' | 'R' | 'O' | 'A' | 'G' | 'D' | 'K' | 'T' | 'M' | 'W' | 'B' | 'J' | 'P' | 'C' | 'H';

/** Piece letters a version-1 id may use ('H', the chute, came with version 2). */
export const V1_KINDS: readonly PieceKind[] = ['S', 'L', 'R', 'O', 'A', 'G', 'D', 'K', 'T', 'M', 'W', 'B', 'J', 'P', 'C'];

export interface Piece {
  k: PieceKind;
  /** First parameter (size, length, count...). */
  a: number;
  /** Second parameter (steepness, side...). 0 when the piece has none. */
  b: number;
}

export interface TrailHeader {
  /** Index into THEME_IDS (0-based). */
  theme: number;
  /** 0 narrow, 1 normal, 2 wide. */
  width: number;
  /** Hillside tilt across the trail: 0 none, 1 some, 2 steep. */
  slope: number;
}

/** Theme names in id order. They must exist in THEMES (a Node test checks). */
export const THEME_IDS = ['meadow', 'mesa', 'forest', 'autumn', 'coast', 'quarry', 'night', 'winter', 'alpine'] as const;
export const THEME_LABELS = ['Meadow', 'Desert mesa', 'Old forest', 'Autumn wood', 'Coast', 'Quarry', 'Night park', 'Snow forest', 'Alpine ridge'];
export const THEME_ACCENTS = ['#ffb347', '#ff7a45', '#7bd66a', '#f08a2c', '#4fc3f7', '#ff5a4a', '#ff4fa0', '#b04cff', '#ffd23c'];

export interface ParamSpec {
  label: string;
  min: number;
  max: number;
  /** Plain words for each value, index = value - min. */
  names: string[];
}

export interface PieceSpec {
  k: PieceKind;
  name: string;
  /** Short help line shown in the builder. */
  help: string;
  a?: ParamSpec;
  b?: ParamSpec;
  /** True for pieces that send the rider into the air (need a run-in). */
  jump?: boolean;
}

const sizes5 = ['XS', 'S', 'M', 'L', 'XL'];

export const PIECE_SPECS: Record<PieceKind, PieceSpec> = {
  S: {
    k: 'S',
    name: 'Straight',
    help: 'Plain trail. The hill makes the speed: steeper is faster, and under 7 % a rider slows down.',
    a: { label: 'Length', min: 1, max: 9, names: ['10 m', '14 m', '18 m', '22 m', '26 m', '30 m', '34 m', '38 m', '42 m'] },
    // Version 2 grades (src/world/gen/compile2.ts). Version 1 trails used gentler ones.
    b: { label: 'Slope', min: 0, max: 6, names: ['5 %', '7 %', '9 %', '11 %', '13 %', '16 %', '20 %'] },
  },
  L: { k: 'L', name: 'Left turn', help: 'A bermed corner to the left.', a: { label: 'Turn', min: 1, max: 4, names: ['Gentle', 'Medium', 'Sharp', 'Hairpin'] } },
  R: { k: 'R', name: 'Right turn', help: 'A bermed corner to the right.', a: { label: 'Turn', min: 1, max: 4, names: ['Gentle', 'Medium', 'Sharp', 'Hairpin'] } },
  O: {
    k: 'O',
    name: 'Rollers',
    help: 'Bumps to pump for free speed.',
    a: { label: 'Count', min: 2, max: 6, names: ['2', '3', '4', '5', '6'] },
    b: { label: 'Size', min: 1, max: 3, names: ['Small', 'Medium', 'Big'] },
  },
  A: { k: 'A', name: 'Tabletop', help: 'A jump with a flat top, built for the speed you arrive at: safe to roll, fun to send.', a: { label: 'Size', min: 1, max: 5, names: sizes5 }, jump: true },
  G: { k: 'G', name: 'Gap jump', help: 'Take-off, open gap, landing, built for the speed you arrive at. A filled-in strip down one side rolls.', a: { label: 'Size', min: 1, max: 5, names: sizes5 }, jump: true },
  D: { k: 'D', name: 'Drop', help: 'The trail steps down a ledge onto a matched landing.', a: { label: 'Height', min: 1, max: 5, names: ['0.5 m', '0.8 m', '1.1 m', '1.4 m', '1.7 m'] } },
  K: {
    k: 'K',
    name: 'Rock garden',
    help: 'Loose rocks. Slows you down.',
    a: { label: 'Length', min: 1, max: 3, names: ['Short', 'Medium', 'Long'] },
    b: { label: 'Rough', min: 1, max: 3, names: ['Low', 'Medium', 'High'] },
  },
  T: { k: 'T', name: 'Roots', help: 'A web of roots across the trail.', a: { label: 'Length', min: 1, max: 3, names: ['Short', 'Medium', 'Long'] } },
  M: { k: 'M', name: 'Mud', help: 'A slippery bog.', a: { label: 'Length', min: 1, max: 3, names: ['Short', 'Medium', 'Long'] } },
  W: {
    k: 'W',
    name: 'Log',
    help: 'Hop it, or ride round the open end.',
    a: { label: 'Height', min: 1, max: 4, names: ['15 cm', '25 cm', '35 cm', '45 cm'] },
    b: { label: 'Open side', min: 0, max: 1, names: ['Right', 'Left'] },
  },
  B: {
    k: 'B',
    name: 'Bridge',
    help: 'A raised timber bridge.',
    a: { label: 'Length', min: 1, max: 3, names: ['Short', 'Medium', 'Long'] },
    b: { label: 'End', min: 0, max: 1, names: ['Ramp down', 'Drop off'] },
  },
  J: { k: 'J', name: 'Step-down', help: 'A jump whose landing sits lower than the take-off: rolls like a table, flies further.', a: { label: 'Size', min: 1, max: 3, names: ['S', 'M', 'L'] }, jump: true },
  P: {
    k: 'P',
    name: 'Split line',
    help: 'The trail splits round an island: a hard lane and an easy lane. Riders pick one.',
    a: { label: 'Hard lane', min: 1, max: 5, names: ['Small table', 'Rock chute', 'Skinny', 'Gap jump', 'Drop'] },
    b: { label: 'Easy lane', min: 0, max: 2, names: ['Plain', 'Rollers', 'Grass'] },
  },
  C: { k: 'C', name: 'Checkpoint', help: 'A timing gate. Rewinds never go back past one.' },
  H: { k: 'H', name: 'Chute', help: 'A steep chute: brake before the top, let it run out at the bottom.', a: { label: 'Size', min: 1, max: 3, names: ['Short', 'Medium', 'Long'] } },
};

export const PIECE_ORDER: PieceKind[] = ['S', 'L', 'R', 'O', 'A', 'G', 'J', 'D', 'H', 'P', 'K', 'T', 'M', 'W', 'B', 'C'];

/** Number of parameter characters each piece letter takes in a packed id. */
export function pieceArity(k: PieceKind): number {
  const s = PIECE_SPECS[k];
  return (s.a ? 1 : 0) + (s.b ? 1 : 0);
}

export function isPieceKind(c: string): c is PieceKind {
  return Object.prototype.hasOwnProperty.call(PIECE_SPECS, c);
}

/** True when every parameter is an integer inside its range. */
export function isValidPiece(p: Piece): boolean {
  const s = PIECE_SPECS[p.k];
  if (!s) return false;
  const ok = (v: number, spec?: ParamSpec): boolean => (spec ? Number.isInteger(v) && v >= spec.min && v <= spec.max : v === 0);
  return ok(p.a, s.a) && ok(p.b, s.b);
}

/** Default parameters for a new piece in the builder. */
export function defaultPiece(k: PieceKind): Piece {
  switch (k) {
    case 'S':
      return { k, a: 4, b: 3 };
    case 'L':
    case 'R':
      return { k, a: 2, b: 0 };
    case 'O':
      return { k, a: 3, b: 1 };
    case 'A':
    case 'G':
    case 'D':
      return { k, a: 2, b: 0 };
    case 'K':
      return { k, a: 1, b: 1 };
    case 'T':
    case 'M':
      return { k, a: 1, b: 0 };
    case 'W':
      return { k, a: 1, b: 0 };
    case 'B':
      return { k, a: 1, b: 0 };
    case 'J':
      return { k, a: 1, b: 0 };
    case 'P':
      return { k, a: 1, b: 1 };
    case 'C':
      return { k, a: 0, b: 0 };
    case 'H':
      return { k, a: 1, b: 0 };
  }
}

export const MAX_PIECES = 80;

// ---------------------------------------------------------------------------------------------
// Numbers behind each parameter. Tuned against the nine hand-built trails.
// ---------------------------------------------------------------------------------------------

export const STRAIGHT_GRADE = [-0.02, -0.04, -0.07, -0.1, -0.13, -0.17, -0.22];
export const straightLen = (a: number): number => 6 + 4 * a;
export const TURN_DEG = [45, 80, 115, 150];
export const TURN_LEN = [26, 28, 31, 34];
const TURN_GRADE = -0.06;
const WIDTHS = [3.4, 4.2, 4.9];
const SLOPES = [0, 0.14, 0.24];

const TABLE = [
  { h: 1.6, lip: 29, deck: 5.8, grade: -0.07 },
  { h: 1.9, lip: 30, deck: 6.4, grade: -0.075 },
  { h: 2.15, lip: 31, deck: 6.9, grade: -0.08 },
  { h: 2.45, lip: 32, deck: 7.6, grade: -0.085 },
  { h: 2.55, lip: 33, deck: 7.8, grade: -0.085 },
];
const GAP = [
  { h: 2.0, gap: 6.8, lip: 31, grade: -0.08 },
  { h: 2.2, gap: 7.2, lip: 31, grade: -0.08 },
  { h: 2.35, gap: 7.2, lip: 32, grade: -0.08 },
  { h: 2.5, gap: 7.0, lip: 33, grade: -0.085 },
  { h: 2.65, gap: 7.3, lip: 33, grade: -0.085 },
];
const DROP = [
  { h: 0.9, build: 8, land: 20, landGrade: -0.14 },
  { h: 1.3, build: 9, land: 22, landGrade: -0.17 },
  { h: 1.8, build: 10, land: 24, landGrade: -0.2 },
  { h: 2.3, build: 11, land: 26, landGrade: -0.23 },
  { h: 3.0, build: 12, land: 30, landGrade: -0.27 },
];
const KICKER = [
  { len: 5.4, lip: 28, gap: 5.6, h: 1.65 },
  { len: 5.8, lip: 29, gap: 6.0, h: 1.85 },
  { len: 6.2, lip: 30, gap: 6.2, h: 2.15 },
];
const ROCKS_LEN = [16, 20, 24];
const ROCKS_AMP = [0.14, 0.16, 0.18];
const ROOTS_LEN = [12, 15, 18];
const MUD_LEN = [14, 18, 22];
const LOG_H = [0.15, 0.25, 0.35, 0.45];
const BRIDGE = [
  { len: 22, h: 1.3 },
  { len: 30, h: 1.5 },
  { len: 36, h: 1.8 },
];
const ROLLER = [
  { amp: 0.42, wl: 8.5 },
  { amp: 0.5, wl: 9.5 },
  { amp: 0.55, wl: 10 },
];

/**
 * Split-line hard lanes (piece 'P', parameter a). Sizes follow the hand-built trails' splits. Jump
 * lanes sit further from the easy lane (wider island) and get a steeper shared grade.
 */
export const SPLIT_ENTRY = 18;
export const SPLIT_EXIT = 10;
/** Straight after every split: lanes rejoin before anything else happens. */
export const SPLIT_RUNOUT = 14;
export const SPLIT_HARD: { name: string; len: number; island: number; jump: boolean; up: number; surface?: SurfaceType; lane: (l: LaneBuilder) => void }[] = [
  { name: 'TABLE', len: 20, island: 3, jump: true, up: 3.0, lane: (l) => void l.seg(3).table(1.2, { lip: 24, deck: 4.5 }) },
  { name: 'ROCK CHUTE', len: 22, island: 2.6, jump: false, up: 1.4, surface: 'rock', lane: (l) => void l.seg(2).rocks(18, 0.17) },
  { name: 'SKINNY', len: 24, island: 2.6, jump: false, up: 1.8, lane: (l) => void l.seg(1).bridge(22, 0.55, { deck: 1.0, rampIn: 3.5, rampOut: 3.5 }) },
  { name: 'GAP LINE', len: 30, island: 5, jump: true, up: 4.4, lane: (l) => void l.seg(1).double(2.2, 7.0, { lip: 31 }) },
  { name: 'DROP', len: 22, island: 4, jump: false, up: 2.6, lane: (l) => void l.seg(3).ledge(1.3, { buildLen: 9 }) },
];
const SPLIT_EASY_NAMES = ['GO ROUND', 'ROLLERS', 'MEADOW'];

/** Rough length of a piece in metres (exact for straights and turns). Used for planning and the editor. */
export function pieceLength(p: Piece): number {
  switch (p.k) {
    case 'S':
      return straightLen(p.a);
    case 'L':
    case 'R':
      return TURN_LEN[p.a - 1];
    case 'O':
      return p.a * ROLLER[p.b - 1].wl;
    case 'A':
      return 23 + p.a * 2.2 + 20;
    case 'G':
      return 22 + p.a * 1.6 + 22;
    case 'D':
      return DROP[p.a - 1].build + 2.8 + DROP[p.a - 1].land + 14;
    case 'K':
      return ROCKS_LEN[p.a - 1] + 12;
    case 'T':
      return ROOTS_LEN[p.a - 1];
    case 'M':
      return MUD_LEN[p.a - 1];
    case 'W':
      return LOG_H[p.a - 1] + 12;
    case 'B':
      return 11 + BRIDGE[p.a - 1].len + (p.b ? 22 : 12);
    case 'J':
      return KICKER[p.a - 1].len + KICKER[p.a - 1].gap + 12 + 16;
    case 'P':
      return SPLIT_ENTRY + SPLIT_HARD[p.a - 1].len + SPLIT_EXIT + SPLIT_RUNOUT;
    case 'C':
      return 0;
    case 'H':
      return 30; // version 2 only (never in a version-1 trail)
  }
}

/** Heading change of a piece in degrees (+ = left). */
export function pieceTurn(p: Piece): number {
  if (p.k === 'L') return TURN_DEG[p.a - 1];
  if (p.k === 'R') return -TURN_DEG[p.a - 1];
  return 0;
}

// ---------------------------------------------------------------------------------------------
// Compiler
// ---------------------------------------------------------------------------------------------

/** Distance along the trail where each piece starts and ends, filled in by compileTrail. */
export interface PieceSpan {
  s0: number;
  s1: number;
}

export interface CompiledTrail {
  trail: Trail;
  spans: PieceSpan[];
  /** Distance of the finish line. */
  finishS: number;
  tokens: number;
  checkpoints: number;
}

interface TokenCandidate {
  label: string;
  s: number;
  lat: number;
  up: number;
  /** Higher is a better place for a cowbell. */
  score: number;
}

const START_LEN = 12 + 22 + 14;
/** Metres of trail the compiler adds after the last piece, up to the finish line. */
export const FINISH_LEAD = 50;
export const RUNOUT_LEN = 40;

const TOKEN_NAMES: Record<string, string[]> = {
  table: ['Table Air', 'Deck Flight', 'Top Shelf', 'High Table'],
  gap: ['Over the Gap', 'Gap Bell', 'Long Air', 'Mind the Gap'],
  kicker: ['Kicker Bell', 'Timber Air', 'Off the Ramp'],
  berm: ['High on the Berm', 'Outside Line', 'Wall Ride', 'Berm Bell'],
  bridge: ['On the Boards', 'Bridge Bell', 'Plank Walk'],
  rollers: ['Roller Crest', 'Pump Bell'],
  drop: ['Off the Ledge', 'Step Down'],
  split: ['Hard Line', 'A-Line Bell', 'Hard Way'],
};

/**
 * Turn a header and a piece list into a trail. Pure and deterministic: the same input builds the
 * same trail everywhere. Pieces with out-of-range parameters are clamped, never thrown on.
 */
export function compileTrail(header: TrailHeader, pieces: readonly Piece[], startY = 0, maxTokens = 5): CompiledTrail {
  const W = WIDTHS[clampInt(header.width, 0, 2)];
  const slope = SLOPES[clampInt(header.slope, 0, 2)];
  const t = new TrailBuilder({ y: startY, heading: 0, width: W });
  const spans: PieceSpan[] = [];
  const tokens: TokenCandidate[] = [];
  const nameCount: Record<string, number> = {};
  const tokenName = (kind: string): string => {
    const list = TOKEN_NAMES[kind];
    const n = nameCount[kind] ?? 0;
    nameCount[kind] = n + 1;
    return list[n % list.length] + (n >= list.length ? ` ${Math.floor(n / list.length) + 1}` : '');
  };

  // Start: the timber start deck sits on the first 12 m, then a roll-in for speed.
  t.seg(12, { grade: -0.01, width: W });
  t.seg(22, { grade: -0.18 });
  t.seg(14, { grade: -0.07 });

  let checkpoints = 0;
  let splits = 0;
  const userCheckpoints = pieces.some((p) => p.k === 'C');
  const total = START_LEN + pieces.reduce((sum, p) => sum + pieceLength(p), 0);
  const autoAt = userCheckpoints ? [] : total > 420 ? (total > 820 ? [0.27, 0.52, 0.76] : [0.36, 0.69]) : [0.5];

  for (let i = 0; i < pieces.length; i++) {
    const p = clampPiece(pieces[i]);
    const s0 = t.s;
    switch (p.k) {
      case 'S':
        t.seg(straightLen(p.a), { grade: STRAIGHT_GRADE[p.b] });
        break;
      case 'L':
      case 'R': {
        const sign = p.k === 'L' ? 1 : -1;
        const len = TURN_LEN[p.a - 1];
        t.seg(len, { turn: sign * TURN_DEG[p.a - 1], grade: TURN_GRADE, sideSlope: sign * slope });
        if (p.a >= 2) tokens.push({ label: tokenName('berm'), s: s0 + len / 2, lat: sign * 1.8, up: 1.9, score: 1 + p.a });
        break;
      }
      case 'O': {
        const r = ROLLER[p.b - 1];
        t.rollers(p.a, r.amp, r.wl, { grade: -0.035 });
        tokens.push({ label: tokenName('rollers'), s: s0 + r.wl * (Math.floor(p.a / 2) + 0.5), lat: 0, up: 1.2 + r.amp, score: 2 });
        break;
      }
      case 'A': {
        const j = TABLE[p.a - 1];
        t.table(j.h, { lip: j.lip, deck: j.deck, grade: j.grade });
        const end = t.s;
        tokens.push({ label: tokenName('table'), s: end - (3.5 + 3.4 * j.h), lat: 0, up: 1.75 * j.h + 0.4, score: 6 + p.a });
        t.seg(20, { grade: -0.07 });
        break;
      }
      case 'G': {
        const j = GAP[p.a - 1];
        t.double(j.h, j.gap, { lip: j.lip, grade: j.grade });
        const end = t.s;
        tokens.push({ label: tokenName('gap'), s: end - (4.5 * j.h + 1.3), lat: 0, up: 2 * j.h - 0.1, score: 8 + p.a });
        t.seg(22, { grade: -0.07 });
        break;
      }
      case 'D': {
        const d = DROP[p.a - 1];
        t.ledge(d.h, { grade: -0.02, buildLen: d.build });
        tokens.push({ label: tokenName('drop'), s: t.s + 1.5, lat: 0, up: d.h + 1.3, score: 3 + p.a });
        t.seg(d.land, { grade: d.landGrade });
        t.seg(14, { grade: -0.05 });
        break;
      }
      case 'K':
        t.rocks(ROCKS_LEN[p.a - 1], ROCKS_AMP[p.b - 1], { grade: -0.1 });
        t.seg(12, { grade: -0.06 });
        break;
      case 'T':
        t.roots(ROOTS_LEN[p.a - 1], p.a >= 2 ? 0.09 : 0.08, { grade: -0.075 });
        break;
      case 'M':
        t.mud(MUD_LEN[p.a - 1], { grade: -0.03 });
        break;
      case 'W':
        t.log(LOG_H[p.a - 1], { side: p.b ? -1 : 1 });
        t.seg(12, { grade: -0.06 });
        break;
      case 'B': {
        const b = BRIDGE[p.a - 1];
        const deck = Math.min(3.4, Math.max(2.6, W * 0.68));
        t.seg(11, { grade: -0.05 });
        if (p.b) {
          const h = b.h + 0.3;
          t.bridge(b.len, h, { grade: -0.03, deck, rampIn: Math.max(10, h * 5), rampOut: 0 });
          tokens.push({ label: tokenName('bridge'), s: t.s + 4, lat: 0, up: 2.4, score: 4 });
          t.seg(22, { grade: -0.16 });
        } else {
          t.bridge(b.len, b.h, { grade: -0.045, deck });
          tokens.push({ label: tokenName('bridge'), s: t.s - b.len / 2, lat: 0, up: b.h + 1.5, score: 3 });
          t.seg(12, { grade: -0.08 });
        }
        break;
      }
      case 'J': {
        const k = KICKER[p.a - 1];
        t.woodKicker(k.len, k.lip, { grade: -0.04, deck: Math.min(3.6, Math.max(3, W * 0.72)) });
        tokens.push({ label: tokenName('kicker'), s: t.s + 4.5, lat: 0, up: 4.0 + p.a * 0.2, score: 7 + p.a });
        t.seg(k.gap, { grade: -0.08 });
        t.mound(k.h, { grade: -0.07, land: k.lip });
        t.seg(16, { grade: -0.07 });
        break;
      }
      case 'P': {
        const hard = SPLIT_HARD[p.a - 1];
        const hardSide = splits % 2 === 0 ? 'left' : 'right';
        splits++;
        const laneW = Math.max(2.4, Math.max(3, W * 0.8), W / 2 - hard.island / 2);
        const c = hard.island / 2 + laneW / 2;
        const core = hard.len;
        const easy = (l: LaneBuilder): void => {
          if (p.b === 1) {
            const n = Math.max(2, Math.floor((core - 3) / 9));
            l.seg(3).rollers(n, 0.42, 9);
          } else l.seg(core);
        };
        t.split(core, {
          hard: hardSide,
          grade: hard.jump ? -0.08 : -0.06,
          entry: SPLIT_ENTRY,
          exit: SPLIT_EXIT,
          island: hard.island,
          names: hardSide === 'left' ? { left: hard.name, right: SPLIT_EASY_NAMES[p.b] } : { left: SPLIT_EASY_NAMES[p.b], right: hard.name },
          laneSurface: { [hardSide]: hard.surface, [hardSide === 'left' ? 'right' : 'left']: p.b === 2 ? 'grass' : undefined },
          islandStyle: hard.jump ? 'tape' : p.a === 2 || p.a === 5 ? 'rocks' : 'logs',
          bonus: 150 + p.a * 50,
          left: hardSide === 'left' ? hard.lane : easy,
          right: hardSide === 'right' ? hard.lane : easy,
        });
        tokens.push({ label: tokenName('split'), s: s0 + SPLIT_ENTRY + core / 2, lat: (hardSide === 'left' ? -1 : 1) * c, up: hard.up, score: 5 + p.a });
        t.seg(SPLIT_RUNOUT, { grade: -0.07 });
        break;
      }
      case 'C':
        checkpoints++;
        t.checkpoint(`Split ${checkpoints}`);
        break;
    }
    spans.push({ s0, s1: t.s });
    // Builder trails with no checkpoints of their own get them at even spacing.
    if (autoAt.length && p.k !== 'C' && t.s >= autoAt[0] * total) {
      autoAt.shift();
      checkpoints++;
      t.checkpoint(`Split ${checkpoints}`);
    }
  }

  // Finish: a straight to settle, a wide flat finish line, then a long run-out to stop in.
  t.seg(24, { grade: -0.04, sideSlope: 0 });
  t.seg(26, { grade: -0.02, width: Math.max(6.5, W + 2.6) });
  const finishS = t.s;
  t.finish();
  t.seg(RUNOUT_LEN, { grade: 0, width: Math.max(8, W + 4.6) });

  // Cowbells: the best spots, spread out, never two within 40 m.
  const chosen: TokenCandidate[] = [];
  const ranked = tokens.slice().sort((x, y) => y.score - x.score || x.s - y.s);
  for (const c of ranked) {
    if (chosen.length >= maxTokens) break;
    if (chosen.some((o) => Math.abs(o.s - c.s) < 40)) continue;
    chosen.push(c);
  }
  chosen.sort((x, y) => x.s - y.s);
  const end = t.s;
  for (const c of chosen) t.mark('token', { label: c.label, lat: c.lat, up: c.up, at: c.s - end });

  return { trail: t.build(), spans, finishS, tokens: chosen.length, checkpoints };
}

function clampInt(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function clampPiece(p: Piece): Piece {
  const s = PIECE_SPECS[p.k];
  return {
    k: p.k,
    a: s.a ? clampInt(p.a, s.a.min, s.a.max) : 0,
    b: s.b ? clampInt(p.b, s.b.min, s.b.max) : 0,
  };
}

/** Total height lost over the pieces (metres, positive), used to start the trail at a sensible height. */
export function estimateDrop(pieces: readonly Piece[]): number {
  let d = 12 * 0.01 + 22 * 0.18 + 14 * 0.07 + 24 * 0.04 + 26 * 0.02;
  for (const p of pieces) {
    switch (p.k) {
      case 'S':
        d += straightLen(p.a) * -STRAIGHT_GRADE[p.b];
        break;
      case 'L':
      case 'R':
        d += TURN_LEN[p.a - 1] * -TURN_GRADE;
        break;
      case 'D':
        d += DROP[p.a - 1].land * -DROP[p.a - 1].landGrade + 14 * 0.05;
        break;
      default:
        d += pieceLength(p) * 0.075;
    }
  }
  return d;
}

// ---------------------------------------------------------------------------------------------
// Layout checks on the built centreline
// ---------------------------------------------------------------------------------------------

export interface LayoutReport {
  /** Smallest horizontal distance between two parts of the trail more than `apart` metres apart along it. */
  minGap: number;
  /** Distances along the trail where it comes too close to another part of itself. */
  clashes: { s: number; other: number; gap: number }[];
}

/**
 * Check the built centreline never crosses or crowds itself: any two points more than `apart`
 * metres apart along the trail must be at least `clear` metres apart on the ground.
 */
export function checkLayout(trail: Trail, clear = 30, apart = 80): LayoutReport {
  const pts = trail.pts;
  const step = 2;
  let minGap = Infinity;
  const clashes: LayoutReport['clashes'] = [];
  const cell = clear;
  const grid = new Map<number, number[]>();
  const key = (cx: number, cz: number): number => (cx + 2048) * 4096 + (cz + 2048);
  for (let i = 0; i < pts.length; i += step) {
    const k = key(Math.floor(pts[i].x / cell), Math.floor(pts[i].z / cell));
    let arr = grid.get(k);
    if (!arr) grid.set(k, (arr = []));
    arr.push(i);
  }
  let lastClash = -Infinity;
  for (let i = 0; i < pts.length; i += step) {
    const a = pts[i];
    const cx = Math.floor(a.x / cell);
    const cz = Math.floor(a.z / cell);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const arr = grid.get(key(cx + ox, cz + oz));
        if (!arr) continue;
        for (const j of arr) {
          if (j <= i || pts[j].s - a.s < apart) continue;
          const d = Math.hypot(pts[j].x - a.x, pts[j].z - a.z);
          if (d < minGap) minGap = d;
          if (d < clear && a.s - lastClash > 20) {
            clashes.push({ s: a.s, other: pts[j].s, gap: d });
            lastClash = a.s;
          }
        }
      }
    }
  }
  return { minGap, clashes };
}

/**
 * Compiler for generated trails, version 2 (`gen:2` ids): the same piece language as version 1
 * (src/world/gen/pieces.ts), built with the speed-designed trail kit on a hillside.
 *
 * Every speed-designed piece is sized for the speed a rider coasting off the brakes carries into it,
 * estimated as the trail is laid (src/world/gen/speed2.ts): jumps for their lip speed, berms for
 * their entry speed, rollers for the speed over them; technical pieces for the speed they should be
 * entered at (the rider brakes to it). Grades are steeper than version 1's so the hill, not the
 * pedals, makes the speed.
 *
 * Version 1 (`compileTrail` in pieces.ts) is untouched: every `gen:1` id builds what it always did.
 * Pure and deterministic, like version 1.
 */
import { LaneBuilder, TrailBuilder } from '../Trail';
import { designJump, flightY, type JumpOpts } from '../TrailDesign';
import type { SurfaceType } from '../../types';
import { CompiledTrail, Piece, PIECE_SPECS, PieceSpan, TrailHeader, TURN_DEG } from './pieces';
import { GEN2_SPEED, RollEstimate } from './speed2';

// ---------------------------------------------------------------------------------------------
// Numbers behind each parameter (version 2)
// ---------------------------------------------------------------------------------------------

/** Straight grades by the "Slope" parameter (0..6): 5 % to 20 %. */
export const STRAIGHT_GRADE_2 = [-0.05, -0.07, -0.09, -0.11, -0.13, -0.16, -0.2];
export const straightLen2 = (a: number): number => 6 + 4 * a;
/** Corner length by size: the same footprint as version 1 (radius = length / angle). */
export const TURN_LEN_2 = [26, 28, 31, 34];
const TURN_GRADE_2 = -0.08;
const WIDTHS = [3.4, 4.2, 4.9];
const SLOPES = [0, 0.14, 0.24];
/**
 * Tabletop by size: lip angle and the width of the sweet spot. Generated trails are for everyone,
 * so even the biggest keep a 3 m/s window: a rider who brakes to the design speed loses a little
 * more on the take-off face and still has to clear the knuckle.
 */
const TABLE_2 = [
  { lip: 15, window: 4 },
  { lip: 18, window: 4 },
  { lip: 21, window: 3.5 },
  { lip: 24, window: 3.5 },
  { lip: 26, window: 3.5 },
];
/** Gaps cannot be rolled, so every size keeps a 4 m/s window; size is the lip angle (air time). */
const GAP_2 = [
  { lip: 18, window: 4 },
  { lip: 20, window: 4 },
  { lip: 22, window: 4 },
  { lip: 24, window: 4 },
  { lip: 26, window: 4 },
];
/** Step-down (piece J in version 2) by size: how far the landing sits below the lip line. */
const STEP_2 = [
  { step: 0.6, lip: 12 },
  { step: 1.0, lip: 14 },
  { step: 1.4, lip: 16 },
];
/** Drop face height by size (m). */
export const DROP_H_2 = [0.5, 0.8, 1.1, 1.4, 1.7];
const ROCKS_LEN_2 = [16, 20, 24];
const ROCKS_AMP_2 = [0.16, 0.22, 0.28];
const ROCKS_V_2 = [7.5, 6.5, 5.5];
const ROOTS_LEN_2 = [12, 15, 18];
const MUD_LEN_2 = [10, 13, 16];
const LOG_H = [0.15, 0.25, 0.35, 0.45];
const BRIDGE_2 = [
  { len: 22, h: 1.2 },
  { len: 30, h: 1.4 },
  { len: 36, h: 1.6 },
];
const ROLLER_AMP_2 = [0.35, 0.45, 0.55];
/** Chute (piece H) by size: height lost and the grade of the face. */
const CHUTE_2 = [
  { drop: 3, face: -0.38 },
  { drop: 5, face: -0.45 },
  { drop: 7, face: -0.55 },
];
const CHUTE_V = 6;

/** Highest a take-off may stand above the bottom of its transition (m): taller only for big, fast jumps. */
const MAX_FACE = 2.6;

export const SPLIT_ENTRY_2 = 18;
export const SPLIT_EXIT_2 = 10;
export const SPLIT_RUNOUT_2 = 14;
/** Split-line hard lanes for version 2 (piece P, parameter a), sized when the split is laid. */
const SPLIT_HARD_2: { name: string; len: number; island: number; jump: boolean; up: number; surface?: SurfaceType }[] = [
  { name: 'TABLE', len: 26, island: 3, jump: true, up: 3.0 },
  { name: 'ROCK CHUTE', len: 22, island: 2.6, jump: false, up: 1.4, surface: 'rock' },
  { name: 'SKINNY', len: 24, island: 2.6, jump: false, up: 1.8 },
  { name: 'GAP LINE', len: 32, island: 5, jump: true, up: 4.4 },
  { name: 'DROP', len: 24, island: 4, jump: false, up: 2.6 },
];
const SPLIT_EASY_NAMES = ['GO ROUND', 'ROLLERS', 'MEADOW'];

/** Rough length of a version-2 piece in metres (for planning; exact for straights and turns). */
export function pieceLength2(p: Piece): number {
  switch (p.k) {
    case 'S':
      return straightLen2(p.a);
    case 'L':
    case 'R':
      return TURN_LEN_2[p.a - 1];
    case 'O':
      return p.a * 9.5 + 4;
    case 'A':
      return 34 + p.a * 3 + 16;
    case 'G':
      return 34 + p.a * 3 + 16;
    case 'J':
      return 36 + p.a * 2 + 16;
    case 'D':
      return 22 + p.a * 2 + 14;
    case 'K':
      return ROCKS_LEN_2[p.a - 1] + 10;
    case 'T':
      return ROOTS_LEN_2[p.a - 1];
    case 'M':
      return MUD_LEN_2[p.a - 1];
    case 'W':
      return LOG_H[p.a - 1] + 12;
    case 'B':
      return 11 + BRIDGE_2[p.a - 1].len + (p.b ? 30 : 12);
    case 'H':
      return CHUTE_2[p.a - 1].drop / -CHUTE_2[p.a - 1].face + 14 + 12;
    case 'P':
      return SPLIT_ENTRY_2 + SPLIT_HARD_2[p.a - 1].len + SPLIT_EXIT_2 + SPLIT_RUNOUT_2;
    case 'C':
      return 0;
  }
}

/** Height lost over a version-2 trail (m, positive), for the starting height. */
export function estimateDrop2(pieces: readonly Piece[]): number {
  let d = 12 * 0.01 + 22 * 0.2 + 14 * 0.09 + 24 * 0.06 + 26 * 0.03;
  for (const p of pieces) {
    if (p.k === 'S') d += straightLen2(p.a) * -STRAIGHT_GRADE_2[clampInt(p.b, 0, 6)];
    else if (p.k === 'H') d += CHUTE_2[clampInt(p.a, 1, 3) - 1].drop + 2.6;
    else d += pieceLength2(clampPiece(p)) * 0.11;
  }
  return d;
}

interface TokenCandidate {
  label: string;
  s: number;
  lat: number;
  up: number;
  score: number;
}

const TOKEN_NAMES: Record<string, string[]> = {
  table: ['Table Air', 'Deck Flight', 'Top Shelf', 'High Table'],
  gap: ['Over the Gap', 'Gap Bell', 'Long Air', 'Mind the Gap'],
  step: ['Step Down', 'Down the Step', 'Big Step'],
  berm: ['High on the Berm', 'Outside Line', 'Wall Ride', 'Berm Bell'],
  bridge: ['On the Boards', 'Bridge Bell', 'Plank Walk'],
  rollers: ['Roller Crest', 'Pump Bell'],
  drop: ['Off the Ledge', 'Drop Bell'],
  chute: ['Chute Bell', 'Down the Chute'],
  split: ['Hard Line', 'A-Line Bell', 'Hard Way'],
};

export const START_LEN_2 = 12 + 22 + 14;
export const FINISH_LEAD_2 = 50;
export const RUNOUT_LEN_2 = 40;

/** What the version-2 compiler measured while laying the trail (for medal times and tests). */
export interface Gen2Estimate {
  /** Seconds from the gate to the finish line for the coasting rider. */
  time: number;
  /** Design speed of each jump as laid (trail distance of the lip, m/s, sweet-spot width). */
  jumps: { s: number; v: number; window: number; kind: string; lane?: 'hard' }[];
  /** Mean speed (m/s). */
  mean: number;
  /** Estimated speed at the start of each piece (m/s), same order as `spans`. */
  speeds: number[];
}

/**
 * Turn a header and a piece list into a version-2 trail. Pure and deterministic. Pieces with
 * out-of-range parameters are clamped, never thrown on.
 */
export function compileTrail2(header: TrailHeader, pieces: readonly Piece[], startY = 0, maxTokens = 5): CompiledTrail & { est: Gen2Estimate } {
  const W = WIDTHS[clampInt(header.width, 0, 2)];
  const slope = SLOPES[clampInt(header.slope, 0, 2)];
  const t = new TrailBuilder({ y: startY, heading: 0, width: W });
  const est = new RollEstimate();
  const spans: PieceSpan[] = [];
  const tokens: TokenCandidate[] = [];
  const jumps: Gen2Estimate['jumps'] = [];
  const speeds: number[] = [];
  const nameCount: Record<string, number> = {};
  const tokenName = (kind: string): string => {
    const list = TOKEN_NAMES[kind];
    const n = nameCount[kind] ?? 0;
    nameCount[kind] = n + 1;
    return list[n % list.length] + (n >= list.length ? ` ${Math.floor(n / list.length) + 1}` : '');
  };
  let grade = -0.06;
  const seg = (len: number, g: number, o: { turn?: number; width?: number; sideSlope?: number; surface?: SurfaceType } = {}): void => {
    grade = g;
    t.seg(len, { ...o, grade: g });
    est.seg(len, g, o.surface ?? 'dirt');
  };

  /**
   * Size a jump for the speed at its lip: start from the speed arriving, walk the take-off, re-solve
   * with the lip speed found, and repeat (the take-off's height depends on the speed it is built for).
   */
  const sizeJump = (shape: 'table' | 'gap' | 'drop', o: Omit<JumpOpts, 'v'>, vIn: number): { v: number; o: JumpOpts } => {
    let v = Math.max(4, vIn - 0.6);
    let opts: JumpOpts = { ...o, v };
    for (let i = 0; i < 4; i++) {
      opts = { ...o, v: Math.round(v * 20) / 20 };
      // Fast lips grow tall; past MAX_FACE the lip angle comes down instead (as a builder would).
      let g = designJump(shape, opts);
      while (shape !== 'drop' && g.faceH > MAX_FACE && (opts.lip ?? 24) > 12) {
        opts = { ...opts, lip: (opts.lip ?? 24) - 1 };
        g = designJump(shape, opts);
      }
      const probe = new RollEstimate(vIn);
      probe.profile((d) => g.profile(d), 0, g.lipAt);
      // The suspension soaks up a little more of the take-off than the ground alone says.
      const next = Math.max(4, Math.min(16.5, probe.v - (shape === 'drop' ? 0 : GEN2_SPEED.lipLoss)));
      if (Math.abs(next - v) < 0.05) {
        v = next;
        break;
      }
      v = next;
    }
    opts = { ...opts, v: Math.round(v * 20) / 20 };
    return { v: opts.v, o: opts };
  };

  /** After laying a profile piece: walk its ground from the lip on, and lose a little on the landing. */
  const afterJump = (lipAt: number, len: number, profile: (d: number) => number, keep: number): void => {
    const lip = new RollEstimate(est.v);
    lip.profile(profile, lipAt, len);
    est.v = lip.v;
    est.t += lip.t;
    est.s += len - lipAt;
    est.keep(keep);
  };

  // Start: the timber start deck sits on the first 12 m, then a roll-in for speed.
  t.seg(12, { grade: -0.01, width: W });
  est.s = 12;
  seg(22, -0.2);
  seg(14, -0.09);

  let checkpoints = 0;
  let splits = 0;
  let gaps = 0;
  const userCheckpoints = pieces.some((p) => p.k === 'C');
  const total = START_LEN_2 + pieces.reduce((sum, p) => sum + pieceLength2(clampPiece(p)), 0);
  const autoAt = userCheckpoints ? [] : total > 420 ? (total > 820 ? [0.27, 0.52, 0.76] : [0.36, 0.69]) : [0.5];

  for (let i = 0; i < pieces.length; i++) {
    const p = clampPiece(pieces[i]);
    const s0 = t.s;
    speeds.push(Math.round(est.v * 100) / 100);
    switch (p.k) {
      case 'S':
        seg(straightLen2(p.a), STRAIGHT_GRADE_2[p.b]);
        break;
      case 'L':
      case 'R': {
        const sign = p.k === 'L' ? 1 : -1;
        const len = TURN_LEN_2[p.a - 1];
        const deg = TURN_DEG[p.a - 1];
        const radius = len / ((deg * Math.PI) / 180);
        const v = est.design();
        t.berm(sign * deg, radius, { v, grade: TURN_GRADE_2, sideSlope: sign * slope });
        grade = TURN_GRADE_2;
        est.seg(len, TURN_GRADE_2);
        est.keep(GEN2_SPEED.bermKeep);
        if (p.a >= 2) tokens.push({ label: tokenName('berm'), s: s0 + len / 2, lat: sign * 1.8, up: 1.9, score: 1 + p.a });
        break;
      }
      case 'O': {
        const amp = ROLLER_AMP_2[p.b - 1];
        const v = est.design();
        t.pumpRollers(p.a, { v, amp, grade: -0.085 });
        grade = -0.085;
        const f = t.last;
        const len = f ? f.len : p.a * 9;
        est.seg(len, -0.085);
        est.keep(0.97);
        tokens.push({ label: tokenName('rollers'), s: s0 + len * 0.5, lat: 0, up: 1.2 + amp, score: 2 });
        break;
      }
      case 'A':
      case 'G':
      case 'J': {
        const runGrade = grade;
        const shape = p.k === 'G' ? 'gap' : 'table';
        const base: Omit<JumpOpts, 'v'> =
          p.k === 'A'
            ? { lip: TABLE_2[p.a - 1].lip, window: TABLE_2[p.a - 1].window, grade: runGrade }
            : p.k === 'G'
              ? { lip: GAP_2[p.a - 1].lip, window: GAP_2[p.a - 1].window, grade: runGrade }
              : { lip: STEP_2[p.a - 1].lip, window: 4, step: STEP_2[p.a - 1].step, grade: runGrade };
        const sized = sizeJump(shape, base, est.v);
        const lipS = t.s;
        if (p.k === 'A') t.tabletop(sized.o);
        else if (p.k === 'G') t.gap({ ...sized.o, chicken: gaps++ % 2 === 0 ? 'right' : 'left' });
        else t.stepDown({ ...sized.o, step: base.step ?? 0.6 });
        const f = t.last;
        const g = f?.geom;
        if (f && g) {
          jumps.push({ s: lipS + g.lipAt, v: g.v, window: g.vMax - g.vMin, kind: p.k === 'A' ? 'table' : p.k === 'G' ? 'gap' : 'step' });
          est.profile((d) => g.profile(d), 0, g.lipAt);
          afterJump(g.lipAt, g.len, (d) => g.profile(d), GEN2_SPEED.landKeep);
          const x = g.gap * 0.55;
          const up = Math.max(1.4, Math.min(3.6, flightY(x, g.v, g.lipDeg) - g.knuckleY * (x / Math.max(1, g.gap)) + 1.0));
          const kind = p.k === 'A' ? 'table' : p.k === 'G' ? 'gap' : 'step';
          tokens.push({ label: tokenName(kind), s: lipS + g.lipAt + x, lat: 0, up, score: (p.k === 'G' ? 8 : p.k === 'J' ? 7 : 6) + p.a });
          grade = g.gradeOut;
        }
        seg(16, -0.08);
        break;
      }
      case 'D': {
        const h = DROP_H_2[p.a - 1];
        seg(8, -0.04);
        const sized = sizeJump('drop', { h, window: 4, grade: -0.04, gradeOut: -0.08 }, est.v);
        const lipS = t.s;
        t.drop({ ...sized.o, h });
        const g = t.last?.geom;
        if (g) {
          jumps.push({ s: lipS + g.lipAt, v: g.v, window: g.vMax - g.vMin, kind: 'drop' });
          est.profile((d) => g.profile(d), 0, g.lipAt);
          afterJump(g.lipAt, g.len, (d) => g.profile(d), GEN2_SPEED.dropKeep);
          tokens.push({ label: tokenName('drop'), s: lipS + g.lipAt + 1.5, lat: 0, up: h + 1.3, score: 3 + p.a });
        }
        seg(14, -0.08);
        break;
      }
      case 'K': {
        const len = ROCKS_LEN_2[p.a - 1];
        const amp = ROCKS_AMP_2[p.b - 1];
        const v = ROCKS_V_2[p.b - 1];
        t.rockGarden(len, { amp, v, safe: i % 2 === 0 ? 'left' : 'right', grade: -0.13 });
        grade = -0.13;
        est.cap(v);
        est.seg(len, -0.13, 'rock', 0.2 * amp);
        est.cap(v + 2.5);
        seg(10, -0.1);
        break;
      }
      case 'T': {
        const len = ROOTS_LEN_2[p.a - 1];
        const amp = [0.07, 0.085, 0.1][p.a - 1];
        t.rootLattice(len, { amp, v: 6.5, grade: -0.12 });
        grade = -0.12;
        est.cap(6.5);
        est.seg(len, -0.12, 'dirt', 0.62 * amp);
        est.cap(9);
        break;
      }
      case 'M': {
        const len = MUD_LEN_2[p.a - 1];
        t.mud(len, { grade: -0.16 });
        grade = -0.16;
        est.seg(len, -0.16, 'mud');
        break;
      }
      case 'W':
        t.log(LOG_H[p.a - 1], { side: p.b ? -1 : 1 });
        est.seg(LOG_H[p.a - 1], grade);
        est.keep(0.96);
        seg(12, -0.09);
        break;
      case 'B': {
        const b = BRIDGE_2[p.a - 1];
        const deck = Math.min(3.4, Math.max(2.6, W * 0.68));
        seg(11, -0.07);
        t.bridge(b.len, b.h, { grade: -0.05, deck });
        grade = -0.05;
        est.seg(b.len, -0.05, 'wood');
        tokens.push({ label: tokenName('bridge'), s: t.s - b.len / 2, lat: 0, up: b.h + 1.5, score: 3 });
        if (p.b) {
          // Off the end of the boards: a drop onto a matched landing.
          seg(6, -0.06);
          const sized = sizeJump('drop', { h: 0.9, window: 4, grade: -0.04, gradeOut: -0.09 }, est.v);
          const lipS = t.s;
          t.drop({ ...sized.o, h: 0.9 });
          const g = t.last?.geom;
          if (g) {
            jumps.push({ s: lipS + g.lipAt, v: g.v, window: g.vMax - g.vMin, kind: 'drop' });
            est.profile((d) => g.profile(d), 0, g.lipAt);
            afterJump(g.lipAt, g.len, (d) => g.profile(d), GEN2_SPEED.dropKeep);
          }
          seg(10, -0.09);
        } else {
          seg(12, -0.09);
        }
        break;
      }
      case 'H': {
        const c = CHUTE_2[p.a - 1];
        seg(6, -0.1);
        t.chute(c.drop, { face: c.face, v: CHUTE_V, gradeOut: -0.1 });
        const f = t.last;
        est.cap(CHUTE_V);
        if (f) {
          const len = f.len;
          // Down the face on the brakes: the rider holds no more than the top of the window.
          est.seg(len, -c.drop / len);
          est.cap(CHUTE_V + 2);
        }
        grade = -0.1;
        tokens.push({ label: tokenName('chute'), s: s0 + 6 + (f ? f.len / 2 : 4), lat: 0, up: 1.3, score: 3 + p.a });
        seg(14, -0.1);
        break;
      }
      case 'P': {
        const hard = SPLIT_HARD_2[p.a - 1];
        const hardSide = splits % 2 === 0 ? 'left' : 'right';
        splits++;
        const laneW = Math.max(2.4, Math.max(3, W * 0.8), W / 2 - hard.island / 2);
        const c = hard.island / 2 + laneW / 2;
        const core = hard.len;
        const g0 = hard.jump ? -0.1 : -0.09;
        // Speed at the start of the core (after the split's opening), for sizing the hard lane.
        const ahead = new RollEstimate(est.v).seg(SPLIT_ENTRY_2, g0);
        let laneJump: { v: number; o: JumpOpts; shape: 'table' | 'gap' | 'drop'; lead: number } | null = null;
        if (p.a === 1 || p.a === 4 || p.a === 5) {
          const lead = p.a === 4 ? 2 : 3;
          const vIn = new RollEstimate(ahead.v).seg(lead, g0).v;
          const shape = p.a === 1 ? 'table' : p.a === 4 ? 'gap' : 'drop';
          const o: Omit<JumpOpts, 'v'> =
            p.a === 1 ? { lip: 18, window: 3.5, grade: g0 } : p.a === 4 ? { lip: 22, window: 3, grade: g0 } : { h: 1.0, window: 4, grade: -0.04, gradeOut: g0 };
          const sized = sizeJump(shape, o, vIn);
          laneJump = { ...sized, shape, lead };
        }
        const hardLane = (l: LaneBuilder): void => {
          if (laneJump) {
            l.seg(laneJump.lead, laneJump.shape === 'drop' ? { grade: -0.04 } : {});
            if (laneJump.shape === 'table') l.tabletop(laneJump.o);
            else if (laneJump.shape === 'gap') l.gap(laneJump.o);
            else l.drop({ ...laneJump.o, h: 1.0 });
          } else if (p.a === 2) {
            l.seg(2).rockGarden(18, { amp: 0.24, v: 6, safe: hardSide === 'left' ? 'right' : 'left' });
          } else {
            l.seg(1).bridge(22, 0.55, { deck: 1.0, rampIn: 3.5, rampOut: 3.5 });
          }
        };
        const easy = (l: LaneBuilder): void => {
          if (p.b === 1) {
            const n = Math.max(2, Math.floor((core - 3) / 9));
            l.seg(3).rollers(n, 0.38, 9);
          } else l.seg(core);
        };
        const coreStart = t.s + SPLIT_ENTRY_2;
        t.split(core, {
          hard: hardSide,
          grade: g0,
          entry: SPLIT_ENTRY_2,
          exit: SPLIT_EXIT_2,
          island: hard.island,
          names: hardSide === 'left' ? { left: hard.name, right: SPLIT_EASY_NAMES[p.b] } : { left: SPLIT_EASY_NAMES[p.b], right: hard.name },
          laneSurface: { [hardSide]: hard.surface, [hardSide === 'left' ? 'right' : 'left']: p.b === 2 ? 'grass' : undefined },
          islandStyle: hard.jump ? 'tape' : p.a === 2 || p.a === 5 ? 'rocks' : 'logs',
          bonus: 150 + p.a * 50,
          left: hardSide === 'left' ? hardLane : easy,
          right: hardSide === 'right' ? hardLane : easy,
        });
        // The safe lane (what most riders take): the split's shared ground, grass slower. When the
        // hard lane is a speed-designed jump, that ground follows it (its landing falls below grade).
        const easySurface = p.b === 2 ? 'grass' : 'dirt';
        est.seg(SPLIT_ENTRY_2, g0);
        if (laneJump) {
          const g = designJump(laneJump.shape, laneJump.o);
          jumps.push({ s: coreStart + laneJump.lead + g.lipAt, v: g.v, window: g.vMax - g.vMin, kind: laneJump.shape, lane: 'hard' });
          const leadGrade = laneJump.shape === 'drop' ? -0.04 : g0;
          const used = laneJump.lead + g.len;
          const coreLen = Math.max(core, used);
          const fall = laneJump.lead * leadGrade + g.fall + Math.max(0, core - used) * g0;
          est.seg(coreLen, fall / coreLen, easySurface);
        } else {
          est.seg(t.s - s0 - SPLIT_ENTRY_2 - SPLIT_EXIT_2, g0, easySurface);
        }
        est.seg(SPLIT_EXIT_2, g0);
        grade = g0;
        tokens.push({ label: tokenName('split'), s: s0 + SPLIT_ENTRY_2 + core / 2, lat: (hardSide === 'left' ? -1 : 1) * c, up: hard.up, score: 5 + p.a });
        seg(SPLIT_RUNOUT_2, -0.09);
        break;
      }
      case 'C':
        checkpoints++;
        t.checkpoint(`Split ${checkpoints}`);
        break;
    }
    spans.push({ s0, s1: t.s });
    if (autoAt.length && p.k !== 'C' && t.s >= autoAt[0] * total) {
      autoAt.shift();
      checkpoints++;
      t.checkpoint(`Split ${checkpoints}`);
    }
  }

  // Finish: a straight to settle, a wide flat finish line, then a long run-out to stop in.
  seg(24, -0.06, { sideSlope: 0 });
  seg(26, -0.03, { width: Math.max(6.5, W + 2.6) });
  const finishS = t.s;
  const time = est.t;
  t.finish();
  t.seg(RUNOUT_LEN_2, { grade: 0, width: Math.max(8, W + 4.6) });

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

  return {
    trail: t.build(),
    spans,
    finishS,
    tokens: chosen.length,
    checkpoints,
    est: { time, jumps, mean: finishS / Math.max(1, time), speeds },
  };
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

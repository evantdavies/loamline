/**
 * Seed + options -> a list of pieces that rides well.
 *
 * The rules are read off the nine hand-built trails:
 *  - a timber start deck and a steep roll-in, then a straight to settle (added by the compiler);
 *  - the trail alternates a bermed corner and a feature block, swinging either side of the fall
 *    line, so the heading stays within about ±95° of straight downhill;
 *  - every jump gets a straight, steeper run-in of 18-22 m straight before it, and lands onto a
 *    20 m run-out (the run-out is part of the jump piece) — never into a corner;
 *  - drops are built up to a flat lip and land on a steep transition;
 *  - jump lines are two or three jumps on straights with a short pedal between;
 *  - checkpoints sit between blocks, at about even spacing (2, or 3 on long trails);
 *  - a gentle last corner back to the fall line, then a wide flat finish and run-out.
 *
 * Difficulty only ever scales features inside ranges the hand-built trails already use; easy
 * trails get no gaps or kickers, small drops and low logs (with a ride-around).
 *
 * After building, the centreline is checked for crossing or crowding itself. If it does, the
 * plan is re-rolled from the same seed with an attempt counter, so every device gets the same
 * result; after enough attempts a gentle-turn fallback that cannot fold back is used.
 */
import { GenOptions, TrailLength } from './codec';
import { mix32, Rng } from './rng';
import { Piece, PieceKind, pieceLength, pieceTurn, THEME_IDS, TrailHeader, TURN_DEG } from './pieces';

export interface Plan {
  header: TrailHeader;
  pieces: Piece[];
}

type Block = 'table' | 'gap' | 'kicker' | 'line' | 'drop' | 'rollers' | 'rocks' | 'roots' | 'mud' | 'log' | 'bridge' | 'berms' | 'split';

const TARGET_LEN: Record<TrailLength, number> = { s: 480, m: 700, l: 960 };
/** Start (48 m) and finish straight (50 m) are added by the compiler. */
const FIXED_LEN = 98;
const HMAX = 95;

const STYLE_WEIGHTS: Record<string, Partial<Record<Block, number>>> = {
  f: { rollers: 5, table: 4, berms: 5, log: 2, drop: 2, bridge: 2, gap: 1, line: 1, kicker: 1, roots: 1, split: 3 },
  j: { table: 5, gap: 5, kicker: 3, line: 4, drop: 3, rollers: 2, berms: 1, bridge: 1, split: 3 },
  t: { rocks: 5, roots: 5, mud: 3, log: 3, bridge: 3, drop: 3, berms: 1, table: 1, rollers: 1, kicker: 1, split: 3 },
  x: { table: 3, gap: 2, kicker: 2, line: 1, drop: 2, rollers: 3, rocks: 2, roots: 2, mud: 1, log: 2, bridge: 2, berms: 2, split: 3 },
};

/** Hard-lane types (piece 'P', a = 1 table, 2 rock chute, 3 skinny, 4 gap, 5 drop) by difficulty. */
const SPLIT_HARD_BY_DIFF: number[][] = [[1], [1, 2, 3], [1, 2, 3, 4, 5], [2, 3, 4, 5], [2, 3, 4, 5]];
const SPLIT_HARD_BY_STYLE: Record<string, number[]> = { f: [1, 3], j: [1, 4, 5], t: [2, 3, 5], x: [1, 2, 3, 4, 5] };
const MAX_SPLITS: Record<TrailLength, number> = { s: 1, m: 2, l: 3 };

const STYLE_THEMES: Record<string, number[]> = {
  f: [0, 3, 4, 8],
  j: [1, 6, 5, 0],
  t: [2, 7, 8, 3],
  x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

/** Smallest and largest size of each sized feature at a difficulty (1..5). */
function range(kind: 'table' | 'gap' | 'kicker' | 'drop' | 'log' | 'rough' | 'roller', d: number): [number, number] | null {
  switch (kind) {
    // The XL table and gap (size 5) are builder-only: on the autopilot they were the only features
    // that ever came up short or long on one bike or another.
    case 'table':
      return [[1, 1], [1, 2], [2, 3], [3, 4], [4, 4]][d - 1] as [number, number];
    case 'gap':
      return d < 2 ? null : ([[1, 1], [1, 2], [2, 4], [3, 4]][d - 2] as [number, number]);
    case 'kicker':
      return d < 3 ? null : ([[1, 1], [1, 2], [2, 3]][d - 3] as [number, number]);
    case 'drop':
      return [[1, 1], [1, 2], [2, 3], [3, 4], [4, 5]][d - 1] as [number, number];
    case 'log':
      return [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]][d - 1] as [number, number];
    case 'rough':
      return d < 2 ? null : ([[1, 1], [1, 2], [2, 3], [3, 3]][d - 2] as [number, number]);
    case 'roller':
      return [[1, 1], [1, 2], [2, 3], [2, 3], [2, 3]][d - 1] as [number, number];
  }
}

export function headerFor(seed: number, o: GenOptions): TrailHeader {
  const r = new Rng(mix32(seed ^ 0x2545f491));
  const theme = o.theme >= 1 && o.theme <= THEME_IDS.length ? o.theme - 1 : r.pick(STYLE_THEMES[o.style] ?? STYLE_THEMES.x);
  let width: number;
  let slope: number;
  switch (o.style) {
    case 'f':
      width = 1;
      slope = r.int(0, 1);
      break;
    case 'j':
      width = 2;
      slope = 0;
      break;
    case 't':
      width = o.difficulty <= 1 ? 1 : 0;
      slope = r.int(1, 2);
      break;
    default:
      width = r.pick([1, 1, 2, 0]);
      slope = r.int(0, 1);
  }
  if (o.difficulty <= 1) width = Math.max(width, 1);
  return { theme, width, slope };
}

/**
 * One attempt at a plan. `attempt` 0 is the first try; later attempts re-roll the layout.
 * `gentle` makes a layout that cannot fold back on itself (used as the last resort).
 */
export function generatePlan(seed: number, o: GenOptions, attempt: number, gentle = false): Plan {
  const header = headerFor(seed, o);
  const r = new Rng(mix32(seed + Math.imul(attempt + 1, 0x9e3779b1)));
  const d = Math.max(1, Math.min(5, Math.round(o.difficulty)));
  const out: Piece[] = [];
  const push = (k: PieceKind, a = 0, b = 0): void => {
    out.push({ k, a, b });
  };
  const sized = (kind: Parameters<typeof range>[0]): number => {
    const rr = range(kind, d);
    return rr ? r.int(rr[0], rr[1]) : 1;
  };

  const target = TARGET_LEN[o.length] - FIXED_LEN;
  const nChecks = o.length === 'l' ? 3 : 2;
  let checksDone = 0;
  let len = 0;
  let heading = 0;
  let lastTurn = 0;
  let lastBlock: Block | null = null;
  const used = new Map<Block, number>();
  const add = (p: Piece): void => {
    out.push(p);
    len += pieceLength(p);
    heading += pieceTurn(p);
  };

  const weights: Partial<Record<Block, number>> = { ...(STYLE_WEIGHTS[o.style] ?? STYLE_WEIGHTS.x) };
  if (!range('gap', d)) delete weights.gap;
  if (!range('kicker', d)) delete weights.kicker;
  if (!range('rough', d)) {
    delete weights.rocks;
    delete weights.roots;
    delete weights.mud;
  }
  if (d < 2) delete weights.line;
  let splitsLeft = MAX_SPLITS[o.length];
  if (gentle) delete weights.split;
  if (Object.keys(weights).length < 3) weights.rollers = (weights.rollers ?? 0) + 3;

  const turn = (maxSize: number): void => {
    let dir: number;
    if (heading > 30) dir = -1;
    else if (heading < -30) dir = 1;
    else if (lastTurn !== 0) dir = r.chance(3, 4) ? -lastTurn : lastTurn;
    else dir = r.chance(1, 2) ? 1 : -1;
    const hmax = gentle ? 50 : HMAX;
    const top = gentle ? Math.min(2, maxSize) : d <= 1 ? Math.min(3, maxSize) : maxSize;
    let size = r.int(1, top);
    // Lean towards medium and sharp corners: they feel best and keep the trail compact.
    if (size === 1 && top >= 3 && r.chance(1, 2)) size = 2;
    while (size > 1 && Math.abs(heading + dir * TURN_DEG[size - 1]) > hmax) size--;
    if (Math.abs(heading + dir * TURN_DEG[size - 1]) > hmax) dir = -dir;
    add({ k: dir > 0 ? 'L' : 'R', a: size, b: 0 });
    lastTurn = dir;
  };

  const runIn = (): void => add({ k: 'S', a: r.int(3, 4), b: r.int(3, d >= 3 ? 4 : 3) });

  const block = (b: Block): void => {
    switch (b) {
      case 'table':
        // Tables ride best off a steady -10 % run-in, like the hand-built ones.
        add({ k: 'S', a: r.int(3, 4), b: 3 });
        add({ k: 'A', a: sized('table'), b: 0 });
        break;
      case 'gap':
        add({ k: 'S', a: 4, b: 4 });
        add({ k: 'G', a: sized('gap'), b: 0 });
        break;
      case 'kicker':
        add({ k: 'S', a: r.int(3, 4), b: 3 });
        add({ k: 'J', a: sized('kicker'), b: 0 });
        break;
      case 'line': {
        const n = d >= 4 && r.chance(1, 2) ? 3 : 2;
        runIn();
        for (let i = 0; i < n; i++) {
          if (i > 0) add({ k: 'S', a: r.int(2, 3), b: 2 });
          const useGap = range('gap', d) && r.chance(1, 2);
          add(useGap ? { k: 'G', a: sized('gap'), b: 0 } : { k: 'A', a: sized('table'), b: 0 });
        }
        break;
      }
      case 'drop':
        add({ k: 'S', a: r.int(2, 3), b: 2 });
        add({ k: 'D', a: sized('drop'), b: 0 });
        break;
      case 'rollers':
        add({ k: 'S', a: r.int(1, 2), b: 2 });
        add({ k: 'O', a: r.int(3, d >= 3 ? 5 : 4), b: sized('roller') });
        add({ k: 'S', a: 1, b: 2 });
        break;
      case 'rocks':
        add({ k: 'S', a: r.int(1, 2), b: 2 });
        add({ k: 'K', a: r.int(1, 3), b: sized('rough') });
        break;
      case 'roots':
        add({ k: 'S', a: 1, b: 2 });
        add({ k: 'T', a: r.int(1, 3), b: 0 });
        if (r.chance(1, 2)) add({ k: 'W', a: sized('log'), b: r.int(0, 1) });
        else add({ k: 'S', a: r.int(1, 2), b: 3 });
        break;
      case 'mud':
        add({ k: 'S', a: 1, b: 3 });
        add({ k: 'M', a: r.int(1, 3), b: 0 });
        add({ k: 'S', a: r.int(1, 2), b: 3 });
        break;
      case 'log': {
        add({ k: 'S', a: r.int(2, 4), b: d <= 1 ? 1 : 2 });
        const n = d <= 2 && r.chance(1, 2) ? 2 : 1;
        let side = r.int(0, 1);
        for (let i = 0; i < n; i++) {
          if (i > 0) add({ k: 'S', a: r.int(2, 3), b: 1 });
          add({ k: 'W', a: sized('log'), b: side });
          side = 1 - side;
        }
        break;
      }
      case 'bridge':
        add({ k: 'B', a: r.int(1, 3), b: d >= 3 && r.chance(1, 3) ? 1 : 0 });
        break;
      case 'split': {
        const allowed = SPLIT_HARD_BY_DIFF[d - 1];
        const liked = allowed.filter((h) => (SPLIT_HARD_BY_STYLE[o.style] ?? allowed).includes(h));
        const hard = r.pick(liked.length ? liked : allowed);
        const easy = o.style === 'f' || o.style === 'j' || d <= 1 ? (r.chance(3, 4) ? 1 : 0) : r.pick([0, 1, 2]);
        // Jump lanes get a real run-in; the split's own 16 m opening is not enough on its own.
        // Riders need to be straight and settled to pick a lane past the signs on the island nose.
        if (hard === 1 || hard === 4) add({ k: 'S', a: r.int(3, 4), b: 3 });
        else add({ k: 'S', a: r.int(3, 4), b: 2 });
        add({ k: 'P', a: hard, b: easy });
        splitsLeft--;
        if (splitsLeft <= 0) delete weights.split;
        break;
      }
      case 'berms':
        turn(d >= 3 ? 3 : 2);
        add({ k: 'S', a: 1, b: 2 });
        break;
    }
  };

  // Settle after the roll-in, then open with a block.
  add({ k: 'S', a: r.int(2, 5), b: 2 });
  let first = true;
  let guard = 0;
  while (len < target && guard++ < 60) {
    if (!first) {
      turn(4);
      add({ k: 'S', a: r.int(1, 2), b: 2 });
    }
    first = false;
    // Pick a block: not the same one twice running, and not one style element over and over.
    const w: Partial<Record<Block, number>> = {};
    for (const key of Object.keys(weights) as Block[]) {
      if (key === lastBlock) continue;
      const n = used.get(key) ?? 0;
      w[key] = Math.max(1, (weights[key] ?? 0) * 3 - n * 2);
    }
    const b = r.weighted(w);
    block(b);
    used.set(b, (used.get(b) ?? 0) + 1);
    lastBlock = b;
    // Checkpoint between blocks once we pass the next fraction of the trail.
    if (checksDone < nChecks && len >= ((checksDone + 1) / (nChecks + 1)) * target) {
      push('C');
      checksDone++;
    }
  }
  while (checksDone < 2) {
    add({ k: 'S', a: 2, b: 2 });
    push('C');
    checksDone++;
  }
  // Swing back towards the fall line for the finish.
  if (Math.abs(heading) > 20) {
    const dir = heading > 0 ? -1 : 1;
    let size = 2;
    while (size > 1 && Math.abs(heading + dir * TURN_DEG[size - 1]) > Math.abs(heading)) size--;
    add({ k: dir > 0 ? 'L' : 'R', a: size, b: 0 });
  }
  add({ k: 'S', a: r.int(2, 3), b: 2 });
  return { header, pieces: out };
}

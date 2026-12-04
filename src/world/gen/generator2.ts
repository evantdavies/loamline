/**
 * Seed + options -> a list of pieces, version 2 (the realism overhaul: speed comes from the hill).
 *
 * The same shape as version 1 (generator.ts, untouched so `gen:1` ids keep building what they
 * always did): a roll-in, then bermed corners alternating with feature blocks, swinging either side
 * of the fall line; checkpoints between blocks; a last corner back to the fall line and a finish.
 * What changed:
 *  - grades are those of real trails (compile2.ts: 9-13 % between features, 13-16 % run-ins, steeper
 *    on technical trails), so a rider coasting off the brakes keeps rolling and every piece can be
 *    sized for the speed it gives (the compiler does the sizing; this file only picks pieces);
 *  - difficulty picks bigger jumps (steeper lips, narrower sweet spots) with steeper run-ins to
 *    carry them, gaps from level 3, step-downs from level 2, and chutes on technical trails;
 *  - every gap in the main line has a filled-in chicken strip (compile2.ts), so a slow rider rolls it.
 */
import { GenOptions, TrailLength } from './codec';
import { mix32, Rng } from './rng';
import { headerFor, Plan } from './generator';
import { Piece, PieceKind, pieceTurn, TURN_DEG } from './pieces';
import { pieceLength2 } from './compile2';

type Block = 'table' | 'gap' | 'step' | 'line' | 'drop' | 'rollers' | 'rocks' | 'roots' | 'mud' | 'log' | 'bridge' | 'berms' | 'split' | 'chute';

const TARGET_LEN: Record<TrailLength, number> = { s: 500, m: 720, l: 980 };
/** Start (48 m) and finish straight (50 m) are added by the compiler. */
const FIXED_LEN = 98;
const HMAX = 95;

const STYLE_WEIGHTS: Record<string, Partial<Record<Block, number>>> = {
  f: { rollers: 5, table: 5, berms: 5, step: 3, log: 1, drop: 2, bridge: 2, gap: 1, line: 2, roots: 1, split: 3 },
  j: { table: 5, gap: 5, step: 4, line: 5, drop: 3, rollers: 2, berms: 1, bridge: 1, split: 3 },
  t: { rocks: 5, roots: 5, chute: 5, mud: 2, log: 3, bridge: 2, drop: 3, berms: 1, step: 1, table: 1, split: 3 },
  x: { table: 3, gap: 2, step: 2, line: 2, drop: 2, rollers: 3, rocks: 2, roots: 2, chute: 2, mud: 1, log: 2, bridge: 2, berms: 2, split: 3 },
};

/** Hard-lane types (piece 'P', a = 1 table, 2 rock chute, 3 skinny, 4 gap, 5 drop) by difficulty. */
const SPLIT_HARD_BY_DIFF: number[][] = [[1], [1, 2, 3], [1, 2, 3, 5], [1, 2, 3, 4, 5], [2, 3, 4, 5]];
const SPLIT_HARD_BY_STYLE: Record<string, number[]> = { f: [1, 3], j: [1, 4, 5], t: [2, 3, 5], x: [1, 2, 3, 4, 5] };
const MAX_SPLITS: Record<TrailLength, number> = { s: 1, m: 2, l: 3 };

type Sized = 'table' | 'gap' | 'step' | 'drop' | 'log' | 'rough' | 'roller' | 'chute';

/** Smallest and largest size of each sized feature at a difficulty (1..5); null = not at this level. */
function range(kind: Sized, d: number): [number, number] | null {
  switch (kind) {
    case 'table':
      return [[1, 2], [1, 3], [2, 4], [3, 5], [4, 5]][d - 1] as [number, number];
    case 'gap':
      return d < 3 ? null : ([[1, 2], [2, 4], [3, 5]][d - 3] as [number, number]);
    case 'step':
      return d < 2 ? null : ([[1, 1], [1, 2], [2, 3], [2, 3]][d - 2] as [number, number]);
    case 'drop':
      return [[1, 1], [1, 2], [2, 3], [3, 4], [4, 5]][d - 1] as [number, number];
    case 'log':
      return [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]][d - 1] as [number, number];
    case 'rough':
      return d < 2 ? null : ([[1, 1], [1, 2], [2, 3], [3, 3]][d - 2] as [number, number]);
    case 'roller':
      return [[1, 1], [1, 2], [2, 3], [2, 3], [2, 3]][d - 1] as [number, number];
    case 'chute':
      return d < 2 ? null : ([[1, 1], [1, 2], [2, 3], [2, 3]][d - 2] as [number, number]);
  }
}

/**
 * One attempt at a plan. `attempt` 0 is the first try; later attempts re-roll the layout.
 * `gentle` makes a layout that cannot fold back on itself (used as the last resort).
 */
export function generatePlan2(seed: number, o: GenOptions, attempt: number, gentle = false): Plan {
  const header = headerFor(seed, o);
  const r = new Rng(mix32((seed ^ 0x6a09e667) + Math.imul(attempt + 1, 0x9e3779b1)));
  const d = Math.max(1, Math.min(5, Math.round(o.difficulty)));
  const out: Piece[] = [];
  const push = (k: PieceKind, a = 0, b = 0): void => {
    out.push({ k, a, b });
  };
  const sized = (kind: Sized): number => {
    const rr = range(kind, d);
    return rr ? r.int(rr[0], rr[1]) : 1;
  };
  // Grades (index into STRAIGHT_GRADE_2: 2 = 9 %, 3 = 11 %, 4 = 13 %, 5 = 16 %, 6 = 20 %).
  const tech = o.style === 't';
  const cruise = (): number => (tech ? r.int(3, d >= 3 ? 5 : 4) : d <= 1 ? r.int(2, 3) : 3);
  const runInGrade = (big: boolean): number => (big && d >= 4 ? 5 : d <= 1 ? 3 : 4);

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
    len += pieceLength2(p);
    heading += pieceTurn(p);
  };

  const weights: Partial<Record<Block, number>> = { ...(STYLE_WEIGHTS[o.style] ?? STYLE_WEIGHTS.x) };
  if (!range('gap', d)) delete weights.gap;
  if (!range('step', d)) delete weights.step;
  if (!range('chute', d)) delete weights.chute;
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
    if (size === 1 && top >= 3 && r.chance(1, 2)) size = 2;
    while (size > 1 && Math.abs(heading + dir * TURN_DEG[size - 1]) > hmax) size--;
    if (Math.abs(heading + dir * TURN_DEG[size - 1]) > hmax) dir = -dir;
    add({ k: dir > 0 ? 'L' : 'R', a: size, b: 0 });
    lastTurn = dir;
  };

  const jumpPiece = (allowGap: boolean): Piece => {
    if (allowGap && range('gap', d) && r.chance(1, 2)) return { k: 'G', a: sized('gap'), b: 0 };
    return { k: 'A', a: sized('table'), b: 0 };
  };

  const block = (b: Block): void => {
    switch (b) {
      case 'table': {
        const a = sized('table');
        add({ k: 'S', a: r.int(3, 4), b: runInGrade(a >= 4) });
        add({ k: 'A', a, b: 0 });
        break;
      }
      case 'gap': {
        const a = sized('gap');
        add({ k: 'S', a: 4, b: runInGrade(a >= 4) });
        add({ k: 'G', a, b: 0 });
        break;
      }
      case 'step':
        add({ k: 'S', a: r.int(3, 4), b: runInGrade(false) });
        add({ k: 'J', a: sized('step'), b: 0 });
        break;
      case 'line': {
        const n = d >= 4 && r.chance(1, 2) ? 3 : 2;
        add({ k: 'S', a: r.int(3, 4), b: runInGrade(d >= 4) });
        for (let i = 0; i < n; i++) {
          if (i > 0) add({ k: 'S', a: r.int(2, 3), b: runInGrade(false) });
          add(jumpPiece(true));
        }
        break;
      }
      case 'drop':
        add({ k: 'S', a: r.int(2, 3), b: cruise() });
        add({ k: 'D', a: sized('drop'), b: 0 });
        break;
      case 'rollers':
        add({ k: 'S', a: r.int(1, 2), b: 3 });
        add({ k: 'O', a: r.int(3, d >= 3 ? 5 : 4), b: sized('roller') });
        add({ k: 'S', a: 1, b: 3 });
        break;
      case 'rocks':
        add({ k: 'S', a: r.int(1, 2), b: cruise() });
        add({ k: 'K', a: r.int(1, 3), b: sized('rough') });
        break;
      case 'roots':
        // Arrive steady (9 %): braking hard onto roots washes the front out.
        add({ k: 'S', a: r.int(1, 2), b: 2 });
        add({ k: 'T', a: r.int(1, 3), b: 0 });
        // A log after the roots, never straight off them: the rider needs the wheels settled to hop.
        add({ k: 'S', a: r.int(1, 2), b: 3 });
        if (r.chance(1, 2)) add({ k: 'W', a: sized('log'), b: r.int(0, 1) });
        break;
      case 'mud':
        add({ k: 'S', a: 1, b: 4 });
        add({ k: 'M', a: r.int(1, 3), b: 0 });
        add({ k: 'S', a: r.int(1, 2), b: 4 });
        break;
      case 'log': {
        add({ k: 'S', a: r.int(2, 4), b: d <= 1 ? 2 : 3 });
        const n = d <= 2 && r.chance(1, 2) ? 2 : 1;
        let side = r.int(0, 1);
        for (let i = 0; i < n; i++) {
          if (i > 0) add({ k: 'S', a: r.int(2, 3), b: 3 });
          add({ k: 'W', a: sized('log'), b: side });
          side = 1 - side;
        }
        break;
      }
      case 'bridge':
        add({ k: 'B', a: r.int(1, 3), b: d >= 3 && r.chance(1, 3) ? 1 : 0 });
        break;
      case 'chute':
        add({ k: 'S', a: r.int(1, 2), b: 3 });
        add({ k: 'H', a: sized('chute'), b: 0 });
        break;
      case 'split': {
        const allowed = SPLIT_HARD_BY_DIFF[d - 1];
        const liked = allowed.filter((h) => (SPLIT_HARD_BY_STYLE[o.style] ?? allowed).includes(h));
        const hard = r.pick(liked.length ? liked : allowed);
        const easy = o.style === 'f' || o.style === 'j' || d <= 1 ? (r.chance(3, 4) ? 1 : 0) : r.pick([0, 1, 2]);
        // Jump lanes get a real run-in; riders need to be straight and settled to pick a lane.
        add({ k: 'S', a: r.int(3, 4), b: hard === 1 || hard === 4 ? runInGrade(false) : 3 });
        add({ k: 'P', a: hard, b: easy });
        splitsLeft--;
        if (splitsLeft <= 0) delete weights.split;
        break;
      }
      case 'berms':
        turn(d >= 3 ? 3 : 2);
        add({ k: 'S', a: 1, b: 3 });
        break;
    }
  };

  // Settle after the roll-in, then open with a block.
  add({ k: 'S', a: r.int(2, 5), b: 3 });
  let first = true;
  let guard = 0;
  while (len < target && guard++ < 60) {
    if (!first) {
      turn(4);
      add({ k: 'S', a: r.int(1, 2), b: cruise() });
    }
    first = false;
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
    if (checksDone < nChecks && len >= ((checksDone + 1) / (nChecks + 1)) * target) {
      push('C');
      checksDone++;
    }
  }
  while (checksDone < 2) {
    add({ k: 'S', a: 2, b: 3 });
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
  add({ k: 'S', a: r.int(2, 3), b: 3 });
  return { header, pieces: out };
}

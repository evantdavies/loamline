/**
 * Plain-language checks for trails made in the builder (version 2 trails: speed comes from the
 * hill, see compile2.ts). Pure (Node tests use it).
 */
import { checkLayout, CompiledTrail, Piece, PIECE_SPECS, TrailHeader } from './pieces';
import { compileTrail2 } from './compile2';

export interface BuilderWarning {
  /** Index of the piece the warning is about, or -1 for the whole trail. */
  piece: number;
  text: string;
  /** 'error' for things that make the trail unfair or broken, 'warn' for advice. */
  level: 'error' | 'warn';
}

function pieceAt(c: CompiledTrail, s: number): number {
  for (let i = 0; i < c.spans.length; i++) if (s >= c.spans[i].s0 && s <= c.spans[i].s1 && c.spans[i].s1 > c.spans[i].s0) return i;
  return -1;
}

export function builderWarnings(header: TrailHeader, pieces: readonly Piece[], compiled?: CompiledTrail): BuilderWarning[] {
  const out: BuilderWarning[] = [];
  if (pieces.length === 0) {
    out.push({ piece: -1, level: 'warn', text: 'Add some pieces: a straight, a turn and a jump make a good start.' });
    return out;
  }
  const c = compiled ?? compileTrail2(header, pieces);
  const name = (i: number): string => `${PIECE_SPECS[pieces[i].k].name} (${i + 1})`;

  const lay = checkLayout(c.trail, 30);
  const seen = new Set<number>();
  for (const k of lay.clashes) {
    const a = pieceAt(c, k.s);
    const b = pieceAt(c, k.other);
    const key = b * 1000 + a;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      piece: b,
      level: 'error',
      text: `The trail crosses or runs too close to itself${b >= 0 ? ` at ${name(b)}` : ''}${a >= 0 ? `, next to ${name(a)}` : ''}. Turn the other way or add a straight.`,
    });
  }

  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    const prev = i > 0 ? pieces[i - 1] : null;
    // Jumps need a straight run-in of 11 % or steeper (the generator uses 18-22 m at 11-16 %): every
    // jump is built for the speed arriving, but a rider needs to be straight and settled at the lip.
    if (p.k === 'A' || p.k === 'G' || p.k === 'J') {
      const goodRunIn = prev && prev.k === 'S' && prev.a >= 3 && prev.b >= 3;
      const chained = prev && prev.k === 'S' && prev.a >= 2 && prev.b >= 2 && i > 1 && (pieces[i - 2].k === 'A' || pieces[i - 2].k === 'G');
      if (!goodRunIn && !chained && i > 0) {
        out.push({
          piece: i,
          level: p.k === 'A' ? 'warn' : 'error',
          text: `${name(i)} has no run-in: put a Straight of at least 18 m with Slope 11 % or steeper right before it${p.k === 'A' ? ', or riders will land on the deck' : ', or riders will come up short'}.`,
        });
      } else if (i === 0 && p.k !== 'A') {
        // The roll-in from the start deck is a good run-in for a tabletop, not quite for a gap.
        out.push({ piece: i, level: 'warn', text: `${name(i)} straight after the start is a big ask: add a Straight before it.` });
      }
    }
    if (p.k === 'P' && (p.a === 1 || p.a === 4) && i > 0 && !(prev && prev.k === 'S' && prev.a >= 3 && prev.b >= 3)) {
      out.push({ piece: i, level: 'warn', text: `${name(i)}: the jump in the hard lane needs a run-in. Put a Straight of at least 18 m, Slope 11 % or steeper, before it.` });
    }
    if (p.k === 'S' && p.b >= 6 && p.a >= 5) {
      out.push({ piece: i, level: 'warn', text: `${name(i)} is very steep for a long way: riders will be flying into whatever comes next.` });
    }
    if ((p.k === 'L' || p.k === 'R') && p.a >= 3 && prev && prev.k === 'S' && prev.b >= 5) {
      out.push({ piece: i, level: 'warn', text: `${name(i)} is a sharp turn straight after a steep straight: too fast to make it. Add a flatter straight first.` });
    }
    if ((p.k === 'L' || p.k === 'R') && prev && (prev.k === 'D') && p.a >= 3) {
      out.push({ piece: i, level: 'warn', text: `${name(i)}: a sharp turn right after a drop is hard to hold. Add a straight between them.` });
    }
    if (p.k === 'W' && prev && (prev.k === 'L' || prev.k === 'R')) {
      out.push({ piece: i, level: 'warn', text: `${name(i)} comes straight out of a corner: riders need a straight to line up a hop.` });
    }
    if (p.k === 'S' && p.b <= 1 && p.a >= 3) {
      out.push({ piece: i, level: 'warn', text: `${name(i)} is too gentle to keep rolling: riders slow down on anything under about 8 %. Make it steeper or shorter.` });
    }
    if ((p.k === 'L' || p.k === 'R') && p.a >= 3 && prev && prev.k === 'H') {
      out.push({ piece: i, level: 'warn', text: `${name(i)} comes right at the bottom of a chute: riders arrive fast. Add a straight between them.` });
    }
    if (p.k === 'C' && prev && prev.k === 'C') {
      out.push({ piece: i, level: 'warn', text: `Two checkpoints in a row (${i} and ${i + 1}).` });
    }
  }

  if (c.finishS < 200) out.push({ piece: -1, level: 'warn', text: `Short trail (${Math.round(c.finishS)} m to the finish). Add a few more pieces.` });
  if (!pieces.some((p) => p.k === 'C')) out.push({ piece: -1, level: 'warn', text: 'No checkpoints: they will be added at even spacing.' });
  return out;
}

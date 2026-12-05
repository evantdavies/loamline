import { makeRng } from '../noise';
import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// MOSSBACK — technical singletrack through old-growth forest. A worn line under two metres wide,
// benched into a steep, damp hillside: traverses across the slope with the bank at your shoulder and
// the ground falling away on the other side, short pitches straight down the fall line, webs of wet
// roots from the trees above, mossy rock gardens with a straight line and a clean one, braking bumps
// into tight flat corners, two rutted switchbacks, off-camber banks, two short chutes and two small
// drops. Slow and deliberate: the rider picks lines and manages speed, and the hill never lets go
// for long. Set pieces: the Long Ladder (a raised timber bridge along the slope), the Root Stair (a
// root web down a steep pitch straight into a chute), the Mossback itself (a moss-covered rock roll),
// and the split: the bog, or the skinny over it.
// -------------------------------------------------------------------------------------------
/**
 * A web of roots for `techRoots({ place })`, the trees on the left: thick roots from the bank running
 * down the trail across its left half, and thinner ones from the trees below crossing them nearly square
 * over the right half, where the clean line goes.
 */
function rootWeb(len: number, seed: number): { d: number; lat: number; angle: number; len: number; thick: number }[] {
  const rng = makeRng(seed);
  const out: { d: number; lat: number; angle: number; len: number; thick: number }[] = [];
  for (let d = 0.9 + rng() * 0.5; d < len - 1.2; d += 0.85 + rng() * 0.7) {
    // From under the bank (1.3 m left) to past the middle: the straight line meets them at their thickest.
    const tip = 0.2 + rng() * 0.15;
    const angle = 24 + rng() * 16;
    out.push({ d, lat: (tip - 1.3) / 2, angle, len: (tip + 1.3) / Math.sin((angle * Math.PI) / 180), thick: 0.09 + rng() * 0.045 });
    if (rng() < 0.4) {
      const end = -0.35 + rng() * 0.25;
      const a2 = 64 + rng() * 22;
      out.push({ d: d + 0.35 + rng() * 0.4, lat: (end + 1.3) / 2, angle: -a2, len: (1.3 - end) / Math.sin((a2 * Math.PI) / 180), thick: 0.03 + rng() * 0.018 });
    }
  }
  return out;
}

export const MOSSBACK: ZoneDesign = {
  theme: 'forest',
  seed: 29,
  hill: { relief: 8, crags: 0.7 },
  build: () => {
    const t = new TrailBuilder({ y: 210, heading: 0, width: 2.4, fit: TRAIL_FIT.mossback });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    // Tread widths: a worn line between the trees, wider only where a piece needs the room.
    const TREAD = 1.8; // singletrack
    const NARROW = 1.6; // the tightest traverses and run-ins
    const ROOM = 2.2; // corners, rough pieces and split entries
    const WIDE = 2.6; // drops, log hops and the rock roll
    const HAIRPIN = 2.6; // switchback apexes
    const TRAV = -0.14; // the traverses across the slope
    const BENCH = -0.075; // recovery
    const TIGHT = 5.5; // radius of the tight flat corners at the foot of each pitch, metres
    const EASY = 8; // the gentler corners into each pitch
    const VERGE = 0.35; // all that is left beside the tread before the bank or the drop
    // The hill is steeper than the line of the trail alone makes it: the traverses are cut into it,
    // uphill on the left (L) or the right (R); the pitches between them run down the fall line.
    const L = -0.38;
    const R = 0.38;
    const BUMPS = 0.05; // braking bumps into the tight corners
    const RUT = 0.04; // worn through the hairpins and the tight corners

    // A: gate, then drop in down the fall line and onto the first traverse: wet roots straight away.
    t.seg(12, { grade: -0.01 });
    t.seg(18, { grade: -0.2, width: TREAD, bench: VERGE, sideSlope: 0 });
    t.flatCorner(60, EASY, { v: 6, grade: -0.12, width: ROOM, sideSlope: L });
    t.seg(8, { grade: TRAV, width: TREAD });
    // Roots from the trees on the bank above, thick and running along the line under it; they thin out
    // and cross square on the outside, at the edge of the drop.
    t.techRoots(16, { v: 5, from: 'left', width: 2.0, grade: -0.16, density: 0.95, stones: 0.2 });
    t.seg(10, { grade: -0.11, width: NARROW });
    t.flatCorner(-25, EASY, { v: 6, grade: -0.12, width: TREAD, sideSlope: 0 });

    // Down the fall line: Fern Gully, a mossy rock garden (straight down the middle runs into the
    // blocks; the clean line is down the left), then a short chute.
    t.seg(8, { grade: -0.17, bumps: 0.03 });
    t.techRocks(22, { v: 5, size: [0.18, 0.3], density: 1.2, clean: 'left', width: ROOM, grade: -0.18 });
    bell('Fern Gully', 0.8, 1.5, -11);
    t.seg(8, { grade: -0.12, width: TREAD, rut: 0.03 });
    t.chute(4, { face: -0.45, v: 5, gradeOut: BENCH });
    t.seg(6, { grade: BENCH });
    t.seg(6, { grade: BENCH, bumps: BUMPS });
    t.flatCorner(-95, TIGHT, { v: 4.5, grade: -0.09, width: ROOM, rut: RUT, sideSlope: R });

    // B: a small drop off a stump bench, onto a bench before the first switchback.
    t.seg(22, { grade: TRAV, width: NARROW });
    t.drop({ fit: 'stump', v: 5.5, h: 1.0, window: 3.5, grade: -0.1, gradeOut: BENCH, width: WIDE });
    bell('Stump Drop', 0, 2.0, -(t.last?.len ?? 10) + (t.last?.lipAt ?? 3) + 2);
    t.seg(6, { grade: BENCH, width: TREAD });
    t.seg(10, { grade: BENCH, bumps: BUMPS });
    t.switchback(120, { radius: 5.2, v: 4, grade: -0.08, width: HAIRPIN, rut: RUT, sideSlope: 0 });

    // C: an off-camber bank of moss and roots, then the Long Ladder along the slope.
    t.seg(8, { grade: TRAV, width: TREAD, sideSlope: L });
    t.offCamber(26, { tilt: 10, low: 'right', v: 5.5, grade: -0.13 });
    t.seg(8, { grade: -0.1 });
    t.checkpoint('Split 1');
    t.seg(6, { grade: -0.09, width: ROOM });
    t.bridge(34, 1.4, { grade: -0.09, deck: 2.6 });
    bell('Long Ladder', 0, 2.9, -17);
    t.seg(10, { grade: -0.1, width: TREAD });
    t.flatCorner(-25, EASY, { v: 6, grade: -0.12, sideSlope: 0 });

    // The Root Stair: a web of roots down a 20 % pitch, straight into a chute, a bench to recover.
    t.seg(8, { grade: -0.16, width: NARROW });
    t.techRoots(20, { v: 5, from: 'left', width: 2.0, grade: -0.2, place: rootWeb(20, 2903), stones: 0.25 });
    t.seg(5, { grade: -0.15, width: TREAD, rut: 0.03 });
    t.chute(5, { face: -0.5, v: 5, gradeOut: BENCH });
    t.seg(8, { grade: BENCH });
    t.seg(8, { grade: BENCH, bumps: BUMPS });
    t.flatCorner(-95, TIGHT, { v: 4.5, grade: -0.09, width: ROOM, rut: RUT, sideSlope: R });

    // D: a rock garden across the slope, the clean line along the bank on the right.
    t.seg(8, { grade: TRAV, width: TREAD });
    t.techRocks(20, { v: 5, size: [0.18, 0.3], clean: 'right', width: ROOM, grade: -0.17 });
    t.seg(20, { grade: -0.1, width: TREAD });
    t.flatCorner(25, EASY, { v: 6, grade: -0.12, sideSlope: 0 });

    // The Mossback: a moss-covered boulder the trail rolls straight down, then a bench.
    t.seg(10, { grade: -0.14, width: NARROW });
    t.slab(5, { face: -0.6, v: 4.5, gradeOut: BENCH, width: WIDE });
    bell('The Mossback', 0, 1.5, -6);
    t.seg(6, { grade: BENCH, width: TREAD });
    t.seg(8, { grade: BENCH, bumps: BUMPS });
    t.checkpoint('Split 2');
    t.flatCorner(95, TIGHT, { v: 4.5, grade: -0.09, width: ROOM, rut: RUT, sideSlope: L });

    // E: a fallen trunk to hop out of the corner, then the fern traverse, roots all the way to the
    // second switchback.
    t.seg(6, { grade: -0.08, width: WIDE });
    t.log(0.35, { side: -1 });
    t.seg(6, { grade: TRAV });
    t.seg(4, { grade: TRAV, width: TREAD });
    t.techRoots(16, { v: 5, from: 'left', width: 2.0, grade: -0.15, density: 0.9 });
    t.seg(6, { grade: BENCH, width: TREAD });
    t.seg(8, { grade: BENCH, bumps: BUMPS });
    t.switchback(-120, { radius: 5.2, v: 4, grade: -0.08, width: HAIRPIN, rut: RUT, sideSlope: 0 });

    // F: an off-camber moss bank, then down the fall line to the bog.
    t.seg(8, { grade: TRAV, width: TREAD, sideSlope: R });
    t.offCamber(20, { tilt: 9, low: 'left', v: 6, grade: -0.14 });
    t.seg(10, { grade: -0.11, width: NARROW });
    t.flatCorner(25, EASY, { v: 6, grade: -0.12, width: TREAD, sideSlope: 0 });

    // The bog, or the skinny over it.
    t.seg(8, { grade: -0.15, width: ROOM, bench: false });
    t.split(26, {
      hard: 'right',
      grade: -0.14,
      entry: 14,
      exit: 15,
      laneWidth: 2.8,
      names: { left: 'BOG', right: 'SKINNY' },
      laneSurface: { left: 'mud' },
      islandStyle: 'logs',
      bonus: 300,
      left: (l) => {
        l.mud(26);
        l.mark('token', { label: 'Bog Line', lat: 0, up: 1.4, at: -13 });
      },
      right: (l) => l.seg(2).bridge(22, 0.55, { deck: 1.0, rampIn: 3.5, rampOut: 3.5 }),
    });
    // Out of the lanes onto one line again: room to merge, then braking bumps into the corner.
    t.seg(4, { grade: BENCH, bench: VERGE });
    t.seg(6, { grade: BENCH, bumps: BUMPS });
    t.flatCorner(95, TIGHT, { v: 4.5, grade: -0.09, rut: RUT, sideSlope: L });

    // G: last traverse to the finish: a log to hop, the root drop, a last web of roots, and out.
    t.seg(8, { grade: -0.15, width: TREAD });
    t.seg(6, { grade: -0.08, width: WIDE });
    t.log(0.3, { side: 1 });
    t.seg(12, { grade: -0.12 });
    t.drop({ fit: 'rootDrop', v: 6, h: 1.2, window: 3.5, grade: -0.1, gradeOut: BENCH });
    t.seg(6, { grade: -0.08, width: TREAD });
    t.techRoots(12, { v: 6, from: 'left', width: 2.0, grade: -0.08, thick: [0.06, 0.1], density: 0.8 });
    t.seg(4, { grade: -0.07, width: TREAD });
    t.seg(24, { turn: -60, grade: -0.06, sideSlope: 0 });
    t.seg(22, { grade: -0.03, width: 6, bench: false });
    t.finish();
    t.seg(36, { grade: 0.0, width: 8 });
    return t.build();
  },
};

import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// MOSSBACK — technical singletrack through old-growth forest. A narrow tread benched into a
// steep, damp hillside: traverses across the slope, short pitches straight down the fall line,
// wet root lattices, rock gardens with a fast and a smooth line, tight flat corners you brake
// for, two switchbacks, off-camber banks, two short chutes and two small drops. Slow and
// deliberate: the rider picks lines and manages speed, and the hill never lets go for long.
// Set pieces: the Long Ladder (a raised timber bridge along the slope), the Root Stair (a root
// lattice down a steep pitch straight into a chute), the Mossback itself (a moss-covered rock
// roll), and the split: the bog, or the skinny over it.
// -------------------------------------------------------------------------------------------
export const MOSSBACK: ZoneDesign = {
  theme: 'forest',
  seed: 29,
  hill: { relief: 8, crags: 0.7 },
  build: () => {
    const t = new TrailBuilder({ y: 210, heading: 0, width: 2.8, fit: TRAIL_FIT.mossback });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    const TREAD = 2.8; // singletrack
    const TRAV = -0.14; // the traverses across the slope
    const BENCH = -0.075; // recovery
    const TIGHT = 5.5; // radius of the tight flat corners at the foot of each pitch, metres
    const EASY = 8; // the gentler corners into each pitch

    // A: gate, then drop in down the fall line and onto the first traverse: wet roots straight away.
    t.seg(12, { grade: -0.01 });
    t.seg(18, { grade: -0.2 });
    t.flatCorner(60, EASY, { v: 6, grade: -0.12 });
    t.seg(8, { grade: TRAV });
    t.rootLattice(16, { amp: 0.12, v: 5.5, grade: -0.16 });
    t.seg(10, { grade: -0.11 });
    t.flatCorner(-25, EASY, { v: 6, grade: -0.12 });

    // Down the fall line: a rock garden (fast straight through, smoother down the left), a short chute.
    t.seg(8, { grade: -0.17 });
    t.rockGarden(22, { amp: 0.26, safe: 'left', v: 6, grade: -0.18, width: 3.6 });
    bell('Fern Gully', 0.8, 1.5, -11);
    t.seg(8, { grade: -0.12, width: TREAD });
    t.chute(4, { face: -0.45, v: 5, gradeOut: BENCH });
    t.seg(12, { grade: BENCH });
    t.flatCorner(-95, TIGHT, { v: 4.5, grade: -0.09 });

    // B: a small drop off a stump bench, onto a bench before the first switchback.
    t.seg(22, { grade: TRAV });
    t.drop({ fit: 'stump', v: 5.5, h: 1.0, window: 3.5, grade: -0.1, gradeOut: BENCH });
    bell('Stump Drop', 0, 2.0, -(t.last?.len ?? 10) + (t.last?.lipAt ?? 3) + 2);
    t.seg(16, { grade: BENCH });
    t.switchback(120, { radius: 5.2, v: 4, grade: -0.08, width: 4.6 });

    // C: an off-camber bank of moss and roots, then the Long Ladder along the slope.
    t.seg(8, { grade: TRAV, width: TREAD });
    t.offCamber(26, { tilt: 10, low: 'right', v: 5.5, grade: -0.13 });
    t.seg(8, { grade: -0.1 });
    t.checkpoint('Split 1');
    t.seg(6, { grade: -0.09 });
    t.bridge(34, 1.4, { grade: -0.09, deck: 2.6 });
    bell('Long Ladder', 0, 2.9, -17);
    t.seg(10, { grade: -0.1 });
    t.flatCorner(-25, EASY, { v: 6, grade: -0.12 });

    // The Root Stair: a root lattice down a 22 % pitch, straight into a chute, a bench to recover.
    t.seg(8, { grade: -0.16 });
    t.rootLattice(20, { amp: 0.12, v: 5.5, grade: -0.2 });
    t.seg(5, { grade: -0.15 });
    t.chute(5, { face: -0.5, v: 5, gradeOut: BENCH });
    t.seg(16, { grade: BENCH });
    t.flatCorner(-95, TIGHT, { v: 4.5, grade: -0.09 });

    // D: rock garden the other way round (the smooth line is on the right).
    t.seg(12, { grade: TRAV });
    t.rockGarden(20, { amp: 0.28, safe: 'right', v: 6, grade: -0.17, width: 3.6 });
    t.seg(14, { grade: -0.11, width: TREAD });
    t.flatCorner(25, EASY, { v: 6, grade: -0.12 });

    // The Mossback: a moss-covered boulder the trail rolls straight down, then a bench.
    t.seg(10, { grade: -0.14 });
    t.slab(5, { face: -0.6, v: 4.5, gradeOut: BENCH, width: 3.4 });
    bell('The Mossback', 0, 1.5, -6);
    t.seg(14, { grade: BENCH, width: TREAD });
    t.checkpoint('Split 2');
    t.flatCorner(95, TIGHT, { v: 4.5, grade: -0.09 });

    // E: a fallen trunk to hop out of the corner, then the fern traverse, roots all the way to the second switchback.
    t.seg(6, { grade: -0.08, width: TREAD });
    t.log(0.35, { side: -1 });
    t.seg(10, { grade: TRAV });
    t.rootLattice(16, { amp: 0.11, v: 5.5, grade: -0.15 });
    t.seg(14, { grade: BENCH });
    t.switchback(-120, { radius: 5.2, v: 4, grade: -0.08, width: 4.6 });

    // F: an off-camber moss bank, then down the fall line to the bog.
    t.seg(8, { grade: TRAV, width: TREAD });
    t.offCamber(20, { tilt: 9, low: 'left', v: 6, grade: -0.14 });
    t.seg(10, { grade: -0.11 });
    t.flatCorner(25, EASY, { v: 6, grade: -0.12 });

    // The bog, or the skinny over it.
    t.seg(8, { grade: -0.15 });
    t.split(26, {
      hard: 'right',
      grade: -0.14,
      entry: 14,
      exit: 10,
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
    t.seg(10, { grade: BENCH });
    t.flatCorner(95, TIGHT, { v: 4.5, grade: -0.09 });

    // G: last traverse to the finish: a log to hop, the root drop, and out.
    t.seg(8, { grade: -0.15 });
    t.seg(6, { grade: -0.08 });
    t.log(0.3, { side: 1 });
    t.seg(12, { grade: -0.12 });
    t.drop({ fit: 'rootDrop', v: 6, h: 1.2, window: 3.5, grade: -0.1, gradeOut: BENCH });
    t.seg(20, { grade: -0.08 });
    t.seg(24, { turn: -60, grade: -0.06 });
    t.seg(22, { grade: -0.03, width: 6 });
    t.finish();
    t.seg(36, { grade: 0.0, width: 8 });
    return t.build();
  },
};

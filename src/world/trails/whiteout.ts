import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// WHITEOUT — steep technical descent through a snowbound fir forest. A packed line under two metres
// wide, benched into a steep, snow-loaded slope: a cut bank of snow and frozen earth above, the
// slope falling away below, firs within a metre or two. Traverses cut across the slope at 15-20 %,
// linked by pitches straight down the fall line: a long ice-glazed chute, a rime-covered rock roll,
// a slush gully, frozen rock gardens poking through the snow and fir roots glazed with ice, tight
// corners and two switchbacks (braking bumps into every one), with a flatter bench to recover after
// every hard part. Every rough section has a clean line through it and a straighter one into it.
// Set pieces: the Icefall (a 55 % chute down a frozen stream bed), the Sawpit Deck (a timber deck
// along the slope that ends in a drop onto a landing built to match), and the Cornice (a drop off a
// lip of wind-packed snow, straight into the Flume, a second, steeper chute).
// -------------------------------------------------------------------------------------------
export const WHITEOUT: ZoneDesign = {
  theme: 'winter',
  seed: 59,
  hill: { relief: 9, crags: 1 },
  build: () => {
    const t = new TrailBuilder({ y: 240, heading: 0, width: 3.2, fit: TRAIL_FIT.whiteout });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the air over the landing of the drop just laid. */
    const bellOverDrop = (label: string, up: number): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 + f.geom.lipAt + 2.2 - t.s);
    };
    const TRAV = -0.19; // the traverses across the slope
    const BENCH = -0.065; // recovery
    const TIGHT = 5.5; // the tight corners at the foot of each pitch
    const EASY = 8.5; // the gentler corners into each pitch
    const LINE = 1.6; // the packed line through the snow
    const VERGE = 0.3; // all there is beside it before the bank or the drop
    // The slope is steeper than the trail's own line makes it: the traverses are cut into it, uphill on
    // the left (L) or the right (R); the pitches between them run down the fall line (0).
    const L = -0.35;
    const R = 0.35;

    // A: gate, a steep roll-in straight down the fall line, then a traverse across the top over fir
    // roots glazed with ice.
    t.seg(12, { grade: -0.01 });
    t.seg(22, { grade: -0.24, width: 2.2, bench: VERGE, sideSlope: 0 });
    t.flatCorner(60, EASY, { v: 6.5, grade: -0.12, width: 2 });
    t.seg(12, { grade: TRAV, width: LINE, sideSlope: L });
    // Frozen Roots: the firs stand on the bank above; their roots run along the line on the uphill
    // side and cross square on the downhill side, where the clean line goes.
    t.techRoots(16, { v: 5.5, from: 'left', width: 1.9, grade: -0.18, stones: 0.2 });
    t.seg(10, { grade: -0.12, width: LINE, bumps: 0.04 });
    t.flatCorner(-30, EASY, { v: 6.5, grade: -0.14, width: 2 });

    // The Icefall: a 55 % chute down a frozen stream bed, glazed rock, onto a bench.
    t.seg(10, { grade: -0.15, width: 2, sideSlope: 0 });
    t.chute(9, { face: -0.55, v: 5, gradeOut: BENCH, surface: 'rock', width: 2.4 });
    bell('Icefall', 0, 1.5, -10);
    t.seg(10, { grade: BENCH, surface: 'dirt', width: LINE });
    t.seg(10, { grade: BENCH, width: LINE, bumps: 0.05 });
    t.flatCorner(-90, TIGHT, { v: 4.5, grade: -0.08, width: 2.2, rut: 0.03 });

    // B: a fallen fir to hop out of the corner, a frozen rock garden (blocks frozen in down the middle;
    // the clean line squeezes past them along the bank, where the snow lies packed), a small ledge, then
    // a bench into the first switchback. The clean lines hug one side here and in the Ice Garden: a
    // line weaving across glazed rock washes out in the wet.
    t.seg(6, { grade: BENCH, width: 2.4, sideSlope: R });
    t.log(0.3, { side: 1 });
    t.seg(8, { grade: TRAV, width: LINE });
    t.techRocks(24, { v: 5, size: [0.18, 0.3], density: 1.4, clean: 'right', seed: 5, width: 2.3, grade: -0.17 });
    t.seg(10, { grade: -0.12, width: LINE });
    t.drop({ fit: 'ledge', v: 6, h: 1.0, window: 2.5, grade: -0.1, gradeOut: BENCH, width: 2.4 });
    t.seg(8, { grade: BENCH, width: LINE });
    t.seg(10, { grade: BENCH, width: 1.9, bumps: 0.05 });
    t.switchback(120, { radius: 5.5, v: 4, grade: -0.08, width: 2.4, rut: 0.04 });

    // C: an off-camber ledge glazed with ice, then the Sawpit Deck: a timber deck along the slope
    // that ends in a drop onto a landing built to match.
    t.seg(8, { grade: -0.16, width: LINE, sideSlope: L });
    t.offCamber(28, { tilt: 10, low: 'right', v: 6, grade: -0.18, surface: 'rock', width: 1.6 });
    t.seg(8, { grade: -0.11, surface: 'dirt', width: LINE });
    t.checkpoint('Split 1');
    t.seg(14, { grade: -0.1, width: 2.2 });
    const DECK = 0.4; // the deck ends this high above the lip of the drop (it is higher at the back)
    const DECK_LEN = 22;
    t.drop({ fit: 'deck', v: 6.5, h: 1.1, window: 2.5, grade: -0.1, gradeOut: BENCH, width: 2.6 });
    {
      const f = t.last;
      const g = f?.geom;
      if (f && g) {
        // The deck is anchored to the trail's base line, which runs below the lip of a drop.
        const lift = g.lipY - (g.fall * g.lipAt) / g.len;
        t.mark('bridge', { at: f.s0 + g.lipAt - DECK_LEN / 2 - t.s, len: DECK_LEN, h: DECK + lift, deckW: 2.2, rampIn: 8, rampOut: 0 });
      }
    }
    bellOverDrop('Sawpit Deck', 2.6);
    t.seg(20, { grade: BENCH, width: LINE });
    t.flatCorner(-30, EASY, { v: 6.5, grade: -0.14, width: 2 });

    // The Rime Slab: a rock roll under a crust of ice, then a bench strewn with the blocks that have
    // broken off it.
    t.seg(10, { grade: -0.18, width: 2, sideSlope: 0 });
    t.slab(6, { face: -0.65, v: 4.5, gradeOut: BENCH, width: 2.6 });
    t.seg(4, { grade: BENCH, width: 2 });
    t.techRocks(10, { v: 5, size: [0.12, 0.22], density: 0.7, clean: 'right', width: 2, grade: -0.08 });
    t.seg(6, { grade: BENCH, width: LINE, bumps: 0.05 });
    t.flatCorner(-90, TIGHT, { v: 4.5, grade: -0.08, width: 2.2, rut: 0.03 });

    // D: the slush gully (wet snow, no grip), then scree frozen into the line and a corner down the
    // fall line.
    t.seg(10, { grade: TRAV, width: LINE, sideSlope: R });
    t.mud(14, { grade: -0.22, width: 1.9 });
    t.techRocks(12, { v: 5.5, size: [0.12, 0.2], density: 0.8, width: 1.9, grade: -0.16 });
    t.seg(4, { grade: -0.14, width: LINE, bumps: 0.04 });
    t.flatCorner(30, EASY, { v: 6.5, grade: -0.14, width: 2 });

    // The Cornice: a snow lip with a drop beneath it, a bench through the roots of the firs above it,
    // then the Flume: a second chute, shorter and steeper than the Icefall, onto the last bench.
    t.seg(12, { grade: -0.12, width: 2.2, sideSlope: 0 });
    t.drop({ fit: 'cornice', v: 6.5, h: 1.4, window: 2.5, grade: -0.1, gradeOut: BENCH, width: 2.6 });
    bellOverDrop('Cornice', 2.4);
    t.seg(10, { grade: BENCH, width: LINE, sideSlope: R });
    t.techRoots(10, { v: 5, from: 'right', width: 1.8, grade: -0.1, thick: [0.06, 0.1] });
    t.seg(8, { grade: -0.18, width: 2, sideSlope: 0 });
    t.chute(6, { face: -0.6, v: 5, gradeOut: BENCH, width: 2.2 });
    t.seg(8, { grade: BENCH, width: LINE });
    t.seg(10, { grade: BENCH, width: LINE, bumps: 0.05 });
    t.flatCorner(90, TIGHT, { v: 4.5, grade: -0.08, width: 2.2, rut: 0.03 });

    // E: the Ice Garden down the inside (frozen blocks, a line squeezing past them down its outer
    // edge), or the smooth line round the outside.
    t.seg(10, { grade: -0.16, width: LINE, sideSlope: L });
    t.checkpoint('Split 2');
    t.seg(4, { grade: -0.16, width: 3.2, bench: false, sideSlope: 0 });
    t.split(26, {
      hard: 'right',
      grade: -0.19,
      entry: 14,
      exit: 10,
      island: 3,
      laneWidth: 2.4,
      names: { left: 'BERM', right: 'ICE GARDEN' },
      laneSurface: { right: 'rock' },
      islandStyle: 'trees',
      bonus: 400,
      right: (l) => {
        l.seg(1).techRocks(24, { v: 5.5, size: [0.2, 0.32], clean: 'right' });
        l.mark('token', { label: 'Ice Garden', lat: 0, up: 1.5, at: -12 });
      },
      left: (l) => l.seg(26),
    });
    t.seg(12, { grade: -0.1, width: 2.2, bench: VERGE, sideSlope: L });
    t.seg(6, { grade: BENCH, width: LINE });
    t.seg(8, { grade: BENCH, width: 1.9, bumps: 0.05 });
    t.switchback(-120, { radius: 5.5, v: 4, grade: -0.08, width: 2.4, rut: 0.04 });

    // F: fir roots under the snow, a timber bridge over the beck, and a step-down to the finish field.
    t.seg(6, { grade: BENCH, width: LINE, sideSlope: R });
    t.techRoots(14, { v: 5.5, from: 'right', width: 1.9, grade: -0.15, stones: 0.15 });
    t.seg(20, { grade: -0.12, width: LINE });
    t.bridge(18, 1.2, { grade: -0.08, deck: 2.4, width: 2.4, sideSlope: 0 });
    t.seg(14, { grade: -0.17, width: 2.4 });
    t.stepDown({ fit: 'drift', v: 9, lip: 8, step: 0.9, window: 2.5, grade: -0.12, width: 3 });
    {
      const f = t.last;
      if (f?.geom) bell('Last Drift', 0, 2.4, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    }
    t.seg(20, { grade: -0.08, width: 2.6 });
    t.seg(24, { turn: 60, grade: -0.06 });
    t.seg(24, { grade: -0.03, width: 6.5, bench: false });
    t.finish();
    t.seg(46, { grade: 0.0, width: 8 });
    return t.build();
  },
};

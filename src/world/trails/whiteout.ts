import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// WHITEOUT — steep technical descent through a snowbound fir forest. Traverses cut across a
// steep, snow-loaded slope at 15-20 %, linked by pitches straight down the fall line: a long
// ice-glazed chute, a rime-covered rock roll, a slush gully, frozen rock gardens and buried roots,
// tight corners and two switchbacks, with a flatter bench to recover after every hard part.
// Slick everywhere the snow has gone to ice: glazed rock, frozen timber, slush.
// Set pieces: the Icefall (a 55 % chute down a frozen stream bed), the Sawpit Deck (a timber deck
// along the slope that ends in a drop onto a landing built to match), and the Cornice (a drop
// off a lip of wind-packed snow, straight into the Flume, a second, steeper chute).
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
    const TREAD = 3.2;
    const TRAV = -0.19; // the traverses across the slope
    const BENCH = -0.065; // recovery
    const TIGHT = 5.5; // the tight corners at the foot of each pitch
    const EASY = 8.5; // the gentler corners into each pitch

    // A: gate, a steep roll-in straight down the fall line, then a traverse across the top with
    // buried roots.
    t.seg(12, { grade: -0.01 });
    t.seg(22, { grade: -0.24 });
    t.flatCorner(60, EASY, { v: 6.5, grade: -0.12 });
    t.seg(12, { grade: TRAV });
    t.rootLattice(16, { amp: 0.12, v: 6, grade: -0.18 });
    t.seg(10, { grade: -0.12 });
    t.flatCorner(-30, EASY, { v: 6.5, grade: -0.14 });

    // The Icefall: a 55 % chute down a frozen stream bed, glazed rock, onto a bench.
    t.seg(10, { grade: -0.15 });
    t.chute(9, { face: -0.55, v: 5, gradeOut: BENCH, surface: 'rock', width: 3.6 });
    bell('Icefall', 0, 1.5, -10);
    t.seg(20, { grade: BENCH, surface: 'dirt', width: TREAD });
    t.flatCorner(-90, TIGHT, { v: 4.5, grade: -0.08 });

    // B: a fallen fir to hop out of the corner, a frozen rock garden (straight through is fast; the
    // smoother line weaves down the left), a small ledge, then a bench into the first switchback.
    t.seg(6, { grade: BENCH });
    t.log(0.3, { side: 1 });
    t.seg(8, { grade: TRAV });
    t.rockGarden(24, { amp: 0.3, safe: 'left', v: 6, grade: -0.22, width: 4.2 });
    t.seg(10, { grade: -0.12, width: TREAD });
    t.drop({ fit: 'ledge', v: 6, h: 1.0, window: 2.5, grade: -0.1, gradeOut: BENCH });
    t.seg(18, { grade: BENCH });
    t.switchback(120, { radius: 5.5, v: 4, grade: -0.08, width: 5 });

    // C: an off-camber ledge glazed with ice, then the Sawpit Deck: a timber deck along the slope
    // that ends in a drop onto a landing built to match.
    t.seg(8, { grade: -0.16, width: TREAD });
    t.offCamber(28, { tilt: 10, low: 'right', v: 6, grade: -0.18, surface: 'rock' });
    t.seg(8, { grade: -0.11, surface: 'dirt' });
    t.checkpoint('Split 1');
    t.seg(14, { grade: -0.1 });
    const DECK = 0.4; // the deck ends this high above the lip of the drop (it is higher at the back)
    const DECK_LEN = 22;
    t.drop({ fit: 'deck', v: 6.5, h: 1.1, window: 2.5, grade: -0.1, gradeOut: BENCH });
    {
      const f = t.last;
      const g = f?.geom;
      if (f && g) {
        // The deck is anchored to the trail's base line, which runs below the lip of a drop.
        const lift = g.lipY - (g.fall * g.lipAt) / g.len;
        t.mark('bridge', { at: f.s0 + g.lipAt - DECK_LEN / 2 - t.s, len: DECK_LEN, h: DECK + lift, deckW: 2.6, rampIn: 8, rampOut: 0 });
      }
    }
    bellOverDrop('Sawpit Deck', 2.6);
    t.seg(20, { grade: BENCH });
    t.flatCorner(-30, EASY, { v: 6.5, grade: -0.14 });

    // The Rime Slab: a rock roll under a crust of ice, then a bench.
    t.seg(10, { grade: -0.18 });
    t.slab(6, { face: -0.65, v: 4.5, gradeOut: BENCH, width: 4 });
    t.seg(16, { grade: BENCH, width: TREAD });
    t.flatCorner(-90, TIGHT, { v: 4.5, grade: -0.08 });

    // D: the slush gully (wet snow, no grip), then a corner down the fall line.
    t.seg(10, { grade: TRAV });
    t.mud(14, { grade: -0.22 });
    t.seg(12, { grade: -0.16 });
    t.flatCorner(30, EASY, { v: 6.5, grade: -0.14 });

    // The Cornice: a snow lip with a drop beneath it, a bench, then the Flume: a second chute,
    // shorter and steeper than the Icefall, onto the last bench.
    t.seg(12, { grade: -0.12 });
    t.drop({ fit: 'cornice', v: 6.5, h: 1.4, window: 2.5, grade: -0.1, gradeOut: BENCH });
    bellOverDrop('Cornice', 2.4);
    t.seg(18, { grade: BENCH });
    t.seg(10, { grade: -0.18 });
    t.chute(6, { face: -0.6, v: 5, gradeOut: BENCH });
    t.seg(18, { grade: BENCH });
    t.flatCorner(90, TIGHT, { v: 4.5, grade: -0.08 });

    // E: the ice garden down the inside, or the smooth line round the outside.
    t.seg(10, { grade: -0.16, width: TREAD });
    t.checkpoint('Split 2');
    t.seg(4, { grade: -0.16 });
    t.split(26, {
      hard: 'right',
      grade: -0.19,
      entry: 14,
      exit: 10,
      island: 3.2,
      laneWidth: 3.2,
      names: { left: 'BERM', right: 'ICE GARDEN' },
      laneSurface: { right: 'rock' },
      islandStyle: 'trees',
      bonus: 400,
      right: (l) => {
        l.seg(1).rockGarden(24, { amp: 0.34, safe: 'right', v: 6 });
        l.mark('token', { label: 'Ice Garden', lat: 0, up: 1.5, at: -12 });
      },
      left: (l) => l.seg(26),
    });
    t.seg(12, { grade: -0.1 });
    t.seg(14, { grade: BENCH });
    t.switchback(-120, { radius: 5.5, v: 4, grade: -0.08, width: 5 });

    // F: roots under the snow, a timber bridge over the beck, and a step-down to the finish field.
    t.seg(6, { grade: BENCH });
    t.rootLattice(14, { amp: 0.11, v: 6, grade: -0.15 });
    t.seg(20, { grade: -0.12 });
    t.bridge(18, 1.2, { grade: -0.08, deck: 2.8 });
    t.seg(14, { grade: -0.17 });
    t.stepDown({ fit: 'drift', v: 9, lip: 8, step: 0.9, window: 2.5, grade: -0.12 });
    {
      const f = t.last;
      if (f?.geom) bell('Last Drift', 0, 2.4, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    }
    t.seg(20, { grade: -0.08 });
    t.seg(24, { turn: 60, grade: -0.06 });
    t.seg(24, { grade: -0.03, width: 6.5 });
    t.finish();
    t.seg(46, { grade: 0.0, width: 8 });
    return t.build();
  },
};

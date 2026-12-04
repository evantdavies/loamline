import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// HEADLAND — cliff-top flow above the sea. The trail zig-zags down a steep, open, sea-facing
// slope: every traverse is benched into it with the bank above and the fall-away to the water
// below, linked by big berms. Nothing grows tall enough out here to break the wind.
// Set pieces: the Ledges (two rock-ledge drops down the cliff edge, linked by a berm, with
// landings matched to the speed), the Blowhole (a gap over a cleft in the rock with a chicken
// line round its edge), and the Long Straight (a fast fall-line finish down to the beach).
// Every jump, drop, berm and roller set is sized for the rolling speed measured at it (`fit`).
// -------------------------------------------------------------------------------------------
export const HEADLAND: ZoneDesign = {
  theme: 'coast',
  seed: 97,
  hill: { relief: 5, crags: 1.2, valley: 34 },
  build: () => {
    const t = new TrailBuilder({ y: 150, heading: -62, width: 4.4, fit: TRAIL_FIT.headland });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the flight line over the deck of the jump just laid. */
    const bellOver = (label: string, up = 2.5): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    };
    const TRAIL = -0.105; // the traverses
    // The sea is below every traverse: on the left going one way, on the right coming back.
    const SEA_L = 0.5; // side slope with the fall-away on the left
    const SEA_R = -0.5;

    // Gate and a roll-in along the cliff top.
    t.seg(12, { grade: -0.01 });
    t.seg(28, { grade: -0.17 });

    // Traverse 1: rollers to pump along the edge, then the Gull Table.
    t.seg(12, { grade: TRAIL, sideSlope: SEA_L });
    t.pumpRollers(5, { fit: 'rollers', v: 9.5, amp: 0.45, grade: -0.1, sideSlope: SEA_L });
    t.seg(14, { grade: -0.14, sideSlope: SEA_L });
    t.tabletop({ fit: 'gull', v: 10, lip: 16, land: 21, window: 3, margin: 2.5, grade: TRAIL, sideSlope: SEA_L });
    bellOver('Gull Table');
    t.seg(14, { grade: TRAIL, sideSlope: SEA_L });
    t.berm(124, 14, { fit: 'b1', v: 10, grade: -0.07 });
    bell('Clifftop Berm', 1.8, 1.9, -16);

    // Traverse 2: the Zawn bridge over an inlet, then the split: a step-down off the cliff-side
    // ledge, or the roll round it on the grass.
    t.seg(10, { grade: TRAIL, sideSlope: SEA_R });
    t.bridge(36, 1.6, { grade: -0.1, deck: 3.2 });
    bell('Zawn Bridge', 0, 3.0, -18);
    t.seg(14, { grade: -0.12, sideSlope: SEA_R });
    t.split(20, {
      hard: 'right',
      grade: TRAIL,
      entry: 14,
      exit: 10,
      island: 3,
      names: { left: 'ROLL', right: 'STEP-DOWN' },
      laneSurface: { left: 'grass' },
      islandStyle: 'rocks',
      bonus: 250,
      left: (l) => l.seg(2).pumpRollers(2, { fit: 'rollLane', v: 9.5, amp: 0.3 }),
      right: (l) => l.seg(2).stepDown({ fit: 'step', v: 10, lip: 10, step: 1.2, window: 3, surface: 'rock' }),
    });
    t.seg(12, { grade: TRAIL, sideSlope: SEA_R });
    t.checkpoint('Split 1');
    t.seg(12, { grade: -0.09, sideSlope: SEA_R });
    // Lookout Corner: flat, on the point, with the drop to the water on the outside. Brake first.
    t.flatCorner(-124, 11, { v: 8, grade: -0.06 });
    bell('Lookout Corner', 1.8, 1.9, -12);

    // Traverse 3: the Ledges. A rock ledge off the cliff edge, a berm along the top of the next
    // one, and the second ledge.
    t.seg(10, { grade: -0.08, sideSlope: SEA_L });
    t.drop({ fit: 'ledge1', v: 8, h: 1.2, window: 3.5, gradeOut: -0.05, surface: 'rock', sideSlope: SEA_L });
    t.seg(8, { grade: -0.05, sideSlope: SEA_L });
    t.berm(40, 12, { fit: 'ledgeBerm', v: 8.5, grade: -0.04 });
    t.seg(6, { grade: -0.04 });
    t.drop({ fit: 'ledge2', v: 8.5, h: 1.4, window: 3.5, gradeOut: -0.1, surface: 'rock' });
    t.seg(16, { grade: -0.13 });
    t.berm(84, 15, { fit: 'b3', v: 10, grade: -0.08 });

    // Traverse 4: the Blowhole, a gap over a cleft in the rock. The chicken line runs round the
    // uphill edge.
    t.seg(36, { grade: -0.14, sideSlope: SEA_R });
    t.gap({ fit: 'blowhole', v: 10.5, lip: 15, land: 22, window: 3.5, margin: 2.5, chicken: 'left', grade: TRAIL, width: 5.4, sideSlope: SEA_R });
    bellOver('Blowhole Gap', 3.2);
    t.seg(14, { grade: TRAIL, width: 4.4, sideSlope: SEA_R });
    t.checkpoint('Split 2');
    t.seg(10, { grade: TRAIL, sideSlope: SEA_R });
    t.berm(-124, 14, { fit: 'b4', v: 10, grade: -0.07 });

    // Traverse 5: the Edge, an off-camber run with the tread tipping toward the sea, a hip off
    // the end of it, then the Long Straight: a fast fall-line run to the beach.
    t.seg(16, { grade: TRAIL, sideSlope: SEA_L });
    t.offCamber(34, { tilt: 7, low: 'left', v: 9.5, grade: -0.1, sideSlope: SEA_L });
    t.seg(18, { grade: -0.13, sideSlope: SEA_L });
    t.hip({ fit: 'hip', v: 10, lip: 15, land: 20, window: 3, turn: 30, width: 6.2, grade: TRAIL });
    t.seg(10, { grade: TRAIL, width: 4.4 });
    t.berm(32, 22, { fit: 'b5', v: 11, grade: -0.09 });
    t.seg(50, { grade: -0.15 });
    t.seg(50, { grade: -0.13 });
    t.seg(30, { grade: -0.08 });
    t.seg(26, { grade: -0.03, width: 7 });
    t.finish();
    t.seg(40, { grade: 0.0, width: 9 });
    return t.build();
  },
};

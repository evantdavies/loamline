import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// NIGHT SHIFT — black jump park on a hillside under the moon, lanterns down both sides. The
// biggest jumps in the game: tables and gaps of 10-14 m lip to knuckle, built for the speed you
// roll in at off 15-18 % run-ins, with black sweet spots (2 m/s on the gaps, 3 on the tables).
// Set pieces: Lantern Corner and the Night Bus (a flat corner, then a rhythm trio), the Platform
// (a step-up onto a raised deck and the Moonshot, a big step-down off the far end of it), and the
// Dark Side split (a gap and an open step-down in the dark, or a table and a rollable step-down
// beside them).
// Every jump is sized for the rolling speed measured at it (`fit`); every jump rolls or has a
// rollable twin in the safe lane.
// -------------------------------------------------------------------------------------------
export const NIGHT_SHIFT: ZoneDesign = {
  theme: 'night',
  seed: 83,
  hill: { relief: 6, crags: 0.6, valley: 32 },
  build: () => {
    const t = new TrailBuilder({ y: 200, heading: 70, width: 5.2, fit: TRAIL_FIT.night_shift });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the flight line over the deck of the jump just laid (`back` m earlier: a twin before it). */
    const bellOver = (label: string, up: number, back = 0): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 - back + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    };
    const TRAIL = -0.15; // between the jumps
    const RUN = -0.18; // run-ins
    const ROLL = 13; // the speed the berms are banked for until fitted, m/s

    // Gate, then the start tower's roll-in: the hill gives the speed, not the pedals.
    t.seg(12, { grade: -0.01 });
    t.seg(36, { grade: -0.26 });
    t.seg(10, { grade: -0.16 });

    // Traverse 1: the Opener, a big table straight off the roll-in.
    t.seg(24, { grade: RUN });
    t.tabletop({ fit: 'opener', v: 12.5, lip: 14, window: 2, grade: -0.17 });
    t.seg(16, { grade: TRAIL });
    t.berm(-60, 15, { fit: 'b1', v: ROLL, grade: -0.1 });

    // Traverse 2: Lantern Corner, flat and unbanked under the lamps (brake for it, or slide wide),
    // then the Night Bus: three tables back to back.
    t.seg(10, { grade: -0.1 });
    t.flatCorner(-80, 11, { v: 9, grade: -0.1 });
    bell('Lantern Corner', 1.0, 1.4, -8);
    t.seg(26, { grade: -0.15 });
    t.rhythm(3, { fit: 'bus', v: 9.5, lip: 14, window: 2.5, spacing: 4, grade: -0.15 });
    bellOver('Second Set', 2.6, (t.last?.len ?? 0) + 4); // over the middle table
    t.seg(14, { grade: TRAIL });
    t.berm(140, 15, { fit: 'b2', v: ROLL, grade: -0.1 });

    // Traverse 3: the Platform. A step-up onto a raised deck, a short run along it, and the
    // Moonshot: the big step-down off the far end.
    t.seg(24, { grade: RUN });
    t.stepUp({ fit: 'stepUp', v: 12, lip: 22, step: 0.8, window: 2.5, grade: TRAIL });
    t.seg(14, { grade: -0.17 });
    t.stepDown({ fit: 'moonshot', v: 12, lip: 10, step: 2.4, window: 2.5, grade: TRAIL });
    bellOver('Moonshot', 2.4);
    t.seg(18, { grade: TRAIL });
    t.checkpoint('Split 1');
    t.seg(4);
    t.berm(-140, 17, { fit: 'b3', v: ROLL, grade: -0.1, width: 6 });

    // Traverse 4: the Dark Side. A gap and an open step-down in the hard lane; a table and a
    // rollable step-down of the same size in the safe lane.
    t.seg(20, { grade: RUN, width: 5.2 });
    t.split(70, {
      hard: 'right',
      grade: TRAIL,
      entry: 16,
      exit: 10,
      island: 5,
      laneWidth: 4.2,
      names: { left: 'TABLE', right: 'DARK SIDE' },
      islandStyle: 'tape',
      bonus: 400,
      right: (l) => {
        l.seg(2).gap({ fit: 'dark', v: 12.5, lip: 14, window: 1.5 });
        const f = l.last;
        if (f?.geom) l.mark('token', { label: 'Dark Side', lat: 0, up: 3.0, at: f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - l.s });
        l.seg(8, { grade: RUN });
        l.stepDown({ fit: 'darkStep', v: 12.5, lip: 10, step: 1.4, window: 2.5, open: true });
      },
      left: (l) => {
        l.seg(2).tabletop({ fit: 'dark', v: 12.5, lip: 14, window: 2.2 });
        l.seg(8, { grade: RUN });
        l.stepDown({ fit: 'darkStep', v: 12.5, lip: 10, step: 1.4, window: 2.5 });
      },
    });
    t.seg(14, { grade: TRAIL });
    t.checkpoint('Split 2');
    t.seg(4);
    t.berm(140, 19, { fit: 'b4', v: ROLL, grade: -0.1, width: 6.2 }); // the fastest corner: off the Dark Side

    // Traverse 5: a long straight run-in to Last Light, the biggest table in the game, then the
    // run-out to the arch.
    t.seg(10, { grade: TRAIL, width: 5.2 });
    t.seg(40, { grade: RUN });
    t.tabletop({ fit: 'last', v: 13, lip: 13.5, window: 2, grade: TRAIL });
    bellOver('Last Light', 3.2);
    t.seg(26, { grade: -0.07 });
    t.seg(26, { turn: 50, grade: -0.05 });
    t.seg(26, { grade: -0.02, width: 8 });
    t.finish();
    t.seg(42, { grade: 0.0, width: 10 });
    return t.build();
  },
};

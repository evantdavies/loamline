import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// RED MESA — blue desert jump line, machine-built, zig-zagging down the flank of a mesa at
// sunset. Medium tables (6-9 m lip to knuckle) built for the speed you roll in at, linked by big
// berms; steeper run-ins to every jump, 10-12 % overall.
// Set pieces: the Rimrock Bench (three tables in a row along a bench cut into the mesa, the drop
// to the desert floor beside it), Rim Shot (a hip straight out of a berm), and the Canyon Gap
// split (a real gap over a notch, or the rollers round it).
// Every jump and roller set is sized for the rolling speed measured at it (`fit`).
// -------------------------------------------------------------------------------------------
export const RED_MESA: ZoneDesign = {
  theme: 'mesa',
  seed: 17,
  hill: { relief: 8, crags: 1.4, valley: 40 },
  build: () => {
    const t = new TrailBuilder({ y: 170, heading: 70, width: 4.8, fit: TRAIL_FIT.red_mesa });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the flight line over the deck of the jump just laid. */
    const bellOver = (label: string, up = 2.4): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    };
    const TRAIL = -0.11; // the traverses
    const RUN = -0.16; // run-ins to the jumps
    const TABLE = -0.13; // the grade the tables are built on (steeper than the traverse: a longer deck)
    const ROLL = 11; // the speed the linking berms are banked for, m/s

    // Gate, then a steep roll-in: the hill gives the first speed.
    t.seg(12, { grade: -0.01 });
    t.seg(30, { grade: -0.24 });
    t.seg(14, { grade: -0.12 });

    // Traverse 1: Mesa Top, the first medium table.
    t.seg(16, { grade: RUN });
    t.tabletop({ fit: 'mesaTop', v: 10.5, lip: 16, window: 2.2, grade: TABLE });
    bellOver('Mesa Top');
    t.seg(24, { grade: TRAIL });
    t.berm(-140, 14, { v: ROLL, grade: -0.08 });

    // Traverse 2: the Rimrock Bench. A bench cut into the side of the mesa (wall above on the
    // right, the drop to the desert floor on the left) with three tables in a row along it.
    t.seg(12, { grade: TRAIL, sideSlope: 0.55 });
    t.seg(14, { grade: RUN });
    t.rhythm(3, { fit: 'rimrock', v: 10, lip: 17, window: 2.2, spacing: 5, grade: TABLE });
    bell('The Bench', 0, 2.3, -40);
    t.seg(14, { grade: TRAIL });
    t.seg(4, { sideSlope: 0 });
    t.berm(120, 13, { v: ROLL, grade: -0.09 });

    // Rim Shot: a hip straight out of the berm, finishing the turn in the air.
    t.seg(6, { grade: RUN });
    t.hip({ fit: 'hip', v: 9.5, lip: 17, window: 2.2, turn: 30, width: 6.4, grade: TABLE });
    bellOver('Rim Shot');
    t.seg(16, { grade: TRAIL, width: 4.8 });
    t.checkpoint('Split 1');

    // Traverse 3: the step-down off the lip of a ledge.
    t.seg(14, { grade: RUN });
    t.stepDown({ fit: 'step', v: 10.5, lip: 10, step: 1.4, window: 3, grade: TRAIL });
    t.seg(22, { grade: TRAIL });
    t.berm(-150, 14, { v: ROLL, grade: -0.08 });

    // Traverse 4: the Canyon Gap. A real gap over a notch on the left, rollers round the right.
    t.seg(14, { grade: RUN });
    t.split(30, {
      hard: 'left',
      grade: TRAIL,
      entry: 16,
      exit: 10,
      island: 5,
      names: { left: 'GAP LINE', right: 'ROLLERS' },
      islandStyle: 'rocks',
      bonus: 300,
      left: (l) => {
        l.seg(2).gap({ fit: 'canyon', v: 10.5, lip: 16, window: 2.2 });
        const f = l.last;
        if (f?.geom) l.mark('token', { label: 'Canyon Gap', lat: 0, up: 2.4, at: f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - l.s });
      },
      right: (l) => l.seg(3).pumpRollers(3, { fit: 'rollers', v: 10, amp: 0.5 }),
    });
    t.seg(18, { grade: TRAIL });
    t.checkpoint('Split 2');
    t.seg(6);
    t.berm(140, 14, { v: ROLL, grade: -0.08 });

    // Traverse 5: sandstone rollers to pump, then a big berm down to the last traverse.
    t.seg(12, { grade: TRAIL });
    t.pumpRollers(4, { fit: 'sandstone', v: 10, amp: 0.45, grade: -0.09 });
    t.seg(16, { grade: TRAIL });
    t.berm(-130, 14, { v: ROLL, grade: -0.08 });

    // Traverse 6: a long run-in to the Last Table, then the run-out to the arch.
    t.seg(28, { grade: RUN });
    t.tabletop({ fit: 'last', v: 10.5, lip: 17, window: 2.2, grade: TABLE });
    bellOver('Last Table');
    t.seg(24, { grade: -0.07 });
    t.seg(26, { turn: 50, grade: -0.05 });
    t.seg(26, { grade: -0.02, width: 7 });
    t.finish();
    t.seg(42, { grade: 0.0, width: 10 });
    return t.build();
  },
};

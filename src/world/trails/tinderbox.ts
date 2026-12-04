import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// TINDERBOX — fast flow down an autumn wood, the fastest trail in the game. It snakes down the
// fall line (never more than about 35 degrees off it), so the hill keeps feeding it speed: the
// skill is carrying that speed and controlling it. Long sweeping berms, fast tables with flat
// lips, pump rollers, a timber boardwalk, and two flat corners at the bottom of the fastest
// stretches that want the brakes first: go in hot and the tyres let go.
// Set pieces: the Boardwalk (a raised timber run over a stream gully), the Ember Esses (four
// linked high-speed berms), and the Burn (a fall-line straight with the fastest table in the
// game and a big step-down at the bottom of it).
// Every jump, berm and roller set is sized for the rolling speed measured at it (`fit`).
// -------------------------------------------------------------------------------------------
export const TINDERBOX: ZoneDesign = {
  theme: 'autumn',
  seed: 67,
  hill: { relief: 6, crags: 0.6, valley: 30 },
  build: () => {
    const t = new TrailBuilder({ y: 175, heading: -35, width: 4.4, fit: TRAIL_FIT.tinderbox });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the flight line over the deck of the jump just laid. */
    const bellOver = (label: string, up = 2.6): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    };
    const TRAIL = -0.135; // the running grade between pieces

    // Gate, then a steep roll-in: the hill gives the first speed, not the pedals.
    t.seg(12, { grade: -0.01 });
    t.seg(30, { grade: -0.22 });
    t.seg(14, { grade: -0.14 });

    // Kindling: a first sweeping berm, a set of rollers to pump, the first fast table.
    t.berm(70, 18, { fit: 'b1', v: 11, grade: -0.1 });
    t.seg(8, { grade: TRAIL });
    t.pumpRollers(5, { fit: 'rollers', v: 11, amp: 0.5, grade: -0.12 });
    bell('Rhythm Section', 0, 1.8, -24);
    t.seg(14, { grade: -0.15 });
    t.tabletop({ fit: 'first', v: 11.5, lip: 13, land: 21, window: 3, grade: TRAIL });
    t.seg(14, { grade: TRAIL });
    t.berm(-70, 18, { fit: 'b2', v: 12, grade: -0.1 });

    // The Boardwalk: a raised timber run across a stream gully, taken flat out (wood rolls fast)...
    t.seg(10, { grade: -0.14 });
    t.bridge(48, 1.5, { grade: -0.13, deck: 3.4 });
    bell('River Crossing', 0, 3.0, -24);
    t.seg(16, { grade: -0.14 });
    // ...straight into the first brake check: a flat corner on the far bank. Go in hot and it slides wide.
    t.flatCorner(75, 11, { v: 9, grade: -0.07 });
    t.seg(30, { grade: -0.17 });
    t.checkpoint('Split 1');
    t.seg(8, { grade: -0.13 });

    // The Ember Esses: four linked berms taken at full speed, then a hip that swings out of the last one.
    t.berm(-70, 16, { fit: 'esses', v: 12, grade: -0.12 });
    t.berm(70, 15, { fit: 'esses', v: 12 });
    bell('Second Berm', 1.7, 1.9, -9);
    t.berm(-70, 15, { fit: 'esses', v: 12 });
    t.berm(35, 17, { fit: 'esses', v: 12 });
    t.seg(12, { grade: -0.14 });
    t.hip({ fit: 'hip', v: 11.5, lip: 14, land: 20, window: 3, turn: 25, width: 6.2, grade: TRAIL });
    t.seg(10, { grade: TRAIL, width: 4.4 });
    t.seg(8, { grade: -0.14 });

    // Leaf Pile: a fast gap in the hard lane, a table beside it that rolls.
    t.split(30, {
      hard: 'right',
      grade: TRAIL,
      entry: 14,
      exit: 10,
      island: 3,
      names: { left: 'TABLE', right: 'GAP' },
      islandStyle: 'trees',
      bonus: 300,
      left: (l) => l.seg(2).tabletop({ fit: 'table', v: 11.5, lip: 14, land: 20, window: 3 }),
      right: (l) => {
        l.seg(2).gap({ fit: 'gap', v: 11.5, lip: 15, land: 21, window: 2.5 });
        l.mark('token', { label: 'Leaf Pile Gap', lat: 0, up: 3.6, at: -(l.last?.len ?? 20) + (l.last?.lipAt ?? 5) + 5 });
      },
    });
    t.seg(12, { grade: TRAIL });
    t.checkpoint('Split 2');
    t.seg(6, { grade: -0.13 });
    t.berm(-55, 20, { fit: 'b3', v: 12, grade: -0.11 });

    // The Burn: a straight down the fall line. The fastest table in the game, then the big
    // step-down at the bottom of it.
    t.seg(38, { grade: -0.18 });
    t.tabletop({ fit: 'burn', v: 13, lip: 12, land: 21, window: 3, grade: -0.15 });
    bellOver('Bonfire Table', 3.0);
    t.seg(22, { grade: -0.15 });
    t.stepDown({ fit: 'bigStep', v: 12.5, lip: 10, step: 1.6, window: 3.5, grade: -0.13, sink: 1 });
    t.seg(14, { grade: -0.12 });
    t.berm(60, 20, { fit: 'b4', v: 12.5, grade: -0.1 });
    t.seg(24, { grade: -0.15 });
    // The second brake check, tighter, at the bottom: the last place the speed has to be controlled,
    // then a short sprint to the arch.
    t.flatCorner(-70, 10.5, { v: 8.5, grade: -0.07 });
    t.seg(34, { grade: -0.13 });
    t.seg(16, { grade: -0.04, width: 7 });
    t.finish();
    t.seg(40, { grade: 0.0, width: 9 });
    return t.build();
  },
};

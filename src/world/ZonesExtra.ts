import type { ZoneId } from '../types';
import { TrailBuilder } from './Trail';
import type { Trail } from './Trail';

/** Additional trail scripts, merged into ZONE_DESIGNS at load. Same shape as the entries in Zones.ts. */
export const EXTRA_ZONE_DESIGNS: Partial<Record<ZoneId, { theme: string; seed: number; build: () => Trail }>> = {
  // -------------------------------------------------------------------------------------------
  // HEADLAND — fast cliff-top flow above the sea: long exposed traverses, linked berms, a gap.
  // -------------------------------------------------------------------------------------------
  headland: {
    theme: 'coast',
    seed: 97,
    build: () => {
      const t = new TrailBuilder({ y: 116, heading: 0, width: 4.2 });
      t.seg(12, { grade: -0.01 });
      t.seg(26, { grade: -0.2 }); // roll-in
      t.seg(44, { grade: -0.07, sideSlope: 0.28 }); // first cliff traverse
      t.rollers(3, 0.45, 9, { grade: -0.04 });
      t.seg(10, { grade: -0.06 });
      t.seg(32, { turn: 85, grade: -0.06, sideSlope: 0.2 });
      t.mark('token', { label: 'Clifftop Berm', lat: 1.8, up: 1.9, at: -16 });
      t.seg(14, { grade: -0.07, sideSlope: 0 });
      t.seg(30, { turn: -110, grade: -0.06 }); // linked berms
      t.seg(12, { grade: -0.07 });
      t.seg(28, { turn: 80, grade: -0.06 });
      t.seg(18, { grade: -0.1 });
      t.table(2.05, { lip: 30, deck: 7.0, grade: -0.08 });
      t.mark('token', { label: 'Gull Table', lat: 0, up: 3.9, at: -11 });
      t.seg(24, { grade: -0.07 });
      t.checkpoint('Split 1');
      t.seg(22, { grade: -0.07, sideSlope: -0.3 }); // exposed traverse
      // Step-down on the cliff side, or the roll round it.
      t.split(16, {
        hard: 'right',
        grade: -0.04,
        turn: -20,
        entry: 16,
        exit: 6,
        sideSlope: 0,
        names: { left: 'ROLL', right: 'STEP-DOWN' },
        laneSurface: { left: 'grass' },
        islandStyle: 'rocks',
        right: (l) => l.seg(3).ledge(1.3, { buildLen: 9 }),
        left: (l) => l.seg(16),
      });
      t.seg(22, { grade: -0.17 });
      t.seg(32, { turn: -130, grade: -0.06, sideSlope: -0.15 });
      t.seg(12, { grade: -0.05, sideSlope: 0 });
      t.bridge(34, 1.5, { grade: -0.04, deck: 3.0 });
      t.mark('token', { label: 'Zawn Bridge', lat: 0, up: 3.0, at: -17 });
      t.seg(16, { grade: -0.08 });
      t.rollers(4, 0.5, 9.5, { grade: -0.04 });
      t.seg(8, { grade: -0.06 });
      t.seg(30, { turn: 115, grade: -0.06 });
      t.seg(18, { grade: -0.1 });
      t.double(2.25, 7.2, { lip: 31, grade: -0.08 });
      t.mark('token', { label: 'Blowhole Gap', lat: 0, up: 4.3, at: -11 });
      t.seg(24, { grade: -0.06 });
      t.checkpoint('Split 2');
      t.seg(36, { grade: -0.07, sideSlope: 0.26 }); // last traverse
      t.seg(30, { turn: -100, grade: -0.06, sideSlope: 0.12 });
      t.seg(14, { grade: -0.08, sideSlope: 0 });
      t.ledge(1.6, { grade: -0.02, buildLen: 10 }); // second step-down
      t.seg(24, { grade: -0.2 });
      t.seg(14, { grade: -0.04 });
      t.seg(28, { turn: 90, grade: -0.06 });
      t.mark('token', { label: 'Lookout Corner', lat: 1.8, up: 1.9, at: -14 });
      t.seg(18, { grade: -0.1 });
      t.table(2.4, { lip: 32, deck: 7.4, grade: -0.08 });
      t.seg(26, { grade: -0.05 });
      t.seg(24, { turn: -50, grade: -0.04 });
      t.seg(26, { grade: -0.02, width: 7 });
      t.finish();
      t.seg(40, { grade: 0.0, width: 9 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // WHITEOUT — technical snowbound forest descent: drops, rock gardens, roots, timber and ice.
  // -------------------------------------------------------------------------------------------
  whiteout: {
    theme: 'winter',
    seed: 113,
    build: () => {
      const t = new TrailBuilder({ y: 122, heading: 0, width: 3.4 });
      t.seg(12, { grade: -0.01 });
      t.seg(24, { grade: -0.18, sideSlope: 0.1 });
      t.roots(14, 0.08, { grade: -0.07 });
      t.seg(26, { turn: -85, grade: -0.07, sideSlope: -0.18 });
      t.seg(12, { grade: -0.06 });
      t.ledge(1.2, { grade: -0.02, buildLen: 8 });
      t.seg(22, { grade: -0.16 });
      t.rocks(20, 0.15, { grade: -0.1 });
      t.mark('token', { label: 'Rime Garden', lat: 1.1, up: 1.4, at: -10 });
      t.seg(12, { grade: -0.06 });
      t.seg(28, { turn: 125, grade: -0.07, sideSlope: 0.2 });
      t.mark('token', { label: 'Cornice Berm', lat: 1.6, up: 1.9, at: -14 });
      t.seg(12, { grade: -0.05 });
      t.bridge(30, 1.5, { grade: -0.05, deck: 2.8 });
      t.mark('token', { label: 'Frozen Beck', lat: 0, up: 3.0, at: -15 });
      t.seg(12, { grade: -0.08 });
      t.checkpoint('Split 1');
      t.seg(26, { turn: -100, grade: -0.07, sideSlope: -0.2 });
      t.seg(12, { grade: -0.09 });
      t.woodKicker(5.8, 29, { grade: -0.04, deck: 3.2 });
      t.mark('token', { label: 'Powder Shot', lat: 0, up: 4.3, at: 4.4 });
      t.seg(5.8, { grade: -0.08 });
      t.mound(1.85, { grade: -0.07, land: 29 });
      t.seg(16, { grade: -0.07 });
      t.roots(16, 0.09, { grade: -0.08 });
      t.log(0.3);
      t.seg(14, { grade: -0.06 });
      t.seg(28, { turn: 110, grade: -0.07, sideSlope: 0.2 });
      t.seg(10, { grade: -0.06 });
      t.rollers(3, 0.45, 8, { grade: -0.04 });
      t.seg(10, { grade: -0.08 });
      t.ledge(1.8, { grade: -0.02, buildLen: 10 });
      t.seg(24, { grade: -0.2 });
      t.seg(14, { grade: -0.04 });
      t.checkpoint('Split 2');
      t.seg(4, { grade: -0.07 });
      // Rime garden on the inside of the bend, or the long way round the berm.
      t.split(24, {
        hard: 'right',
        grade: -0.08,
        turn: -120,
        entry: 14,
        exit: 10,
        island: 3.2,
        laneWidth: 3.2,
        names: { left: 'BERM', right: 'ICE GARDEN' },
        laneSurface: { right: 'rock' },
        islandStyle: 'trees',
        right: (l) => l.seg(1).rocks(22, 0.16),
        left: (l) => l.seg(24),
      });
      t.rocks(12, 0.15, { grade: -0.1 });
      t.seg(10, { grade: -0.05 });
      t.bridge(22, 1.8, { grade: -0.02, deck: 2.9, rampIn: 10, rampOut: 0 }); // ride off the end
      t.seg(22, { grade: -0.16 });
      t.seg(26, { turn: 95, grade: -0.07, sideSlope: 0.16 });
      t.seg(16, { grade: -0.1 });
      t.table(2.15, { lip: 30, deck: 7.0, grade: -0.08 });
      t.mark('token', { label: 'Last Drift', lat: 0, up: 4.0, at: -11 });
      t.seg(18, { grade: -0.07 });
      t.seg(22, { turn: -75, grade: -0.07, sideSlope: -0.14 }); // tight S-berms
      t.seg(10, { grade: -0.06 });
      t.seg(22, { turn: 70, grade: -0.07, sideSlope: 0.14 });
      t.seg(10, { grade: -0.06 });
      t.mud(16, { grade: -0.03 }); // slush
      t.seg(10, { grade: -0.07 });
      t.seg(24, { turn: -60, grade: -0.05, sideSlope: 0 });
      t.seg(24, { grade: -0.02, width: 6.5 });
      t.finish();
      t.seg(38, { grade: 0.0, width: 8 });
      return t.build();
    },
  },
};

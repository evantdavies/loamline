import { ZoneId } from '../types';
import { Trail, TrailBuilder } from './Trail';
import { SKILLS_PARK_DESIGN } from '../tutorial/SkillsPark';
import { genZoneDesign, isGenZoneId } from './TrailGen';
import { EXTRA_ZONE_DESIGNS } from './ZonesExtra';
import type { HillOpts } from './Terrain';
import { TRAIL_FIT } from './trailFit';
import { RED_MESA } from './trails/red_mesa';
import { MOSSBACK } from './trails/mossback';
import { TINDERBOX } from './trails/tinderbox';
import { NIGHT_SHIFT } from './trails/night_shift';
import { FIRST_LIGHT } from './trails/first_light';
import { HEADLAND } from './trails/headland';
import { WHITEOUT } from './trails/whiteout';

export interface ZoneDesign {
  theme: string;
  seed: number;
  build: () => Trail;
  /**
   * Build the ground as a hillside the trail is benched into (a fall line, a valley below, ridges
   * and gullies beside the trail) instead of ground that simply follows the trail. See `Terrain.ts`.
   */
  hill?: boolean | HillOpts;
}

/**
 * Trail scripts. Headings swing left / right of the fall line so the trail never crosses itself;
 * grades are rise-per-metre (negative = downhill).
 */
const BASE_ZONE_DESIGNS: Partial<Record<ZoneId, ZoneDesign>> = {
  // -------------------------------------------------------------------------------------------
  // HONEY RUN — green flow trail zig-zagging down a meadow hillside. Machine-built: wide, bermed,
  // everything at one rolling speed. Six traverses linked by big berms; nothing punishes rolling it.
  // Set pieces: the Honeycomb (three linked berms), the rhythm trio, the hip into the last corner.
  // Every jump, berm and roller set is sized for the rolling speed measured at it (`fit`).
  // -------------------------------------------------------------------------------------------
  honey_run: {
    theme: 'meadow',
    seed: 3,
    hill: true,
    build: () => {
      const t = new TrailBuilder({ y: 150, heading: 70, width: 4.6, fit: TRAIL_FIT.honey_run });
      const bell = (label: string, lat: number, up: number, at = 0): void => {
        t.mark('token', { label, lat, up, at });
      };
      /** A bell in the flight line over the deck of the jump just laid. */
      const bellOver = (label: string): void => {
        const f = t.last;
        if (f?.geom) bell(label, 0, 2.3, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
      };
      const TRAIL = -0.1; // the traverses
      const ROLL = 9.5; // the speed the berms are banked for, m/s: the pace the whole trail rolls at

      // Gate, then a roll-in steep enough that the hill, not the pedals, gives the first speed.
      t.seg(12, { grade: -0.01 });
      t.seg(30, { grade: -0.24 });
      // Traverse 1: three logs to hop on a mellow straight, each with a way round.
      t.seg(22, { grade: -0.08 });
      t.log(0.15, { side: 1 });
      t.seg(24);
      t.log(0.25, { side: -1 });
      t.seg(24);
      t.log(0.35, { side: 1 });
      t.seg(18, { grade: TRAIL });
      t.berm(-140, 12, { v: ROLL, grade: -0.07 });

      // Traverse 2: rollers to pump, then the first small table.
      t.seg(12, { grade: TRAIL });
      t.pumpRollers(4, { fit: 'rollers', v: 9, amp: 0.45, grade: -0.085 });
      bell('Roller Crest', 0, 1.7, -14);
      t.seg(14, { grade: -0.13 });
      t.tabletop({ fit: 'first', v: 9, lip: 17, window: 4, grade: TRAIL });
      bellOver('First Flight');
      t.seg(22, { grade: TRAIL });
      t.checkpoint('Split 1');
      t.seg(6);
      t.berm(140, 12, { v: ROLL, grade: -0.06 });

      // Traverse 3: a medium table, then the step-down (a table whose landing sits lower: it rolls).
      t.seg(16, { grade: -0.14 });
      t.tabletop({ fit: 'meadow', v: 10, lip: 20, window: 3.5, grade: TRAIL });
      bellOver('Meadow Air');
      t.seg(26, { grade: TRAIL });
      t.stepDown({ fit: 'step', v: 10, lip: 8, step: 0.7, window: 4, grade: TRAIL });
      t.seg(22, { grade: -0.09 });
      t.berm(-150, 11, { v: ROLL, grade: -0.06 });
      bell('High on the Berm', -1.6, 1.9, -14);

      // Traverse 4: first split (a kicker table inside, grass rollers outside), then the rhythm trio.
      t.seg(8, { grade: TRAIL });
      t.split(26, {
        hard: 'left',
        grade: TRAIL,
        turn: 20,
        entry: 16,
        exit: 10,
        names: { left: 'KICKER', right: 'MEADOW' },
        laneSurface: { right: 'grass' },
        islandStyle: 'tape',
        bonus: 200,
        left: (l) => l.seg(3).tabletop({ fit: 'kicker', v: 9, lip: 22, window: 3 }),
        right: (l) => l.seg(4).rollers(2, 0.35, 10),
      });
      t.seg(18, { grade: -0.13 });
      t.rhythm(3, { fit: 'rhythm', v: 9, lip: 15, window: 4, spacing: 3, grade: -0.09 });
      t.seg(18, { grade: TRAIL });
      t.checkpoint('Split 2');
      t.seg(6);
      t.berm(140, 12, { v: ROLL, grade: -0.06 });

      // Traverse 5: the Honeycomb, three linked berms, and a hip that swings into the last corner.
      t.seg(10, { grade: -0.12 });
      t.berm(-65, 14, { v: ROLL, grade: -0.08 });
      t.berm(130, 13, { v: ROLL });
      t.berm(-65, 14, { v: ROLL });
      t.seg(14, { grade: -0.13 });
      t.hip({ fit: 'hip', v: 9.5, lip: 18, window: 4, turn: -30, width: 6.2, grade: TRAIL });
      t.seg(14, { grade: TRAIL, width: 4.6 });
      t.berm(-105, 12, { v: ROLL, grade: -0.06 });

      // Traverse 6: the biggest table on the trail, then a long run-out to the arch.
      t.seg(18, { grade: -0.15 });
      t.tabletop({ fit: 'last', v: 10.5, lip: 22, window: 3.5, grade: TRAIL });
      bellOver('Last Table');
      t.seg(28, { grade: -0.06 });
      t.seg(26, { turn: 40, grade: -0.04 });
      t.seg(26, { grade: -0.02, width: 6 });
      t.finish();
      t.seg(40, { grade: 0.0, width: 8 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // SLATE WORKS — technical singletrack down the benches of an abandoned quarry. A worn line 1.5 to
  // 2.5 m wide, benched into the hillside (a cut bank above, the drop-off below), with solid slate on
  // the line: every rock garden has a clean line threading the blocks and a straight line that runs
  // into them. Birch roots across the old spoil, braking bumps into every hairpin. Drops and the
  // set pieces stay wider where they need it. Set pieces: the Incline (a long chute), the Slate Roof
  // (a rock roll), the off-camber Ledge Walk, two bench drops, and the Big Bench (a three-metre drop,
  // or the rock chute round it). 13 cowbells, most of them on the brave line.
  // -------------------------------------------------------------------------------------------
  slate_works: {
    theme: 'quarry',
    seed: 41,
    hill: true,
    build: () => {
      const t = new TrailBuilder({ y: 220, heading: 70, width: 3.4, fit: TRAIL_FIT.slate_works });
      const bell = (label: string, lat: number, up: number, at = 0): void => {
        t.mark('token', { label, lat, up, at });
      };
      const BENCH = -0.05; // recovery
      const TRAV = -0.15; // the traverses between pitches
      const LINE = 1.6; // the worn singletrack
      const VERGE = 0.3; // all that is left beside it before the bank or the drop
      // The quarry face is steeper than the line of the trail alone makes it: the traverses are cut into
      // it, uphill on the left (L) or the right (R), the pitches between them run down the fall line.
      const L = -0.4;
      const R = 0.4;

      t.seg(12, { grade: -0.01 });
      bell('Gatehouse', 0, 1.3, -4);
      t.seg(18, { grade: -0.22, width: 2.2, bench: VERGE, sideSlope: L });
      // The top bench: loose slate on the line from the start.
      t.seg(6, { grade: TRAV, width: LINE });
      t.techRocks(16, { v: 5.5, size: [0.12, 0.2], density: 0.8, width: 1.8, grade: TRAV });
      t.seg(8, { grade: -0.1, width: LINE, bumps: 0.04 });
      t.flatCorner(-55, 9, { v: 6, grade: -0.1, width: 2 });
      t.seg(8, { grade: -0.1, width: 2, sideSlope: 0 });
      // Down the fall line: the Incline, a long 50 % chute. Brake before it, not on it.
      t.chute(8, { face: -0.5, v: 5.5, gradeOut: BENCH, width: 2.2 });
      bell('The Incline', 0, 1.4, -9);
      t.seg(14, { grade: BENCH, width: LINE });
      // Chunk: the big rock garden. The clean line weaves round the blocks; straight down is faster
      // until a block stops the front wheel.
      t.techRocks(26, { v: 5, size: [0.18, 0.3], width: 2.4, grade: -0.14 });
      bell('Chunk', 0.5, 1.5, -12);
      t.seg(8, { grade: -0.1, width: LINE, bumps: 0.045 });
      t.flatCorner(55, 9, { v: 6, grade: -0.09, width: 2, sideSlope: L });
      t.seg(8, { grade: -0.08, width: 2.2 });
      // First bench: a rock ledge with a landing matched to it, onto the flatter bench below, which
      // bleeds off the speed before the hairpin.
      t.drop({ fit: 'bench1', v: 6.5, h: 1.3, window: 4, grade: -0.08, gradeOut: BENCH, width: 2.6 });
      bell('First Bench', 0, 2.2, -(t.last?.len ?? 12) + (t.last?.lipAt ?? 3) + 2.4);
      t.seg(12, { grade: BENCH, width: 1.8 });
      t.seg(12, { grade: -0.07, width: 1.8, bumps: 0.06 });
      t.switchback(-140, { radius: 6.5, v: 4.5, grade: -0.08, width: 2.4, rut: 0.04 });
      bell('Hairpin', -0.9, 1.4, -7);
      t.seg(8, { grade: TRAV, width: LINE, sideSlope: R });
      // The Ledge Walk: an off-camber traverse on a narrow shelf, falling away to the left.
      t.offCamber(30, { tilt: 10, low: 'left', v: 6, grade: -0.11, width: 1.5 });
      bell('Exposure', 0.5, 1.5, -15);
      t.seg(10, { grade: -0.08, width: LINE });
      t.checkpoint('Split 1');
      t.flatCorner(55, 9, { v: 6, grade: -0.08, width: 2, sideSlope: 0 });
      t.seg(8, { grade: -0.08, width: 2.2 });
      // The Slate Roof: a rock roll, domed at the top with a hard compression at its foot.
      t.slab(6, { face: -0.62, v: 4.5, gradeOut: BENCH, width: 2.6 });
      bell('Slate Roof', 0, 1.4, -8);
      t.seg(14, { grade: BENCH, width: LINE });
      // Root Cellar: birch roots across the line from the bank on the left. Square and thin on the
      // right, thick and running along the line on the left.
      t.techRoots(18, { v: 5, from: 'left', width: 1.8, grade: -0.14, stones: 0.3 });
      bell('Root Cellar', -0.5, 1.5, -9);
      t.seg(8, { grade: -0.1, width: LINE, bumps: 0.045 });
      t.flatCorner(-55, 9, { v: 6, grade: -0.09, width: 2, sideSlope: R });
      t.seg(8, { grade: -0.08, width: 2.2 });
      // Second bench: two metres, same idea.
      t.drop({ fit: 'bench2', v: 7, h: 2.0, window: 4, grade: -0.08, gradeOut: BENCH, width: 2.6 });
      bell('Second Bench', 0, 2.6, -(t.last?.len ?? 14) + (t.last?.lipAt ?? 3) + 3);
      t.seg(12, { grade: BENCH, width: 1.8 });
      t.seg(12, { grade: -0.07, width: 1.8, bumps: 0.06 });
      t.switchback(150, { radius: 6.5, v: 4.5, grade: -0.08, width: 2.4, rut: 0.04 });
      bell('Crusher Corner', 0.9, 1.4, -7);
      t.seg(12, { grade: -0.09, width: LINE, sideSlope: L });
      t.checkpoint('Split 2');
      t.seg(4, { grade: -0.1 });
      // Rubble: the steepest garden, the clean line down its right-hand side.
      t.techRocks(22, { v: 5, size: [0.2, 0.32], clean: 'right', width: 2.2, grade: -0.18 });
      bell('Rubble', -0.5, 1.5, -11);
      t.seg(6, { grade: -0.08, width: LINE, bumps: 0.04 });
      t.flatCorner(-65, 9, { v: 6, grade: -0.08, width: 2.2 });
      t.seg(4, { grade: -0.06, width: 3.4, bench: false, sideSlope: 0 });
      // The Big Bench: send the three-metre drop, or take the rock chute round it.
      t.split(22, {
        hard: 'right',
        grade: -0.06,
        entry: 16,
        exit: 10,
        island: 5,
        laneWidth: 3.4,
        names: { left: 'CHUTE', right: 'BIG BENCH' },
        laneSurface: { left: 'rock' },
        islandStyle: 'rocks',
        bonus: 400,
        // The way round is a rock chute: the ground of the drop's lane without the drop, and blocks on it.
        left: (l) => l.techRocks(18, { v: 5, size: [0.14, 0.24], density: 0.9 }),
        right: (l) => {
          l.drop({ fit: 'bigBench', v: 7.5, h: 3.0, window: 4, gradeOut: -0.06 });
          l.mark('token', { label: 'The Big Bench', lat: 0, up: 3.4, at: -(l.last?.len ?? 20) + (l.last?.lipAt ?? 3) + 3.5 });
        },
      });
      t.seg(20, { grade: BENCH, width: LINE, bench: VERGE });
      t.flatCorner(50, 10, { v: 7, grade: -0.08, width: 2.2, sideSlope: L });
      // Loading bay: a step-down at speed to finish. It rolls if you would rather.
      t.seg(14, { grade: -0.14, width: 2.4 });
      t.stepDown({ fit: 'bay', v: 9, lip: 8, step: 1.3, window: 3, grade: -0.1, width: 3 });
      t.seg(6, { grade: -0.06, width: 2 });
      // The old weighbridge yard: roots from the birches that have taken it, then the run-out.
      t.techRoots(14, { v: 6.5, from: 'right', width: 2, grade: -0.1, thick: [0.06, 0.1] });
      t.seg(6, { grade: -0.07, width: 2.2 });
      t.seg(22, { turn: -35, grade: -0.05 });
      bell('Weighbridge', 0.6, 1.5, -8);
      t.seg(26, { grade: -0.02, width: 8, bench: false, sideSlope: 0 });
      t.finish();
      t.seg(42, { grade: 0.0, width: 10 });
      return t.build();
    },
  },
};

/** The built-in trail scripts. Use `getZoneDesign` to look a trail up: it also knows generated trails. */
/** The other seven built-in trails, one file each in `trails/`. */
const TRAIL_FILES: Partial<Record<ZoneId, ZoneDesign>> = {
  red_mesa: RED_MESA,
  mossback: MOSSBACK,
  tinderbox: TINDERBOX,
  night_shift: NIGHT_SHIFT,
  first_light: FIRST_LIGHT,
  headland: HEADLAND,
  whiteout: WHITEOUT,
};

export const ZONE_DESIGNS = { ...BASE_ZONE_DESIGNS, ...TRAIL_FILES, ...EXTRA_ZONE_DESIGNS } as Partial<Record<ZoneId, ZoneDesign>>;

/** Trail script for any id. Falls back to Honey Run for an unknown id. */
export function getZoneDesign(id: ZoneId): ZoneDesign {
  const builtin = ZONE_DESIGNS[id];
  if (builtin) return builtin;
  if (id === 'skills_park' && SKILLS_PARK_DESIGN) return SKILLS_PARK_DESIGN;
  if (isGenZoneId(id)) {
    const design = genZoneDesign(id);
    if (design) return design;
  }
  return ZONE_DESIGNS.honey_run as ZoneDesign;
}

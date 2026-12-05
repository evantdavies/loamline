import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// FIRST LIGHT — double black, the finale: a long ridge-line descent at alpine dawn, from the
// summit cairn to the valley pines. Three parts, each harder than anything before it in the game:
// the Knife Edge (fast, exposed ridge running down the crest, rollers and a table built for real
// speed, then the Scree Chute off the end of the ridge and the scree fan below it), the Face (a
// narrow off-camber shelf, the Staircase of three rutted hairpins with rock steps between them, the
// Sunrise Slab and the Cornice drop) and the Treeline (a step-down, the Granite Steps, a ledge,
// then berms, a hip, the Notch gap and Daybreak, the big table near the bottom).
// Below the ridge the technical line is a worn groove 1.7 to 2.4 m wide, benched into the scree and
// the face, with loose rock on it: every rough piece has a clean line round the blocks and a
// straight one through them. Recovery benches after every hard part. Every jump, berm and roller
// set is sized for the rolling speed measured at it (`fit`).
// Set pieces: the Scree Chute, the Staircase, Daybreak.
// -------------------------------------------------------------------------------------------

/** The Granite Steps, rock by rock: local distance, lateral offset, proud height, footprint radius. */
const GRANITE_STEPS: { d: number; lat: number; h: number; r: number; square?: number; yaw?: number }[] = [
  // The steps: a wide slab and a narrower one beside it, each a hand high.
  { d: 2.4, lat: -0.52, h: 0.12, r: 0.42, square: 0.95, yaw: 0.3 },
  { d: 2.8, lat: -0.02, h: 0.1, r: 0.24, square: 0.95, yaw: 1.1 },
  { d: 6.6, lat: -0.48, h: 0.16, r: 0.44, square: 0.95, yaw: -0.4 },
  { d: 7.0, lat: 0.0, h: 0.13, r: 0.24, square: 0.9, yaw: 0.6 },
  { d: 11.2, lat: -0.55, h: 0.14, r: 0.4, square: 0.95, yaw: 0.9 },
  { d: 11.5, lat: -0.06, h: 0.12, r: 0.25, square: 0.95, yaw: -0.2 },
  { d: 15.6, lat: -0.5, h: 0.18, r: 0.45, square: 0.95, yaw: 0.2 },
  { d: 16.0, lat: 0.0, h: 0.15, r: 0.23, square: 0.9, yaw: 1.4 },
  { d: 19.8, lat: -0.45, h: 0.12, r: 0.4, square: 0.95, yaw: -0.8 },
  // Blocks and stones between them.
  { d: 4.6, lat: -0.25, h: 0.2, r: 0.22, square: 0.6 },
  { d: 9.0, lat: -0.7, h: 0.24, r: 0.25, square: 0.7, yaw: 0.5 },
  { d: 13.4, lat: -0.2, h: 0.2, r: 0.21, square: 0.65 },
  { d: 17.9, lat: -0.72, h: 0.22, r: 0.24, square: 0.7, yaw: 1.2 },
  { d: 3.7, lat: -0.85, h: 0.07, r: 0.12, square: 0.4 },
  { d: 8.2, lat: 0.1, h: 0.08, r: 0.12, square: 0.5 },
  { d: 12.6, lat: -0.88, h: 0.08, r: 0.13, square: 0.4 },
  { d: 20.9, lat: 0.05, h: 0.09, r: 0.12, square: 0.5 },
  // The clean line: bedrock flush with the tread, and gravel.
  { d: 5.4, lat: 0.62, h: 0.035, r: 0.32, square: 0.95 },
  { d: 14.2, lat: 0.7, h: 0.035, r: 0.3, square: 0.95 },
  { d: 1.2, lat: 0.55, h: 0.04, r: 0.09, square: 0.3 },
  { d: 9.9, lat: 0.78, h: 0.045, r: 0.09, square: 0.3 },
  { d: 18.6, lat: 0.6, h: 0.04, r: 0.08, square: 0.3 },
];

export const FIRST_LIGHT: ZoneDesign = {
  theme: 'alpine',
  seed: 53,
  hill: { relief: 9, crags: 1.5, valley: 40 },
  build: () => {
    const t = new TrailBuilder({ y: 320, heading: 0, width: 3.6, fit: TRAIL_FIT.first_light });
    const bell = (label: string, lat: number, up: number, at = 0): void => {
      t.mark('token', { label, lat, up, at });
    };
    /** A bell in the flight line over the deck of the jump just laid. */
    const bellOver = (label: string, up = 2.6): void => {
      const f = t.last;
      if (f?.geom) bell(label, 0, up, f.s0 + f.geom.lipAt + f.geom.gap * 0.55 - t.s);
    };
    const BENCH = -0.05; // recovery
    const RIDGE = -0.14; // the crest of the ridge
    const FACE = -0.15; // the traverses on the face
    const LINE = 1.7; // the worn line across the face
    const TREAD = 2.0; // the scree and the pines
    const VERGE = 0.3; // all there is beside it before the bank or the drop
    // Below the ridge the line is cut across the slope: the hill rises on the left (L) or the right
    // (R), steeper than the fitted hillside alone makes it.
    const L = -0.35;
    const R = 0.35;

    // ---- The Knife Edge ------------------------------------------------------------------
    // Gate at the summit cairn, then a steep roll-in: the mountain gives the speed, not the pedals.
    t.seg(12, { grade: -0.01 });
    t.seg(26, { grade: -0.28 });
    // Down the crest of the ridge, following its kinks: fast, open, nowhere to hide.
    t.seg(28, { grade: RIDGE, width: 3.2, turn: 10 });
    t.pumpRollers(4, { fit: 'crest', v: 11, amp: 0.5, grade: -0.12 });
    t.seg(24, { grade: -0.17, turn: -14 });
    // Skyline: a low, flat lip at full ridge speed and a deep landing, so the rolling speed lands soft.
    t.tabletop({ fit: 'skyline', v: 12, lip: 17, window: 2.5, grade: -0.13, sink: 1.5 });
    bellOver('Skyline');
    t.seg(24, { grade: RIDGE, turn: 6 });
    // A kink in the ridge, unbanked, at speed: brake first.
    t.flatCorner(-35, 16, { v: 9, grade: -0.12 });
    // Off the end of the ridge the line pinches to a groove, chattered by everyone braking for the chute.
    t.seg(16, { grade: -0.1, width: 2.4, bumps: 0.03 });
    // The Scree Chute: straight off the end of the ridge down a 60 % scree gully. Brake before it,
    // not on it.
    t.chute(17, { face: -0.6, v: 5.5, gradeOut: BENCH, width: 2.4 });
    t.seg(20, { grade: BENCH, width: TREAD, bench: VERGE, sideSlope: R });
    // The scree fan below it, the line cut across loose rock: blocks on the straight line, the
    // smoother way down its left (outer) edge.
    t.techRocks(32, { v: 5.5, size: [0.16, 0.3], density: 1.3, clean: 'left', width: 2.4, grade: -0.2 });
    bell('Scree Fan', 0.5, 1.5, -14);
    t.seg(8, { grade: -0.1, width: TREAD, bumps: 0.05 });
    t.flatCorner(105, 9, { v: 6, grade: -0.09, width: 2.2, rut: 0.03 });
    t.seg(10, { grade: -0.1, width: LINE, sideSlope: L });
    t.checkpoint('Split 1');

    // ---- The Face ------------------------------------------------------------------------
    // Exposure: a narrow off-camber shelf across the face, leaning toward the drop.
    t.offCamber(36, { tilt: 12, low: 'right', v: 6, grade: -0.13, width: LINE });
    t.seg(10, { grade: -0.1, width: TREAD, bumps: 0.05 });
    // The Staircase: three rutted hairpins stacked down the face, a steep rock pitch between each.
    t.switchback(-150, { radius: 6.5, v: 4.5, grade: -0.08, width: 2.4, rut: 0.04 });
    t.seg(6, { grade: -0.14, width: TREAD, sideSlope: R });
    t.chute(5, { face: -0.45, v: 5, gradeOut: -0.08, width: 2.2 });
    t.seg(8, { grade: -0.08, width: TREAD, bumps: 0.05 });
    t.switchback(150, { radius: 6.5, v: 4.5, grade: -0.08, width: 2.4, rut: 0.04 });
    t.seg(8, { grade: -0.14, width: TREAD, sideSlope: L });
    // Rock steps down the middle leg: square blocks on the straight line, a clean line down the right.
    t.techRocks(18, { v: 5, size: [0.18, 0.32], clean: 'right', width: 2.2, grade: -0.22 });
    t.seg(8, { grade: -0.08, width: TREAD, bumps: 0.055 });
    t.switchback(-150, { radius: 6.5, v: 4.5, grade: -0.08, width: 2.4, rut: 0.04 });
    bell('Staircase', 0.9, 1.4, -7);
    // Out across the foot of the Staircase on loose scree: small stuff everywhere, the odd block on
    // the straight line, a clean line weaving through.
    t.seg(3, { grade: FACE, width: LINE, sideSlope: R });
    t.techRocks(12, { v: 5.5, size: [0.15, 0.24], density: 0.9, width: 1.9, grade: FACE });
    t.flatCorner(65, 9, { v: 6, grade: -0.09, width: 2.2 });
    t.seg(8, { grade: -0.1, width: 2.2 });
    // The Sunrise Slab: a long 65 % rock roll catching the first sun, domed at the top. Its foot is
    // a little longer than the default (exitR), or a rider pumping down the face is thrown at the bottom.
    t.slab(12, { face: -0.65, v: 4.5, gradeOut: BENCH, width: 2.8, exitR: 6 });
    bell('Sunrise Slab', 0, 1.4, -10);
    t.seg(18, { grade: BENCH, width: TREAD });
    t.seg(4, { grade: BENCH, width: 3, bench: false, sideSlope: 0 });
    // The Cornice: send the drop off the rock lip, or take the goat track down the rock beside it.
    t.split(24, {
      hard: 'left',
      grade: -0.07,
      entry: 16,
      exit: 18,
      island: 5,
      laneWidth: 2.6,
      names: { left: 'CORNICE', right: 'GOAT TRACK' },
      laneSurface: { right: 'rock' },
      islandStyle: 'rocks',
      bonus: 400,
      left: (l) => {
        l.drop({ fit: 'cornice', v: 7, h: 2.8, window: 3, gradeOut: -0.06 });
        l.mark('token', { label: 'The Cornice', lat: 0, up: 3.2, at: -(l.last?.len ?? 20) + (l.last?.lipAt ?? 3) + 3.5 });
      },
      right: (l) => l.techRocks(18, { v: 5, size: [0.14, 0.24], density: 0.9 }),
    });
    t.seg(18, { grade: BENCH, width: TREAD, bench: VERGE });
    t.checkpoint('Split 2');

    // ---- The Treeline --------------------------------------------------------------------
    // Into the trees: an unbanked corner off the bench, so both lines out of the Cornice meet it at one speed.
    t.flatCorner(60, 11, { v: 8, grade: -0.08, width: 2.4, sideSlope: L });
    t.seg(22, { grade: -0.17, width: 2.6 });
    t.stepDown({ fit: 'treeline', v: 10, lip: 10, step: 1.4, window: 2.5, grade: -0.12, width: 3.2 });
    t.seg(16, { grade: -0.12, width: TREAD });
    // The Granite Steps: low, square-edged slabs of bedrock stepping down across the straight line,
    // blocks between them. The clean line runs down the right-hand ends of the steps, over bedrock
    // flush with the tread.
    t.techRocks(22, { v: 5.5, clean: 'right', width: TREAD, grade: -0.17, place: GRANITE_STEPS });
    bell('Granite Steps', -0.45, 1.5, -11);
    t.seg(8, { grade: -0.1, width: TREAD });
    // A granite ledge between the pines, landing onto a bench before the next corner.
    t.drop({ fit: 'ledge', v: 7, h: 1.6, window: 3, grade: -0.08, gradeOut: BENCH, width: 2.8 });
    t.seg(16, { grade: BENCH, width: TREAD });
    t.berm(-110, 12, { fit: 'lowBerm', v: 8, grade: -0.07, width: 3.6, bench: false, sideSlope: 0 });
    t.seg(26, { grade: -0.18 });
    t.hip({ fit: 'hip', v: 10, lip: 20, window: 2, turn: 20, width: 6, grade: -0.12, sink: 0.8 });
    t.seg(12, { grade: -0.12, width: 3.8 });
    t.berm(80, 14, { fit: 'notchBerm', v: 10, grade: -0.08 });
    // The bend comes before the Notch, so both of its lanes run straight.
    t.seg(30, { grade: -0.2, turn: -30 });
    // The Notch: a real gap over a cleft in the rock, or the bypass round it. A long closing taper:
    // both lines come out of it fast and still out on their own side, and need the room to come back
    // onto one tread.
    t.split(30, {
      hard: 'right',
      grade: -0.12,
      entry: 18,
      exit: 32,
      island: 5.5,
      names: { left: 'BYPASS', right: 'THE NOTCH' },
      laneSurface: { left: 'grass' },
      islandStyle: 'rocks',
      bonus: 450,
      right: (l) => {
        l.seg(2).gap({ fit: 'notch', v: 11.5, lip: 20, window: 2 });
        l.mark('token', { label: 'The Notch', lat: 0, up: 3.4, at: -(l.last?.len ?? 20) + (l.last?.lipAt ?? 8) + 5 });
      },
      left: (l) => l.seg(4).pumpRollers(2, { fit: 'bypass', v: 10, amp: 0.4 }),
    });
    t.seg(6, { grade: -0.1 });
    t.checkpoint('Split 3');
    t.berm(-55, 14, { fit: 'lastBerm', v: 10, grade: -0.07 });
    // Daybreak: a steep roll-in down the last slope to the big table near the bottom.
    t.seg(18, { grade: -0.12 });
    t.seg(36, { grade: -0.26 });
    t.tabletop({ fit: 'daybreak', v: 13, lip: 17, window: 1.8, grade: -0.14, sink: 1.6 });
    bellOver('Daybreak', 3);
    t.seg(30, { grade: -0.07 });
    t.seg(26, { turn: 45, grade: -0.04 });
    t.seg(26, { grade: -0.02, width: 8 });
    t.finish();
    t.seg(44, { grade: 0.0, width: 10 });
    return t.build();
  },
};

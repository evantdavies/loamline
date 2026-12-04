import { TrailBuilder } from '../Trail';
import { TRAIL_FIT } from '../trailFit';
import type { ZoneDesign } from '../Zones';

// -------------------------------------------------------------------------------------------
// FIRST LIGHT — double black, the finale: a long ridge-line descent at alpine dawn, from the
// summit cairn to the valley pines. Three parts, each harder than anything before it in the game:
// the Knife Edge (fast, exposed ridge running down the crest, rollers and a table built for real
// speed, then the Scree Chute off the end of the ridge and the scree fan below it), the Face (an
// off-camber traverse, the Staircase of three stacked hairpins, the Sunrise Slab and the Cornice
// drop) and the Treeline (berms, a step-down, roots, a ledge, a hip, the Notch gap and Daybreak,
// the big table near the bottom). Recovery benches after every hard part. Every jump, berm and
// roller set is sized for the rolling speed measured at it (`fit`).
// Set pieces: the Scree Chute, the Staircase, Daybreak.
// -------------------------------------------------------------------------------------------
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
    t.seg(16, { grade: -0.1 });
    // The Scree Chute: straight off the end of the ridge down a 60 % scree gully. Brake before it,
    // not on it.
    t.chute(17, { face: -0.6, v: 5.5, gradeOut: BENCH });
    t.seg(20, { grade: BENCH });
    // The scree fan below it: loose rock, straight through is fast, the left side is smoother.
    t.rockGarden(32, { amp: 0.3, safe: 'left', v: 6.5, grade: -0.2, width: 4.4 });
    t.seg(8, { grade: -0.1, width: 3.6 });
    t.flatCorner(105, 9, { v: 6, grade: -0.09 });
    t.seg(10, { grade: -0.1 });
    t.checkpoint('Split 1');

    // ---- The Face ------------------------------------------------------------------------
    // Exposure: an off-camber traverse leaning toward the drop.
    t.offCamber(36, { tilt: 12, low: 'right', v: 6, grade: -0.13 });
    t.seg(10, { grade: -0.1, width: 3.6 });
    // The Staircase: three hairpins stacked down the face, a steep pitch between each.
    t.switchback(-150, { radius: 6.5, v: 4.5, grade: -0.08, width: 5.2 });
    t.seg(6, { grade: -0.14, width: 3.6 });
    t.chute(5, { face: -0.45, v: 5, gradeOut: -0.08 });
    t.seg(8, { grade: -0.08 });
    t.switchback(150, { radius: 6.5, v: 4.5, grade: -0.08, width: 5.2 });
    t.seg(8, { grade: -0.14, width: 3.6 });
    t.rockGarden(18, { amp: 0.24, safe: 'right', v: 5.5, grade: -0.22, width: 4.2 });
    t.seg(8, { grade: -0.08, width: 3.6 });
    t.switchback(-150, { radius: 6.5, v: 4.5, grade: -0.08, width: 5.2 });
    t.seg(14, { grade: FACE, width: 3.6 });
    t.flatCorner(65, 9, { v: 6, grade: -0.09 });
    t.seg(8, { grade: -0.1 });
    // The Sunrise Slab: a long 65 % rock roll catching the first sun, domed at the top. Its foot is
    // a little longer than the default (exitR), or a rider pumping down the face is thrown at the bottom.
    t.slab(12, { face: -0.65, v: 4.5, gradeOut: BENCH, width: 4.2, exitR: 6 });
    bell('Sunrise Slab', 0, 1.4, -10);
    t.seg(22, { grade: BENCH, width: 3.6 });
    // The Cornice: send the drop off the rock lip, or take the goat track down beside it.
    t.split(24, {
      hard: 'left',
      grade: -0.07,
      entry: 16,
      exit: 10,
      island: 5,
      laneWidth: 3.4,
      names: { left: 'CORNICE', right: 'GOAT TRACK' },
      laneSurface: { right: 'rock' },
      islandStyle: 'rocks',
      bonus: 400,
      left: (l) => {
        l.drop({ fit: 'cornice', v: 7, h: 2.8, window: 3, gradeOut: -0.06 });
        l.mark('token', { label: 'The Cornice', lat: 0, up: 3.2, at: -(l.last?.len ?? 20) + (l.last?.lipAt ?? 3) + 3.5 });
      },
      right: (l) => l.seg(18),
    });
    t.seg(22, { grade: BENCH });
    t.checkpoint('Split 2');

    // ---- The Treeline --------------------------------------------------------------------
    // Into the trees: an unbanked corner off the bench, so both lines out of the Cornice meet it at one speed.
    t.flatCorner(60, 11, { v: 8, grade: -0.08 });
    t.seg(22, { grade: -0.17 });
    t.stepDown({ fit: 'treeline', v: 10, lip: 10, step: 1.4, window: 2.5, grade: -0.12 });
    t.seg(16, { grade: -0.12 });
    t.rootLattice(22, { amp: 0.14, v: 6.5, grade: -0.17 });
    t.seg(8, { grade: -0.1 });
    // A granite ledge between the pines, landing onto a bench before the next corner.
    t.drop({ fit: 'ledge', v: 7, h: 1.6, window: 3, grade: -0.08, gradeOut: BENCH });
    t.seg(16, { grade: BENCH });
    t.berm(-110, 12, { fit: 'lowBerm', v: 8, grade: -0.07 });
    t.seg(26, { grade: -0.18 });
    t.hip({ fit: 'hip', v: 10, lip: 20, window: 2, turn: 20, width: 6, grade: -0.12, sink: 0.8 });
    t.seg(12, { grade: -0.12, width: 3.8 });
    t.berm(80, 14, { fit: 'notchBerm', v: 10, grade: -0.08 });
    t.seg(30, { grade: -0.2 });
    // The Notch: a real gap over a cleft in the rock, or the bypass round it.
    t.split(30, {
      hard: 'right',
      grade: -0.12,
      turn: -30,
      entry: 18,
      exit: 10,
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
    t.seg(14, { grade: -0.1 });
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

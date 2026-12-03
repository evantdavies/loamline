import { ZoneId } from '../types';
import { Trail, TrailBuilder } from './Trail';
import { EXTRA_ZONE_DESIGNS } from './ZonesExtra';

export interface ZoneDesign {
  theme: string;
  seed: number;
  build: () => Trail;
}

/**
 * Trail scripts. Headings swing left / right of the fall line so the trail never crosses itself;
 * grades are rise-per-metre (negative = downhill).
 */
const BASE_ZONE_DESIGNS: Partial<Record<ZoneId, ZoneDesign>> = {
  // -------------------------------------------------------------------------------------------
  // HONEY RUN — green flow trail through a golden-hour meadow. Teaches everything gently.
  // -------------------------------------------------------------------------------------------
  honey_run: {
    theme: 'meadow',
    seed: 3,
    build: () => {
      const t = new TrailBuilder({ y: 64, heading: 0, width: 4 });
      t.seg(12, { grade: -0.01, width: 4 });
      t.seg(20, { grade: -0.17 }); // roll-in
      t.seg(40, { grade: -0.04 }); // manual straight
      t.log(0.15, { side: 1 });
      t.seg(22);
      t.log(0.25, { side: -1 });
      t.seg(24);
      t.log(0.35, { side: 1 });
      t.seg(20, { grade: -0.05 });
      t.seg(30, { turn: 70, grade: -0.06 });
      t.seg(16, { grade: -0.05 });
      t.rollers(4, 0.42, 8.5, { grade: -0.03 });
      t.mark('token', { label: 'Roller Crest', lat: 0, up: 1.7, at: -13 });
      t.seg(10, { grade: -0.05 });
      t.seg(34, { turn: -140, grade: -0.06 });
      t.seg(18, { grade: -0.1 });
      t.table(1.65, { lip: 29, deck: 5.8, grade: -0.07 });
      t.mark('token', { label: 'First Flight', lat: 0, up: 3.3, at: -9 });
      t.seg(24, { grade: -0.06 });
      t.checkpoint('Split 1');
      t.seg(32, { turn: 130, grade: -0.06 });
      t.mark('token', { label: 'High on the Berm', lat: 1.7, up: 1.9, at: -16 });
      t.seg(14, { grade: -0.06 });
      t.seg(30, { turn: -110, grade: -0.06 });
      t.seg(22, { grade: -0.11 });
      t.table(1.95, { lip: 30, deck: 6.4, grade: -0.075 });
      t.mark('token', { label: 'Meadow Air', lat: 0, up: 3.8, at: -10 });
      t.seg(20, { grade: -0.06 });
      t.rollers(3, 0.5, 9.5, { grade: -0.03 });
      t.seg(8, { grade: -0.05 });
      t.seg(28, { turn: 100, grade: -0.06 });
      t.ledge(0.95, { grade: -0.02, buildLen: 8 });
      t.seg(20, { grade: -0.14 });
      t.seg(28, { turn: -90, grade: -0.06 });
      t.checkpoint('Split 2');
      t.seg(22, { grade: -0.11 });
      t.table(2.15, { lip: 31, deck: 6.8, grade: -0.08 });
      t.mark('token', { label: 'Last Table', lat: 0, up: 4.1, at: -11 });
      t.seg(30, { grade: -0.05 });
      t.seg(26, { turn: 40, grade: -0.04 });
      t.seg(26, { grade: -0.02, width: 6 });
      t.finish();
      t.seg(40, { grade: 0.0, width: 8 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // RED MESA — desert jump line at sunset: tables, gaps, a step-down and hip berms.
  // -------------------------------------------------------------------------------------------
  red_mesa: {
    theme: 'mesa',
    seed: 17,
    build: () => {
      const t = new TrailBuilder({ y: 96, heading: 0, width: 4.8 });
      t.seg(12, { grade: -0.01 });
      t.seg(28, { grade: -0.24 }); // start ramp
      t.seg(18, { grade: -0.09 });
      t.table(2.05, { lip: 31, deck: 7.2, grade: -0.08 });
      t.seg(20, { grade: -0.1 });
      t.table(2.35, { lip: 32, deck: 7.6, grade: -0.085 });
      t.mark('token', { label: 'Second Table', lat: 0, up: 4.3, at: -12 });
      t.seg(22, { grade: -0.1 });
      t.double(2.15, 7.2, { lip: 32, grade: -0.08 });
      t.mark('token', { label: 'First Gap', lat: 0, up: 4.2, at: -11 });
      t.seg(22, { grade: -0.07 });
      t.seg(30, { turn: 105, grade: -0.06 });
      t.seg(18, { grade: -0.11 });
      t.rollers(3, 0.55, 10, { grade: -0.04 });
      t.seg(10, { grade: -0.1 });
      t.table(2.55, { lip: 33, deck: 7.8, grade: -0.085 });
      t.mark('token', { label: 'Rim Shot', lat: 0, up: 4.8, at: -13 });
      t.seg(22, { grade: -0.09 });
      t.checkpoint('Split 1');
      t.double(2.35, 7.6, { lip: 32, grade: -0.08 });
      t.seg(22, { grade: -0.06 });
      t.seg(34, { turn: -150, grade: -0.06 });
      t.mark('token', { label: 'Hairpin High Line', lat: -2.0, up: 2.0, at: -17 });
      t.seg(18, { grade: -0.11 });
      t.ledge(1.8, { grade: -0.02, buildLen: 10 });
      t.seg(24, { grade: -0.21 });
      t.seg(16, { grade: -0.08 });
      t.double(2.7, 8.2, { lip: 33, grade: -0.085 });
      t.mark('token', { label: 'Canyon Gap', lat: 0, up: 5.2, at: -13 });
      t.seg(26, { grade: -0.07 });
      t.seg(30, { turn: 110, grade: -0.06 });
      t.checkpoint('Split 2');
      t.seg(16, { grade: -0.11 });
      t.table(2.6, { lip: 33, deck: 7.8, grade: -0.085 });
      t.seg(20, { grade: -0.1 });
      t.double(2.3, 7.4, { lip: 32, grade: -0.08 });
      t.seg(22, { grade: -0.06 });
      t.seg(28, { turn: -65, grade: -0.05 });
      t.seg(26, { grade: -0.02, width: 8 });
      t.finish();
      t.seg(42, { grade: 0.0, width: 10 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // MOSSBACK — tight, technical old-growth singletrack: roots, rocks, mud and timber.
  // -------------------------------------------------------------------------------------------
  mossback: {
    theme: 'forest',
    seed: 29,
    build: () => {
      const t = new TrailBuilder({ y: 78, heading: 0, width: 3.2 });
      t.seg(10, { grade: -0.02 });
      t.seg(22, { grade: -0.14, sideSlope: 0.12 });
      t.roots(14, 0.08, { grade: -0.07 });
      t.seg(26, { turn: 80, grade: -0.07, sideSlope: 0.2 });
      t.seg(12, { grade: -0.06 });
      t.bridge(30, 1.4, { grade: -0.05, deck: 2.7 });
      t.mark('token', { label: 'Ladder Bridge', lat: 0, up: 2.9, at: -14 });
      t.seg(10, { grade: -0.07 });
      t.seg(30, { turn: -130, grade: -0.07, sideSlope: -0.18 });
      t.mud(18, { grade: -0.03 });
      t.seg(14, { grade: -0.08 });
      t.rocks(22, 0.15, { grade: -0.1 });
      t.seg(12, { grade: -0.06 });
      t.checkpoint('Split 1');
      t.seg(28, { turn: 120, grade: -0.07, sideSlope: 0.22 });
      t.seg(10, { grade: -0.05 });
      t.bridge(20, 1.8, { grade: -0.02, deck: 2.8, rampIn: 10, rampOut: 0 }); // ride off the end
      t.mark('token', { label: 'Off the End', lat: 0, up: 2.4, at: 4 });
      t.seg(22, { grade: -0.16 });
      t.rollers(3, 0.45, 8, { grade: -0.04 });
      t.seg(26, { turn: -100, grade: -0.07, sideSlope: -0.2 });
      t.roots(16, 0.09, { grade: -0.08 });
      t.log(0.3);
      t.seg(14, { grade: -0.09 });
      t.table(1.85, { lip: 29, deck: 6.0, grade: -0.075 });
      t.mark('token', { label: 'Forest Table', lat: 0, up: 3.4, at: -10 });
      t.seg(16, { grade: -0.07 });
      t.seg(26, { turn: 95, grade: -0.07, sideSlope: 0.16 });
      t.checkpoint('Split 2');
      t.mud(22, { grade: -0.03 });
      t.mark('token', { label: 'Bog Line', lat: -1.2, up: 1.4, at: -11 });
      t.seg(12, { grade: -0.1 });
      t.rocks(18, 0.17, { grade: -0.11 });
      t.seg(12, { grade: -0.08 });
      t.woodKicker(5.4, 28, { grade: -0.04, deck: 3 });
      t.seg(5.6, { grade: -0.08 });
      t.mound(1.65, { grade: -0.07, land: 28 });
      t.seg(14, { grade: -0.07 });
      t.seg(26, { turn: -85, grade: -0.07, sideSlope: -0.14 });
      t.seg(11, { grade: -0.06 });
      t.bridge(32, 1.3, { grade: -0.05, deck: 2.6 });
      t.mark('token', { label: 'Skinny', lat: 0, up: 2.8, at: -15 });
      t.seg(12, { grade: -0.07 });
      t.ledge(1.2, { grade: -0.02, buildLen: 8 });
      t.seg(22, { grade: -0.15 });
      t.seg(24, { turn: 60, grade: -0.05, sideSlope: 0 });
      t.seg(22, { grade: -0.02, width: 6.5 });
      t.finish();
      t.seg(36, { grade: 0.0, width: 8 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // SLATE WORKS — freeride lines through an abandoned quarry. Big drops, hidden cowbells.
  // -------------------------------------------------------------------------------------------
  slate_works: {
    theme: 'quarry',
    seed: 41,
    build: () => {
      const t = new TrailBuilder({ y: 110, heading: 0, width: 4.8 });
      const bell = (label: string, lat: number, up: number, at = 0): void => {
        t.mark('token', { label, lat, up, at });
      };
      t.seg(12, { grade: -0.01 });
      bell('Gatehouse', 0, 1.3, -4);
      t.seg(24, { grade: -0.18 });
      t.seg(16, { grade: -0.05 });
      t.ledge(1.3, { grade: -0.02, buildLen: 9 });
      bell('First Bench', 0, 2.6, 1.5);
      t.seg(22, { grade: -0.17 });
      t.seg(30, { turn: 95, grade: -0.05 });
      bell('High Line', 2.6, 1.8, -12);
      t.rocks(22, 0.16, { grade: -0.09 });
      t.seg(14, { grade: -0.08 });
      t.woodKicker(6.2, 30, { grade: -0.04, deck: 3.6 });
      bell('Scaffold Air', 0, 4.4, 4.5);
      t.seg(6.2, { grade: -0.085 });
      t.mound(2.15, { grade: -0.07, land: 30 });
      t.seg(18, { grade: -0.07 });
      t.checkpoint('Split 1');
      t.seg(34, { turn: -150, grade: -0.05 });
      bell('Crusher Corner', -2.8, 1.5, -16);
      t.seg(14, { grade: -0.08 });
      t.ledge(2.2, { grade: -0.02, buildLen: 11 });
      bell('Second Bench', 0, 3.4, 2);
      t.seg(26, { grade: -0.24 });
      t.seg(14, { grade: -0.08 });
      t.table(2.45, { lip: 32, deck: 7.8, grade: -0.08 });
      bell('Table Top', 0, 4.6, -12);
      t.seg(20, { grade: -0.07 });
      t.seg(30, { turn: 120, grade: -0.05 });
      t.seg(11, { grade: -0.05 });
      t.bridge(30, 2.2, { grade: -0.03, deck: 3.2, rampIn: 12, rampOut: 0 });
      bell('Gantry', 0, 3.6, -14);
      t.seg(26, { grade: -0.2 });
      t.checkpoint('Split 2');
      t.rollers(3, 0.55, 10, { grade: -0.03 });
      bell('Pump House', 2.2, 1.6, -15);
      t.seg(12, { grade: -0.1 });
      t.double(2.55, 8.2, { lip: 33, grade: -0.08 });
      bell('Slate Gap', 0, 4.9, -12);
      t.seg(22, { grade: -0.06 });
      t.seg(32, { turn: -110, grade: -0.05 });
      bell('Inside Line', 2.9, 1.5, -14);
      t.rocks(18, 0.18, { grade: -0.1 });
      t.seg(12, { grade: -0.05 });
      t.ledge(3.0, { grade: -0.02, buildLen: 12 });
      bell('The Big Bench', 0, 4.2, 2.5);
      t.seg(30, { grade: -0.27 });
      t.seg(20, { grade: -0.03 });
      t.seg(26, { turn: 45, grade: -0.04 });
      bell('Weighbridge', -3.2, 1.5, -10);
      t.seg(26, { grade: -0.02, width: 8.5 });
      t.finish();
      t.seg(42, { grade: 0.0, width: 10 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // TINDERBOX — fast autumn flow: rhythm sections, S-berms, a river bridge and two good jumps.
  // -------------------------------------------------------------------------------------------
  tinderbox: {
    theme: 'autumn',
    seed: 67,
    build: () => {
      const t = new TrailBuilder({ y: 118, heading: 0, width: 3.8 });
      t.seg(12, { grade: -0.01 });
      t.seg(24, { grade: -0.19 });
      t.seg(24, { grade: -0.06 });
      t.rollers(5, 0.45, 8.5, { grade: -0.04 });
      t.mark('token', { label: 'Rhythm Section', lat: 0, up: 1.7, at: -21 });
      t.seg(10, { grade: -0.06 });
      t.seg(30, { turn: 95, grade: -0.07 });
      t.seg(12, { grade: -0.07 });
      t.seg(30, { turn: -115, grade: -0.07 });
      t.mark('token', { label: 'Second Berm', lat: -1.7, up: 1.9, at: -15 });
      t.seg(18, { grade: -0.1 });
      t.table(2.05, { lip: 30, deck: 6.8, grade: -0.08 });
      t.seg(22, { grade: -0.07 });
      t.roots(14, 0.08, { grade: -0.07 });
      t.seg(28, { turn: 80, grade: -0.06, sideSlope: 0.15 });
      t.seg(11, { grade: -0.05 });
      t.bridge(36, 1.5, { grade: -0.04, deck: 3.0 });
      t.mark('token', { label: 'River Crossing', lat: 0, up: 3.0, at: -18 });
      t.seg(14, { grade: -0.08 });
      t.checkpoint('Split 1');
      t.ledge(1.4, { grade: -0.02, buildLen: 9 });
      t.seg(22, { grade: -0.17 });
      t.seg(32, { turn: -140, grade: -0.06 });
      t.seg(16, { grade: -0.1 });
      t.double(2.2, 7.2, { lip: 31, grade: -0.08 });
      t.mark('token', { label: 'Leaf Pile Gap', lat: 0, up: 4.2, at: -11 });
      t.seg(22, { grade: -0.06 });
      t.rollers(4, 0.5, 9.5, { grade: -0.04 });
      t.seg(8, { grade: -0.06 });
      t.seg(30, { turn: 120, grade: -0.06 });
      t.seg(10, { grade: -0.06 });
      t.log(0.3, { side: -1 });
      t.seg(20, { grade: -0.07 });
      t.rocks(18, 0.14, { grade: -0.09 });
      t.seg(12, { grade: -0.06 });
      t.checkpoint('Split 2');
      t.seg(28, { turn: -100, grade: -0.06 });
      t.seg(14, { grade: -0.09 });
      t.woodKicker(5.8, 29, { grade: -0.04, deck: 3.2 });
      t.seg(6.0, { grade: -0.08 });
      t.mound(1.85, { grade: -0.07, land: 29 });
      t.seg(18, { grade: -0.07 });
      t.seg(28, { turn: 90, grade: -0.06 });
      t.seg(18, { grade: -0.1 });
      t.table(2.35, { lip: 31, deck: 7.4, grade: -0.08 });
      t.mark('token', { label: 'Bonfire Table', lat: 0, up: 4.4, at: -12 });
      t.seg(26, { grade: -0.05 });
      t.seg(24, { turn: -50, grade: -0.04 });
      t.seg(26, { grade: -0.02, width: 7 });
      t.finish();
      t.seg(40, { grade: 0.0, width: 9 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // NIGHT SHIFT — a lantern-lit jump park under the moon. Big, wide, built for tricks.
  // -------------------------------------------------------------------------------------------
  night_shift: {
    theme: 'night',
    seed: 83,
    build: () => {
      const t = new TrailBuilder({ y: 104, heading: 0, width: 5 });
      t.seg(12, { grade: -0.01 });
      t.seg(28, { grade: -0.24 });
      t.seg(16, { grade: -0.09 });
      t.table(2.2, { lip: 31, deck: 7.4, grade: -0.08 });
      t.seg(20, { grade: -0.1 });
      t.table(2.5, { lip: 32, deck: 7.8, grade: -0.085 });
      t.mark('token', { label: 'Second Set', lat: 0, up: 4.5, at: -12 });
      t.seg(22, { grade: -0.07 });
      t.seg(32, { turn: -120, grade: -0.06 });
      t.seg(18, { grade: -0.1 });
      t.double(2.3, 7.4, { lip: 32, grade: -0.08 });
      t.seg(22, { grade: -0.08 });
      t.woodKicker(6.2, 30, { grade: -0.04, deck: 3.6 });
      t.mark('token', { label: 'Moonshot', lat: 0, up: 4.5, at: 4.5 });
      t.seg(6.2, { grade: -0.085 });
      t.mound(2.1, { grade: -0.07, land: 30 });
      t.seg(18, { grade: -0.07 });
      t.checkpoint('Split 1');
      t.seg(34, { turn: 150, grade: -0.06 });
      t.mark('token', { label: 'Lantern Corner', lat: 2.2, up: 2.0, at: -17 });
      t.seg(14, { grade: -0.09 });
      t.rollers(4, 0.55, 10, { grade: -0.04 });
      t.seg(10, { grade: -0.1 });
      t.table(2.7, { lip: 33, deck: 8.0, grade: -0.085 });
      t.seg(22, { grade: -0.08 });
      t.ledge(1.9, { grade: -0.02, buildLen: 10 });
      t.seg(24, { grade: -0.21 });
      t.seg(14, { grade: -0.06 });
      t.seg(30, { turn: -110, grade: -0.06 });
      t.checkpoint('Split 2');
      t.seg(16, { grade: -0.1 });
      t.double(2.5, 6.8, { lip: 33, grade: -0.085 });
      t.mark('token', { label: 'Dark Side', lat: 0, up: 5.1, at: -13 });
      t.seg(22, { grade: -0.06 });
      t.bridge(28, 2.0, { grade: -0.03, deck: 3.4, rampIn: 12, rampOut: 0 });
      t.seg(26, { grade: -0.21 });
      t.seg(14, { grade: -0.08 });
      t.table(2.8, { lip: 33, deck: 8.2, grade: -0.085 });
      t.mark('token', { label: 'Last Light', lat: 0, up: 5.2, at: -13 });
      t.seg(24, { grade: -0.06 });
      t.seg(28, { turn: 70, grade: -0.05 });
      t.seg(26, { grade: -0.02, width: 8 });
      t.finish();
      t.seg(42, { grade: 0.0, width: 10 });
      return t.build();
    },
  },

  // -------------------------------------------------------------------------------------------
  // FIRST LIGHT — a long ridge-line descent at dawn. Fast, exposed, everything at once.
  // -------------------------------------------------------------------------------------------
  first_light: {
    theme: 'alpine',
    seed: 53,
    build: () => {
      const t = new TrailBuilder({ y: 150, heading: 0, width: 3.8 });
      t.seg(12, { grade: -0.01 });
      t.seg(30, { grade: -0.2 });
      t.seg(40, { grade: -0.08, sideSlope: 0.25 });
      t.rocks(26, 0.15, { grade: -0.1 });
      t.seg(34, { turn: 60, grade: -0.08, sideSlope: 0.3 });
      t.seg(24, { grade: -0.1 });
      t.table(2.25, { lip: 31, deck: 7.4, grade: -0.08 });
      t.mark('token', { label: 'Ridge Table', lat: 0, up: 4.1, at: -12 });
      t.seg(26, { grade: -0.09 });
      t.seg(34, { turn: -125, grade: -0.07, sideSlope: -0.3 });
      t.seg(20, { grade: -0.1 });
      t.ledge(1.8, { grade: -0.03, buildLen: 10 });
      t.seg(26, { grade: -0.22 });
      t.rollers(4, 0.5, 9.5, { grade: -0.04 });
      t.checkpoint('Split 1');
      t.seg(30, { turn: 110, grade: -0.07, sideSlope: 0.28 });
      t.seg(30, { grade: -0.11 });
      t.double(2.45, 6.8, { lip: 32, grade: -0.08 });
      t.mark('token', { label: 'Scree Gap', lat: 0, up: 5.0, at: -12 });
      t.seg(26, { grade: -0.08 });
      t.rocks(24, 0.18, { grade: -0.12 });
      t.seg(30, { turn: -95, grade: -0.07, sideSlope: -0.26 });
      t.seg(11, { grade: -0.07 });
      t.bridge(34, 1.6, { grade: -0.05, deck: 3.0 });
      t.mark('token', { label: 'Catwalk', lat: 0, up: 3.1, at: -16 });
      t.seg(18, { grade: -0.1 });
      t.checkpoint('Split 2');
      t.table(2.6, { lip: 32, deck: 7.8, grade: -0.08 });
      t.seg(24, { grade: -0.09 });
      t.seg(32, { turn: 105, grade: -0.07, sideSlope: 0.24 });
      t.mud(20, { grade: -0.03 });
      t.seg(16, { grade: -0.12 });
      t.ledge(2.6, { grade: -0.03, buildLen: 12 });
      t.seg(30, { grade: -0.26 });
      t.seg(18, { grade: -0.05 });
      t.checkpoint('Split 3');
      t.seg(30, { turn: -120, grade: -0.06, sideSlope: -0.22 });
      t.seg(26, { grade: -0.15 });
      t.double(2.65, 6.9, { lip: 33, grade: -0.085 }); // The Notch
      t.mark('token', { label: 'The Notch', lat: 0, up: 5.6, at: -13 });
      t.seg(30, { grade: -0.08 });
      t.rollers(3, 0.55, 10.5, { grade: -0.04 });
      t.seg(30, { turn: 95, grade: -0.06, sideSlope: 0.2 });
      t.roots(14, 0.08, { grade: -0.08 });
      t.woodKicker(6.2, 30, { grade: -0.04, deck: 3.4 });
      t.seg(6.4, { grade: -0.085 });
      t.mound(2.15, { grade: -0.07, land: 30 });
      t.seg(20, { grade: -0.09 });
      t.seg(28, { turn: -70, grade: -0.06, sideSlope: 0 });
      t.table(2.35, { lip: 31, deck: 7.4, grade: -0.08 });
      t.mark('token', { label: 'Home Table', lat: 0, up: 4.3, at: -12 });
      t.seg(26, { grade: -0.05 });
      t.seg(26, { grade: -0.02, width: 8 });
      t.finish();
      t.seg(44, { grade: 0.0, width: 10 });
      return t.build();
    },
  },
};

export const ZONE_DESIGNS = { ...BASE_ZONE_DESIGNS, ...EXTRA_ZONE_DESIGNS } as Record<ZoneId, ZoneDesign>;

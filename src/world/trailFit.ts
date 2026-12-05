/**
 * Rolling speeds measured on the built trails, in m/s, by `node tools/trailcheck/run.mjs --fit <trail>`.
 *
 * A piece laid with `fit: 'name'` (a jump, a berm, a set of pump rollers) is sized for the speed
 * listed here under that name instead of the `v` written in the trail script, so nothing in a trail
 * script has to guess a speed. The tool rides the trail with the rolling reference rider (off the
 * brakes except where a corner or a technical piece needs them, no pedalling after the gate),
 * reads the speed at each named piece, rebuilds, and repeats until the numbers stop moving.
 *
 * GENERATED: do not edit by hand. Re-run the fit whenever the physics or a trail script changes.
 * Last fit: Sprout, expert, gravity 9.81.
 */
export const TRAIL_FIT: Record<string, Record<string, number>> = {
  honey_run: { rollers: 8.7, first: 8.2, meadow: 7.9, step: 8.9, kicker: 8.1, rhythm: 8.1, hip: 7.5, last: 7.7 },
  slate_works: { bench1: 6.8, bench2: 6.8, bay: 7.5, bigBench: 6.4 },
  red_mesa: { mesaTop: 10.6, bench: 6.2, hip: 9.3, step: 10.6, canyon: 10.4, rollers: 11.8, last: 9.9, sandstone: 10.6, rimrock: 9.8 },
  first_light: { crest: 12.1, skyline: 11.4, cornice: 6.7, treeline: 8.6, hip: 9.4, bypass: 12.2, daybreak: 12.6, pines: 10.9, lowBerm: 9.9, lastBerm: 11.2, notch: 10.7, ledge: 7.3, notchBerm: 11.3 },
  tinderbox: { rollers: 11.2, first: 11.1, table: 10.7, burn: 12.4, bigStep: 13.2, b1: 11.1, b2: 12.9, esses: 10.4, b3: 12.6, b4: 14.7, gap: 10.7, hip: 9.8 },
  night_shift: { opener: 12.1, bus: 9.2, stepUp: 10.1, moonshot: 12.2, dark: 12.3, darkStep: 12.8, last: 12.9, b1: 13.6, b2: 11.2, b3: 14.8, b4: 14.8 },
  mossback: { stump: 7.8, rootDrop: 7.1 },
  headland: { rollers: 9.8, gull: 9.5, rollLane: 11, step: 10.6, ledge1: 6.9, ledge2: 8.8, blowhole: 10.3, b1: 11.5, b2: 11.7, ledgeBerm: 9.7, b3: 11.8, b4: 12.2, b5: 10.2, hip: 8.8 },
  whiteout: { ledge: 7.1, deck: 8.5, cornice: 8.1, drift: 9.3 },
};

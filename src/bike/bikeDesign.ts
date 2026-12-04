import { BikeSpec } from '../types';

/**
 * What makes each of the five bikes look like its type. The physics spec only knows wheel size,
 * wheelbase and travel; everything a rider reads from the silhouette (angles, tube shapes, the
 * suspension layout, bar and tyre sizes, the drivetrain) is decided here.
 *
 * Lengths are metres, angles degrees. The numbers are those of real bikes of each type, so the
 * reach and stack that fall out of the spec's wheelbase are believable.
 */
export type BikeKind = 'trail_ht' | 'trail_fs' | 'dj' | 'enduro' | 'dh';

/** Rear suspension layout. */
export type SuspLayout =
  | 'none' // hardtail
  | 'toptube' // rocker on the seat tube, shock lying under the top tube
  | 'downtube' // rocker on the seat tube, shock standing in front of the seat tube
  | 'highpivot'; // as 'downtube' with a high main pivot and an idler pulley

export interface BikeDesign {
  kind: BikeKind;
  headAngle: number;
  /** Angle of the seat tube itself. */
  seatAngle: number;
  /** Seat tube length, bottom bracket junction to the collar. */
  seatLen: number;
  /** How far ahead of the bottom bracket the seat tube lands (long-travel frames move it forward). */
  seatOffset: number;
  csLen: number;
  bbDrop: number;
  headLen: number;
  forkOffset: number;
  /** Tube language: hydroformed chamfered boxes, or plain round steel. */
  tubes: 'hydro' | 'round';
  /** Down tube / top tube half sizes: [half-width, half-height at the head tube, half-height at the far end]. */
  downTube: [number, number, number];
  topTube: [number, number, number];
  /** Where the top tube meets the seat tube, as a fraction of the seat tube from the bottom bracket. */
  ttJoin: number;
  /** Drop of the top tube's middle below a straight line (a low-standover bend). */
  ttBend: number;
  /** How much the down tube swells toward the bottom bracket, and how far it lifts clear of the fork crown. */
  dtBelly: number;
  dtBend: number;
  /** Forward step of the seat tube's kink on long-travel frames. */
  stKink: number;
  layout: SuspLayout;
  /** Share of the spec's rear travel shown at the axle (the rest would put the tyre through the saddle). */
  travelShown: number;

  stanchionR: number;
  /** Half the spacing of the fork legs. */
  forkHalf: number;
  barWidth: number;
  barRise: number;
  stemLen: number;
  /** Height of headset spacers under the stem. */
  spacers: number;

  tyreWidth: number;
  /** Tread character: knob rows around the wheel and how blocky they are. */
  knobs: number;
  knobScale: number;
  spokes: number;
  /** Rotor radius at brake level 1, front and rear. */
  rotorFront: number;
  rotorRear: number;

  gears: 'wide' | 'dh' | 'single';
  chainringR: number;
  chainGuide: boolean;
  dropper: boolean;
  /** Saddle nose-up tilt (rad) and extra post showing above the collar. */
  saddleTilt: number;
  postShow: number;
}

const TRAIL_HT: BikeDesign = {
  kind: 'trail_ht',
  headAngle: 66,
  seatAngle: 74.5,
  seatLen: 0.42,
  seatOffset: 0,
  csLen: 0.432,
  bbDrop: 0.058,
  headLen: 0.112,
  forkOffset: 0.044,
  tubes: 'hydro',
  downTube: [0.024, 0.031, 0.027],
  topTube: [0.022, 0.021, 0.016],
  ttJoin: 0.84,
  ttBend: 0.014,
  dtBelly: 0.005,
  dtBend: 0.008,
  stKink: 0,
  layout: 'none',
  travelShown: 0,
  stanchionR: 0.017,
  forkHalf: 0.073,
  barWidth: 0.76,
  barRise: 0.022,
  stemLen: 0.05,
  spacers: 0.01,
  tyreWidth: 0.058,
  knobs: 30,
  knobScale: 0.9,
  spokes: 28,
  rotorFront: 0.09,
  rotorRear: 0.08,
  gears: 'wide',
  chainringR: 0.0647,
  chainGuide: false,
  dropper: true,
  saddleTilt: 0.03,
  postShow: 0.05,
};

const TRAIL_FS: BikeDesign = {
  ...TRAIL_HT,
  kind: 'trail_fs',
  headAngle: 65,
  seatAngle: 73.5,
  seatLen: 0.387,
  seatOffset: 0.028,
  csLen: 0.438,
  bbDrop: 0.034,
  headLen: 0.108,
  downTube: [0.026, 0.033, 0.03],
  topTube: [0.024, 0.021, 0.016],
  ttJoin: 0.8,
  ttBend: 0.022,
  dtBelly: 0.008,
  dtBend: 0.01,
  stKink: 0.012,
  layout: 'toptube',
  travelShown: 0.74,
  stanchionR: 0.0178,
  forkHalf: 0.076,
  barWidth: 0.78,
  barRise: 0.028,
  stemLen: 0.045,
  spacers: 0.012,
  tyreWidth: 0.061,
  knobs: 30,
  knobScale: 1,
  rotorFront: 0.09,
  rotorRear: 0.09,
  postShow: 0.045,
};

const DJ: BikeDesign = {
  ...TRAIL_HT,
  kind: 'dj',
  headAngle: 68.5,
  seatAngle: 71.5,
  seatLen: 0.3,
  seatOffset: 0,
  csLen: 0.388,
  bbDrop: 0.012,
  headLen: 0.105,
  forkOffset: 0.04,
  tubes: 'round',
  downTube: [0.021, 0.021, 0.021],
  topTube: [0.0165, 0.0165, 0.0165],
  ttJoin: 0.88,
  ttBend: 0,
  dtBelly: 0,
  dtBend: 0,
  stKink: 0,
  stanchionR: 0.017,
  forkHalf: 0.07,
  barWidth: 0.74,
  barRise: 0.03,
  stemLen: 0.035,
  spacers: 0.002,
  tyreWidth: 0.055,
  knobs: 36,
  knobScale: 0.62,
  spokes: 32,
  rotorFront: 0.08,
  rotorRear: 0.08,
  gears: 'single',
  chainringR: 0.0566,
  dropper: false,
  saddleTilt: 0.2,
  postShow: 0.03,
};

const ENDURO: BikeDesign = {
  ...TRAIL_FS,
  kind: 'enduro',
  headAngle: 64,
  seatAngle: 74,
  seatLen: 0.383,
  seatOffset: 0.04,
  csLen: 0.442,
  bbDrop: 0.028,
  headLen: 0.11,
  downTube: [0.029, 0.036, 0.033],
  topTube: [0.027, 0.023, 0.018],
  ttJoin: 0.8,
  ttBend: 0.036,
  dtBelly: 0.011,
  dtBend: 0.014,
  stKink: 0.02,
  layout: 'downtube',
  travelShown: 0.7,
  stanchionR: 0.0192,
  forkHalf: 0.079,
  barWidth: 0.8,
  barRise: 0.035,
  stemLen: 0.04,
  spacers: 0.01,
  tyreWidth: 0.064,
  knobs: 28,
  knobScale: 1.12,
  rotorFront: 0.1,
  rotorRear: 0.1,
  chainGuide: true,
};

const DH: BikeDesign = {
  ...ENDURO,
  kind: 'dh',
  headAngle: 63,
  seatAngle: 72,
  seatLen: 0.375,
  seatOffset: 0.03,
  csLen: 0.448,
  bbDrop: 0.012,
  headLen: 0.105,
  forkOffset: 0.052,
  downTube: [0.031, 0.039, 0.035],
  topTube: [0.028, 0.025, 0.02],
  ttJoin: 0.8,
  ttBend: 0.012,
  dtBelly: 0.014,
  dtBend: 0.006,
  stKink: 0.026,
  layout: 'highpivot',
  travelShown: 0.55,
  stanchionR: 0.0205,
  forkHalf: 0.088,
  barWidth: 0.8,
  barRise: 0.02,
  stemLen: 0.045,
  spacers: 0,
  tyreWidth: 0.065,
  knobs: 26,
  knobScale: 1.25,
  spokes: 32,
  rotorFront: 0.105,
  rotorRear: 0.105,
  gears: 'dh',
  chainringR: 0.0687,
  chainGuide: true,
  dropper: false,
  saddleTilt: 0.12,
  postShow: 0.04,
};

const BY_ID: Record<string, BikeDesign> = {
  camber_ht: TRAIL_HT,
  timber_150: TRAIL_FS,
  kicker_dj: DJ,
  enduro_170: ENDURO,
  ridge_dh200: DH,
};

/** Design for a spec. Unknown ids (old saves, tests) fall back on what the spec's flags say. */
export function designFor(spec: BikeSpec): BikeDesign {
  const known = BY_ID[spec.id];
  if (known) return known;
  if (spec.dualCrown) return DH;
  if (spec.fullSuspension) return (spec.shockTravel || 0) > 0.155 ? ENDURO : TRAIL_FS;
  return (spec.wheelRadius || 0.36) < 0.35 ? DJ : TRAIL_HT;
}

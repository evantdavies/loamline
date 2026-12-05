/**
 * Rider levels: how much help the rider gets.
 *
 * The bike, the hill and the trail are the same at every level: speed comes from the slope, corners
 * have a grip limit, jumps are built for rolling speed. What changes is the margin for error.
 *
 *   Expert  the real thing. No help. Case a jump or land it flat and it hurts; over-cook a corner
 *           and the front washes out; grab the brakes on a steep face and you go over the bars.
 *   Normal  the same speeds and the same jumps, with wider margins: landings forgive more, the tyres
 *           hold on a little longer, straying off the trail costs time before it costs the run.
 *   Easy    assists, so a child can finish every trail: wide landing margins, extra grip, speed
 *           trimmed gently toward what a jump was built for on the way in (when the trail says),
 *           braking into a corner down to what the tyres can hold round it, brakes that cannot
 *           throw the rider and that help on steep chutes, forgiving run-off beside the trail.
 *           Still the same sport: the hill makes the speed, and the jumps and corners are real.
 *
 * The level never changes the trail, the gates or the clock. A harder level is strictly harder than
 * an easier one: anything ridden on Expert could have been ridden on Easy, so a harder run also
 * counts for every easier level (records, medals, tasks).
 *
 * Pure data: no DOM, no three.js.
 */

export type Difficulty = 'easy' | 'normal' | 'expert';

/** Easiest first. */
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'expert'];
export const DEFAULT_DIFFICULTY: Difficulty = 'easy';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  expert: 'Expert',
};

/** One line for the picker. */
export const DIFFICULTY_BLURB: Record<Difficulty, string> = {
  easy: 'Rider aids on: forgiving landings, extra grip, help with speed into jumps, corners and steep chutes.',
  normal: 'No aids. Real speeds and real jumps, with some margin: a bad landing costs speed before it costs the run.',
  expert: 'The real thing. Judge your speed, land on the downslope, brake before the corner.',
};

export function isDifficulty(v: unknown): v is Difficulty {
  return v === 'easy' || v === 'normal' || v === 'expert';
}

/** Anything unreadable is Easy (what every saved profile, link and room meant before levels existed). */
export function cleanDifficulty(v: unknown): Difficulty {
  return isDifficulty(v) ? v : DEFAULT_DIFFICULTY;
}

/** 0 easy, 1 normal, 2 expert. */
export function difficultyRank(d: Difficulty): number {
  return DIFFICULTIES.indexOf(d);
}

/** The levels a run at `d` counts for: itself and every easier one. */
export function levelsCoveredBy(d: Difficulty): Difficulty[] {
  return DIFFICULTIES.slice(0, difficultyRank(d) + 1);
}

/** Physics numbers that differ by level. Expert is the reference; the others widen its margins. */
export interface RideTuning {
  // ---- landings ---------------------------------------------------------------------------
  /**
   * Speed into the ground (m/s) that ends the run: `base + perStab * spec.stability`. Speed into
   * the ground is what is left of the bike's velocity after the slope has taken its share: nothing
   * on a matching downslope, all of the fall on a flat deck or run-out. For scale, dropping to
   * flat from 1 m is 4.4 m/s, from 2 m 6.3 m/s, from 3 m 7.7 m/s.
   */
  landHardBase: number;
  landHardStab: number;
  /** Below this share of the crash speed a landing costs nothing. */
  landSoft: number;
  /** Speed lost (m/s) per m/s of speed into the ground above the soft share: the hit a cased or flat landing takes out of the bike. */
  landScrub: number;
  /** A landing this hard (share of the crash speed) or harder is heavy: it costs a share of speed and unsettles the bike. 1 = never. */
  landHeavyFrom: number;
  /** Share of speed lost at the very edge of a crash (scales up from 0 at `landHeavyFrom`). */
  landHeavyLoss: number;
  /**
   * A drop is taken on purpose and lands the same however fast it is ridden, so the rider is braced for it:
   * the limits above stretch by up to this share when the bike never rose above its take-off (0 = no allowance).
   */
  landDropEase: number;
  /** Nose-down and nose-up pitch error (radians) tolerated on touchdown: `base + 0.16 * stability`. */
  landNoseDown: number;
  landNoseUp: number;
  /** How sideways a landing can be before it is a crash. */
  landSideways: number;
  // ---- beside the trail ---------------------------------------------------------------------
  /** Extra rolling resistance (as a coefficient, like a grade) per metre beyond the trail edge, up to `roughReach` metres. */
  roughDrag: number;
  roughReach: number;
  /** Grip multiplier fully into the rough (blends in over the first two metres). 1 = no change. */
  roughGrip: number;
  /** Metres beyond the trail edge that count as having left the trail, and how long that is allowed (s). */
  lostBeyond: number;
  lostAfter: number;
  /** Seconds allowed with no trail within reach at all. */
  lostNoTrail: number;
  // ---- grip and brakes -----------------------------------------------------------------------
  /** Tyre grip multiplier (1 = the real thing). */
  gripScale: number;
  /** How firmly the tyres pull a sliding bike back into line (1 = the real thing). */
  slipHold: number;
  /** How far past the tyres' limit the bike is pushed with bars and body both hard over (0 = it never asks for more than there is). */
  overAsk: number;
  /** Drift angle (sideways speed over forward speed) past which the front tucks and the bike washes out. */
  washAngle: number;
  /** Brake lever travel beyond which the rear wheel locks and the rider stops feathering the front. Above 1 = never. */
  brakeLock: number;
  /** The rider is kept from braking themselves over the bars (unless they lean into a stoppie on purpose). */
  brakeHelp: boolean;
  /** How much further the rider's hips go back by themselves when braking on a steep face (per unit of grade). */
  steepBack: number;
  // ---- assists (Easy) -------------------------------------------------------------------------
  /**
   * Most the bike is slowed or pushed (m/s^2) on the run-in to a jump to bring it toward the speed
   * the jump was built for (`designSpeed` / `speedWindow` on the trail feature). 0 = off. Only
   * features that carry those fields are touched.
   */
  jumpTrim: number;
  /** Metres before the lip over which the trim works. */
  jumpTrimReach: number;
  /**
   * Steep-chute help: on ground steeper than `chuteGrade` the bike is held to about `chuteSpeed`
   * m/s by up to `chuteBrake` m/s^2 of automatic braking, so letting go does not run away. 0 = off.
   */
  chuteBrake: number;
  chuteGrade: number;
  chuteSpeed: number;
  /**
   * Corner help: most automatic braking (m/s^2) on the way into a corner, to bring the bike down to a
   * speed its tyres hold round that radius and banking (with a margin for a beginner's line), over
   * the last `cornerTrimReach` metres before it. 0 = off. Works on every corner of every trail.
   */
  cornerTrim: number;
  cornerTrimReach: number;
  // ---- hitting things -----------------------------------------------------------------------
  /** Speed into a tree or rock (m/s) that ends the run. */
  obstacleCrash: number;
  // ---- rocks and roots on the tread (technical singletrack) -----------------------------------
  /** Share of the speed a wheel loses into a rock or root edge that the bike really loses (1 = the real thing). */
  rockBite: number;
  /**
   * How hard a front-wheel hit may be before the wheel stops dead and the rider goes over the bars:
   * the speed the front wheel loses into the edge times the share of the rider's weight on it (m/s).
   * A 25 cm block hit square at 6-7 m/s on a hardtail with the weight centred is about 2.6. 99 = never.
   */
  rockStop: number;
  /** How hard an off-centre hit, a rock's flank or a root crossed at a shallow angle knocks the bike off its line (1 = the real thing). */
  rockKnock: number;
}

export const RIDE_TUNING: Record<Difficulty, RideTuning> = {
  easy: {
    landHardBase: 8.2,
    landHardStab: 2.6,
    landSoft: 0.5,
    landScrub: 0.1,
    landHeavyFrom: 0.85,
    landHeavyLoss: 0.25,
    landDropEase: 0.5,
    landNoseDown: 0.62,
    landNoseUp: 0.86,
    landSideways: 0.85,
    roughDrag: 0.012,
    roughReach: 4,
    roughGrip: 0.9,
    lostBeyond: 12,
    lostAfter: 4,
    lostNoTrail: 2.5,
    gripScale: 1.15,
    slipHold: 1.4,
    overAsk: 0,
    washAngle: 0.7,
    brakeLock: 2,
    brakeHelp: true,
    steepBack: 1.6,
    jumpTrim: 2.2,
    jumpTrimReach: 32,
    chuteBrake: 3.2,
    chuteGrade: 0.3,
    chuteSpeed: 8.5,
    cornerTrim: 3,
    cornerTrimReach: 22,
    obstacleCrash: 5.5,
    rockBite: 0.45,
    rockStop: 99,
    rockKnock: 0.35,
  },
  normal: {
    landHardBase: 5.4,
    landHardStab: 2.2,
    landSoft: 0.36,
    landScrub: 0.22,
    landHeavyFrom: 0.66,
    landHeavyLoss: 0.45,
    landDropEase: 0.45,
    landNoseDown: 0.54,
    landNoseUp: 0.76,
    landSideways: 0.75,
    roughDrag: 0.03,
    roughReach: 5,
    roughGrip: 0.78,
    lostBeyond: 6.5,
    lostAfter: 1.4,
    lostNoTrail: 1.2,
    gripScale: 1.06,
    slipHold: 1.15,
    overAsk: 1.5,
    washAngle: 0.42,
    brakeLock: 0.8,
    brakeHelp: false,
    steepBack: 0.6,
    jumpTrim: 0,
    jumpTrimReach: 0,
    chuteBrake: 0,
    chuteGrade: 0,
    chuteSpeed: 0,
    cornerTrim: 0,
    cornerTrimReach: 0,
    obstacleCrash: 4.4,
    rockBite: 0.8,
    rockStop: 2.7,
    rockKnock: 0.75,
  },
  expert: {
    landHardBase: 4.2,
    landHardStab: 2.0,
    landSoft: 0.3,
    landScrub: 0.3,
    landHeavyFrom: 0.62,
    landHeavyLoss: 0.55,
    landDropEase: 0.45,
    landNoseDown: 0.46,
    landNoseUp: 0.66,
    landSideways: 0.65,
    roughDrag: 0.05,
    roughReach: 4,
    roughGrip: 0.62,
    lostBeyond: 3.5,
    lostAfter: 0.9,
    lostNoTrail: 0.6,
    gripScale: 1,
    slipHold: 1,
    overAsk: 2.5,
    washAngle: 0.32,
    brakeLock: 0.8,
    brakeHelp: false,
    steepBack: 0,
    jumpTrim: 0,
    jumpTrimReach: 0,
    chuteBrake: 0,
    chuteGrade: 0,
    chuteSpeed: 0,
    cornerTrim: 0,
    cornerTrimReach: 0,
    obstacleCrash: 3.4,
    rockBite: 1,
    rockStop: 2.0,
    rockKnock: 1,
  },
};

/**
 * Medal times by level. The same at every level for now: the trails and their medal times are being
 * rebuilt for the hill-driven physics, and the table stays so a level can be given more time once
 * the new times are measured (Easy's speed trimming into jumps and its chute help both cost a little).
 */
export const MEDAL_SCALE: Record<Difficulty, number> = { easy: 1, normal: 1, expert: 1 };

export function medalTimesFor(
  medals: { gold: number; silver: number; bronze: number },
  d: Difficulty
): { gold: number; silver: number; bronze: number } {
  const k = MEDAL_SCALE[d];
  if (k === 1) return medals;
  const r = (t: number): number => Math.round(t * k * 10) / 10;
  return { gold: r(medals.gold), silver: r(medals.silver), bronze: r(medals.bronze) };
}

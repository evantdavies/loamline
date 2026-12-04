/**
 * Rider levels: how forgiving the bike is.
 *
 * Easy is the handling the game shipped with and changes nothing at all. Normal and Expert make two
 * things matter that Easy forgives: where a jump comes down (flying past the landing onto flat
 * ground is a heavy landing or a crash, so speed has to be judged) and staying on the trail (the
 * ground beside it is rough and slow, trees stop the bike sooner, and straying far ends the run).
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
  easy: 'Forgiving landings and plenty of room beside the trail.',
  normal: 'Overshoot a jump and it hurts. The rough beside the trail slows you down.',
  expert: 'Land on the downslope or crash. Leave the trail and the run is over.',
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

/** Physics numbers that differ by level. Easy must reproduce the original handling exactly. */
export interface RideTuning {
  // ---- landings ---------------------------------------------------------------------------
  /** Speed into the ground (m/s) that ends the run: `base + perStab * spec.stability`. */
  landHardBase: number;
  landHardStab: number;
  /** A landing this hard (fraction of the crash speed) or harder is heavy: it costs speed. 1 = never. */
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
  /** Extra rolling drag per metre beyond the trail edge (1/s per metre), up to `roughReach` metres. */
  roughDrag: number;
  roughReach: number;
  /** Grip multiplier fully into the rough (blends in over the first two metres). 1 = no change. */
  roughGrip: number;
  /** Metres beyond the trail edge that count as having left the trail, and how long that is allowed (s). */
  lostBeyond: number;
  lostAfter: number;
  /** Seconds allowed with no trail within reach at all. */
  lostNoTrail: number;
  // ---- hitting things -----------------------------------------------------------------------
  /** Speed into a tree or rock (m/s) that ends the run. */
  obstacleCrash: number;
}

export const RIDE_TUNING: Record<Difficulty, RideTuning> = {
  // The shipped handling. Do not change these numbers: saved times, ghosts and medal times depend on them.
  easy: {
    landHardBase: 12.5,
    landHardStab: 2.2,
    landHeavyFrom: 1,
    landHeavyLoss: 0,
    landDropEase: 0,
    landNoseDown: 0.62,
    landNoseUp: 0.86,
    landSideways: 0.85,
    roughDrag: 0,
    roughReach: 0,
    roughGrip: 1,
    lostBeyond: 99,
    lostAfter: 99,
    lostNoTrail: 2.5,
    obstacleCrash: 5.5,
  },
  normal: {
    landHardBase: 7.8,
    landHardStab: 1.4,
    landHeavyFrom: 0.64,
    landHeavyLoss: 0.5,
    landDropEase: 0.4,
    landNoseDown: 0.54,
    landNoseUp: 0.76,
    landSideways: 0.75,
    roughDrag: 0.16,
    roughReach: 5,
    roughGrip: 0.78,
    lostBeyond: 6.5,
    lostAfter: 1.4,
    lostNoTrail: 1.2,
    obstacleCrash: 4.4,
  },
  expert: {
    landHardBase: 7.0,
    landHardStab: 1.1,
    landHeavyFrom: 0.69,
    landHeavyLoss: 0.6,
    landDropEase: 0.5,
    landNoseDown: 0.46,
    landNoseUp: 0.66,
    landSideways: 0.65,
    roughDrag: 0.3,
    roughReach: 4,
    roughGrip: 0.62,
    lostBeyond: 3.5,
    lostAfter: 0.9,
    lostNoTrail: 0.6,
    obstacleCrash: 3.4,
  },
};

/**
 * Medal times by level. They are the same at every level: a rider who judges speed into the jumps
 * loses almost nothing to one riding flat out on Easy (measured: under one percent), so the medal is
 * the same time, earned the hard way. The table stays so a level can be given more time if needed.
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

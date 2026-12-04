/**
 * The stuck rule: a rider who drops into a gap jump's floor, stalls in a hole or stops against a
 * face would otherwise sit there until they find the rewind key.
 *
 * While a run is live (started, not finished, not crashed, not paused), the watch measures forward
 * progress along the trail. With less than `PROGRESS_M` of progress for `hint` seconds it raises
 * the rewind hint (the HUD banner); after `rewind` seconds it asks the engine to rewind, in solo
 * runs only (in multiplayer the hint stays up and the rider decides). Easy is the gentle level: the
 * hint comes sooner and the automatic rewind does not leave a young rider stranded for long.
 *
 * A second automatic rewind at the same spot (stuck again within `REPEAT_M` of the last one, within
 * `REPEAT_S` seconds) asks the engine to put the rider just past the obstacle instead: some holes
 * cannot be cleared at the speed a rewind gives (a gap on an old `gen:1` trail, sized for the old
 * pedalling speed), and rewinding into the same hole for ever helps nobody. The clock keeps running,
 * so it never saves time. The same goes for crashing at the same spot again and again (a gap too big
 * for the speed the trail gives): the `CRASH_REPEATS`th crash there carries the rider past it. Solo
 * runs only.
 *
 * Pure: no DOM, no three.js. The engine feeds it one frame at a time.
 */
import type { Difficulty } from '../physics/Difficulty';

/** Forward progress along the trail (m) that counts as moving on. */
export const PROGRESS_M = 2.5;
/** Stuck again this close to the last automatic rewind (m), within this long (s): carry past instead. */
export const REPEAT_M = 25;
export const REPEAT_S = 90;
/** Crashes at the same spot (within `REPEAT_M`, inside `CRASH_WINDOW_S`) before the rider is carried past. */
export const CRASH_REPEATS = 3;
export const CRASH_WINDOW_S = 120;

/** What the engine should do this frame. */
export type StuckAction = 'rewind' | 'past' | null;

/** Seconds without progress before the hint, and before the automatic rewind (solo only). */
export const STUCK_TIMES: Record<Difficulty, { hint: number; rewind: number }> = {
  easy: { hint: 3, rewind: 7 },
  normal: { hint: 4, rewind: 11 },
  expert: { hint: 4, rewind: 12 },
};

export interface StuckFrame {
  dt: number;
  /** Distance along the trail (negative before the start). */
  trailS: number;
  crashed: boolean;
  /** The run is live: started, not finished, not paused, not a replay or the skills park. */
  live: boolean;
  level: Difficulty;
  /** In a multiplayer race: hint only, never an automatic rewind. */
  multiplayer: boolean;
}

export class StuckWatch {
  /** Show the rewind hint now. */
  public hint = false;
  /** Seconds until the automatic rewind (null when none is coming). */
  public rewindIn: number | null = null;
  private anchorS = -Infinity;
  private timer = 0;
  /** Seconds of live run so far, and where / when the last automatic rewind happened. */
  private clock = 0;
  private lastS = -Infinity;
  private lastAt = -Infinity;
  private crashes: { s: number; at: number }[] = [];

  /** Forget everything (run start, rewind, restart). */
  public reset(trailS = -Infinity): void {
    this.anchorS = trailS;
    this.timer = 0;
    this.hint = false;
    this.rewindIn = null;
  }

  /** A new run: forget the last automatic rewind too. */
  public newRun(): void {
    this.reset();
    this.clock = 0;
    this.lastS = -Infinity;
    this.lastAt = -Infinity;
    this.crashes = [];
  }

  /**
   * The rider crashed at `trailS` and is about to be rewound. Returns 'past' when this is the
   * `CRASH_REPEATS`th crash at the same spot lately (solo only), else 'rewind'.
   */
  public crashAt(trailS: number, multiplayer: boolean): 'rewind' | 'past' {
    if (multiplayer || !Number.isFinite(trailS) || trailS < 0) return 'rewind';
    this.crashes = this.crashes.filter((c) => this.clock - c.at < CRASH_WINDOW_S);
    this.crashes.push({ s: trailS, at: this.clock });
    const here = this.crashes.filter((c) => Math.abs(c.s - trailS) < REPEAT_M);
    if (here.length < CRASH_REPEATS) return 'rewind';
    this.crashes = this.crashes.filter((c) => Math.abs(c.s - trailS) >= REPEAT_M);
    return 'past';
  }

  /**
   * One frame. Returns 'rewind' when the engine should rewind the rider now, 'past' when it should
   * put the rider just past the obstacle (stuck again in the same place), null otherwise.
   */
  public update(f: StuckFrame): StuckAction {
    if (f.live && f.crashed && f.dt > 0) this.clock += Math.min(f.dt, 0.25);
    if (!f.live || f.crashed || !Number.isFinite(f.trailS) || !(f.dt > 0)) {
      // A crash has its own automatic rewind; anything else that is not a live run starts afresh.
      this.reset(Number.isFinite(f.trailS) ? f.trailS : -Infinity);
      return null;
    }
    this.clock += Math.min(f.dt, 0.25);
    // Moved on (or was put back up the trail by a rewind, which always goes back 14 m or more; a
    // bike rocking in a gap's floor moves a few metres at most): start counting again from here.
    if (f.trailS > this.anchorS + PROGRESS_M || f.trailS < this.anchorS - 10) {
      this.reset(f.trailS);
      return null;
    }
    this.timer += Math.min(f.dt, 0.25);
    const t = STUCK_TIMES[f.level] ?? STUCK_TIMES.easy;
    this.hint = this.timer >= t.hint;
    this.rewindIn = this.hint && !f.multiplayer ? Math.max(0, t.rewind - this.timer) : null;
    if (!f.multiplayer && this.timer >= t.rewind) {
      const again = Math.abs(f.trailS - this.lastS) < REPEAT_M && this.clock - this.lastAt < REPEAT_S;
      this.lastS = f.trailS;
      this.lastAt = this.clock;
      this.reset(f.trailS);
      return again ? 'past' : 'rewind';
    }
    return null;
  }
}

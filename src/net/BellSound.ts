/**
 * A bike bell you hear from where it was rung: left or right, near or far.
 *
 * Played by the SoundEngine (`playBell`), so it goes through the game's master chain and volume and
 * is tuned to the music's key. Before the audio unlock (or where Web Audio is missing) the bell is
 * simply not heard; the ringer's tag still shows it.
 */
export interface BellVoice {
  unlock(): void;
  playBell(level: number, pan: number): boolean;
}

export class BellSound {
  constructor(private readonly sound: BellVoice) {}

  /** Start audio if it isn't yet. Call from a user gesture. */
  public unlock(): void {
    this.sound.unlock();
  }

  /** Ring once. `level` 0..1 (distance already applied), `pan` -1 (left) .. 1 (right). */
  public play(level: number, pan: number): void {
    const lv = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
    if (lv < 0.02) return;
    try {
      this.sound.playBell(lv, Number.isFinite(pan) ? pan : 0);
    } catch {
      /* audio errors never break the game */
    }
  }

  public dispose(): void {
    /* nothing of its own to release */
  }
}

/**
 * How loud a bell rung `dist` metres away is (0 beyond earshot), and where it sits left-right.
 * `right` is the listener's unit right vector, `dir` the unit vector from listener to bell.
 */
export const BELL_RANGE_M = 90;
export function bellMix(dist: number, rightDotDir: number): { level: number; pan: number } {
  if (!Number.isFinite(dist) || dist > BELL_RANGE_M) return { level: 0, pan: 0 };
  const near = Math.max(0, 1 - dist / BELL_RANGE_M);
  return { level: 0.12 + 0.88 * near * near, pan: Math.max(-0.9, Math.min(0.9, rightDotDir * 0.9)) };
}

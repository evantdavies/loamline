/**
 * Ghost sample format shared by the own-best ghost, received rival ghosts and the link codec.
 * Pure: no DOM, no three.js.
 *
 * A run is a flat array of samples on an exact time grid (`hz` samples per second, sample i at
 * i / hz seconds after the start gate). Each sample is STRIDE numbers:
 *   x, y, z, yaw, pitch, roll, flags (1 grounded, 2 rear pivot / manual, 4 front pivot / stoppie)
 */
import type { ReplayFrame } from '../types';

export const STRIDE = 7;

export function frameFlags(fr: ReplayFrame): number {
  return (fr.gnd ? 1 : 0) | (fr.pm === 1 ? 2 : 0) | (fr.pm === 2 ? 4 : 0);
}

/**
 * Resample recorder frames onto an exact 1/hz grid from t = 0 to `end` (default: the last frame),
 * picking the nearest recorded frame for each grid point.
 */
export function resampleFrames(frames: ReplayFrame[], hz = 10, end?: number): number[] {
  const f: number[] = [];
  if (!frames.length) return f;
  const last = frames[frames.length - 1].t;
  const stop = Math.min(last, end ?? last);
  let j = 0;
  for (let k = 0; k / hz <= stop + 1e-9; k++) {
    const t = k / hz;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
    const n = frames[Math.min(j + 1, frames.length - 1)];
    const fr = n.t - t < t - frames[j].t ? n : frames[j];
    f.push(fr.x, fr.y, fr.z, fr.yaw, fr.pitch, fr.roll, frameFlags(fr));
  }
  return f;
}

/** Keep every `step`-th sample, so a run at hz becomes a run at hz / step on the same grid. */
export function decimate(f: number[], step: number): number[] {
  const n = Math.floor(f.length / STRIDE);
  if (step <= 1 || n < 3) return f.slice();
  const out: number[] = [];
  for (let i = 0; i < n; i += step) out.push(...f.slice(i * STRIDE, i * STRIDE + STRIDE));
  return out;
}

/** True when `f` is a well-formed sample array: finite numbers, whole samples, at least two. */
export function isSampleArray(f: unknown, maxSamples = 72001): f is number[] {
  if (!Array.isArray(f) || f.length % STRIDE !== 0) return false;
  const n = f.length / STRIDE;
  if (n < 2 || n > maxSamples) return false;
  for (let i = 0; i < f.length; i++) {
    const v = f[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) return false;
  }
  return true;
}

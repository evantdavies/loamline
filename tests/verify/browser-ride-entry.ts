// Browser bundle for tests/verify/cross-engine.mjs: the game's step path (world build, physics,
// recorder, autopilot: tests/verify/ride.ts) as `LoamlineRide.ride(zone, level)`, for engines where
// the game itself cannot start (no WebGL in a headless browser). Deterministic Math first, as in main.ts.
import '../../src/verify/detmath';
import { ride } from './ride';

export function rideProof(zoneId: string, level: 'easy' | 'normal' | 'expert' = 'easy', cond?: string): { bytes: number[]; timeCs: number; rewinds: number; steps: number; ms: number } {
  const t0 = performance.now();
  const r = ride(zoneId, { level, cond });
  return { bytes: r.bytes ? Array.from(r.bytes) : [], timeCs: r.timeCs, rewinds: r.rewinds, steps: r.steps, ms: Math.round(performance.now() - t0) };
}

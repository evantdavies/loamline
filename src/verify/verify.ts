/**
 * The server's side of a world-board time: re-run a run's proof and time it ourselves.
 * Pure: no DOM (buildWorld runs headless).
 *
 * 1. Decode (src/verify/proof.ts) and check the build (rules hash) and the board rules.
 * 2. Build the trail the way the game does for a run (buildWorld + the condition's physics) and
 *    check its layout signature.
 * 3. Start from the spawn state, computed here with the game's own `spawnRider`, and re-run the
 *    recorded inputs step by step with the game's own run logic (src/verify/runCore.ts).
 *    At every snapshot the re-run must match the run's state, field by field, within DRIFT_TOLERANCE,
 *    and the next segment starts from the run's snapshot (so a last-bit difference between browsers
 *    never grows). Rewinds are re-placed here with the game's own placement and must put the rider
 *    back, no faster than the restart rule.
 * 4. GO and the finish are found here, step by step; the time is (finish step - GO step) / 120.
 * 5. The board's ghost comes from this re-run, sampled the way the game samples its ghosts.
 */
import { BIKES, getEffectiveBikeSpec } from '../data/bikes';
import { BikePhysics } from '../physics/BikePhysics';
import { ReplayRecorder } from '../replay/ReplaySystem';
import type { SharedRun } from '../share/codec';
import { resampleFrames } from '../share/frames';
import type { BikePhysicsState, BikeUpgrades, ReplayFrame, ZoneId } from '../types';
import { applyConditionPhysics } from '../world/Conditions';
import type { WorldData } from '../world/ZoneStructures';
import { blankInput, INPUT_BYTES, unpackInput } from './input';
import { decodeProofResult, type DecodedProof } from './proof';
import { RULES_HASH, trailBoardReason, type BoardLevel } from './rules';
import { FIXED_DT, modelPose, placeRider, rewindSpeedAt, SNAPSHOT_EVERY, SoloRun, spawnRider, STEP_HZ } from './runCore';
import { WorldCache } from './worldCache';

/**
 * Largest difference allowed between the re-run and a snapshot, per number, relative to
 * max(1, |value|). With deterministic Math (src/verify/detmath.ts) every engine re-runs exactly
 * (measured: Chromium, Firefox and Node all at drift 0), so this is only a safety margin for an engine
 * that still differs somewhere: last-bit noise grows about a thousandfold over one 2 s segment
 * (1e-12 nudges arrive as ~1e-9), well inside it. What a forger gains from it is negligible: a
 * snapshot can move the rider at most 1e-7 x 3 km = 0.3 mm and speed them up by 1.5e-6 m/s, so a
 * two-minute run's 60 snapshots buy under 2 cm and 1e-4 m/s: about 0.004 s, against a 0.05 s budget.
 * Booleans, strings and whole numbers (flags, modes, counters) must match exactly.
 */
export const DRIFT_TOLERANCE = 1e-7;
/**
 * How far ahead of the rewind point the re-run keeps (src/verify/runCore.ts: `lastSafeS`) a rewind
 * may land: browsers whose last bits differ can update that point a step apart.
 */
export const REWIND_SLACK = 1.5;

export type VerifyCode = 'rules' | 'format' | 'ineligible' | 'trail' | 'mismatch' | 'limits';

export type VerifyResult =
  | {
      ok: true;
      zoneId: string;
      sig: string;
      cond: string;
      level: BoardLevel;
      bikeId: string;
      upgrades: BikeUpgrades;
      timeCs: number;
      maxDrift: number;
      verifyMs: number;
      /** What `packRun`/`encodeRun` need for the ghost, minus name, livery and date. */
      ghost: Omit<SharedRun, 'name' | 'livery' | 'date'>;
    }
  | { ok: false; code: VerifyCode; reason: string };

export interface VerifyOptions {
  /** "Now" for the trail-of-the-day window (default Date.now()). */
  nowMs?: number;
  /** Built worlds to reuse between calls (the server keeps one). */
  worldCache?: WorldCache;
  /** Give up after this much re-running (ms of wall time), with code 'limits'. Default 20 s. */
  maxMs?: number;
}

const noop = (): void => undefined;
const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Relative difference of a re-run number `a` and a snapshot's `b`, or Infinity when they must match
 * exactly and do not: booleans and strings (kind 1, 2: crashed, the pivot mode...), and two
 * integers (counters, the knock generator).
 */
function slotDrift(a: number, b: number, kind: number): number {
  if (a === b) return 0;
  if (kind !== 0 || (Number.isInteger(a) && Number.isInteger(b))) return Infinity;
  return Math.abs(a - b) / Math.max(1, Math.abs(a), Math.abs(b));
}

/** Snapshot steps a proof must carry: every 240 steps, after every rewind, at the finish. */
function snapshotSchedule(p: DecodedProof): number[] {
  const want = new Set<number>();
  for (let k = SNAPSHOT_EVERY; k < p.meta.finishStep; k += SNAPSHOT_EVERY) want.add(k);
  for (const e of p.events) want.add(e.step);
  want.add(p.meta.finishStep);
  return [...want].sort((a, b) => a - b);
}

/** Ghost frames on the run clock, the way the game records them (ReplayRecorder), without its length cap. */
class GhostTrack {
  private done: ReplayFrame[] = [];
  private rec = new ReplayRecorder();
  record(t: number, s: BikePhysicsState): void {
    this.rec.record(t, FIXED_DT, s);
    const f = this.rec.getFrames();
    if (f.length >= 2900) {
      // (The recorder keeps 150 s; a longer run carries on in a fresh one.)
      for (const fr of f) this.done.push(fr);
      this.rec.reset();
    }
  }
  frames(): ReplayFrame[] {
    return this.done.concat(this.rec.getFrames());
  }
}

/** Re-run and time a proof. Never throws. */
export async function verifyRun(bytes: Uint8Array, opts: VerifyOptions = {}): Promise<VerifyResult> {
  const t0 = now();
  const fail = (code: VerifyCode, reason: string): VerifyResult => ({ ok: false, code, reason });
  try {
    const dec = await decodeProofResult(bytes);
    if (!dec.ok) return fail(dec.code, dec.reason);
    const p = dec.proof;
    const m = p.meta;
    if (m.rules !== RULES_HASH) return fail('rules', 'This run was recorded by a different version of the game');
    const why = trailBoardReason(m.zoneId, m.cond, opts.nowMs ?? Date.now());
    if (why) return fail('ineligible', why);
    const bike = BIKES.find((b) => b.id === m.bikeId);
    if (!bike) return fail('format', 'unknown bike');

    // Every step must sit in the schedule exactly: no snapshot missing, none extra.
    const sched = snapshotSchedule(p);
    if (sched.length !== p.snapshots.length || sched.some((k, i) => p.snapshots[i].step !== k)) return fail('format', 'snapshots out of schedule');

    let world: WorldData;
    try {
      world = opts.worldCache ? opts.worldCache.get(m.zoneId) : new WorldCache(1).get(m.zoneId);
    } catch {
      return fail('trail', 'trail could not be built');
    }
    // (Nothing below awaits: the world's condition and wind clock are ours until the re-run ends.)
    applyConditionPhysics(world, m.cond);
    const sig = String(world.trail.signature());
    if (sig !== m.sig) return fail('trail', 'The trail has changed since this run');

    const spec = getEffectiveBikeSpec(bike, m.upgrades);
    const physics = new BikePhysics(spec, {
      onHop: noop,
      onLanding: noop,
      onPumpBoost: noop,
      onTrick: noop,
      onManualComplete: noop,
      onStoppieComplete: noop,
      onCrash: noop,
    });
    physics.setDifficulty(m.level);
    const names = physics.stateLayout();
    const kinds = physics.stateKinds();
    if (names.length !== p.stateLength) return fail('format', 'state layout differs');
    spawnRider(physics, world);
    const run = new SoloRun(world, physics);
    const input = blankInput();
    const ghost = new GhostTrack();
    const pose = { ...physics.state };
    const maxMs = opts.maxMs ?? 20000;
    let maxDrift = 0;
    let ei = 0;
    let si = 0;
    for (let k = 0; ; k++) {
      // Boundary k: rewinds first, then the snapshot.
      while (ei < p.events.length && p.events[ei].step === k) {
        const e = p.events[ei++];
        if (!(e.s >= 0 && e.s <= Math.max(3, run.lastSafeS) + REWIND_SLACK)) return fail('mismatch', `rewind at step ${k} goes ahead of the rider`);
        if (!(e.v >= 0 && e.v <= rewindSpeedAt(world, e.s) + 1e-9)) return fail('mismatch', `rewind at step ${k} is too fast`);
        placeRider(physics, world, e.s, e.v, 0);
      }
      if (si < p.snapshots.length && p.snapshots[si].step === k) {
        const want = p.snapshots[si++].state;
        const own = physics.saveState();
        for (let i = 0; i < own.length; i++) {
          const d = slotDrift(own[i], want[i], kinds[i]);
          if (d > DRIFT_TOLERANCE) return fail('mismatch', `the run differs at step ${k} (${names[i]})`);
          if (d > maxDrift) maxDrift = d;
        }
        physics.loadState(want);
      }
      if (k === m.steps) break;
      if ((k & 1023) === 0 && now() - t0 > maxMs) return fail('limits', 'run took too long to check');
      unpackInput(p.inputs, k * INPUT_BYTES, input);
      run.step(input);
      if (run.started && run.goStep !== m.goStep) return fail('mismatch', 'the start gate is at another step');
      if (run.started) ghost.record(run.elapsed, modelPose(physics.state, spec.wheelbase, pose));
      if (run.finished && run.finishStep !== m.finishStep) return fail('mismatch', 'the finish is at another step');
    }
    if (!run.finished) return fail('mismatch', 'the run does not reach the finish');

    const steps = run.finishStep - run.goStep;
    const timeCs = Math.round((steps * 100) / STEP_HZ);
    const time = timeCs / 100;
    const f = resampleFrames(ghost.frames(), 10, steps / STEP_HZ);
    return {
      ok: true,
      zoneId: m.zoneId,
      sig: m.sig,
      cond: m.cond,
      level: m.level,
      bikeId: m.bikeId,
      upgrades: { ...m.upgrades },
      timeCs,
      maxDrift,
      verifyMs: Math.round(now() - t0),
      ghost: {
        zoneId: m.zoneId as ZoneId,
        sig: m.sig,
        time,
        score: 0,
        bikeId: m.bikeId,
        upgrades: { ...m.upgrades },
        hz: 10,
        f,
        cond: m.cond,
        level: m.level,
      },
    };
  } catch (err) {
    return fail('format', `exception: ${err instanceof Error ? err.message : String(err)}`);
  }
}

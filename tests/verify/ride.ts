/**
 * Ride a solo run in Node and record its world-board proof, the way the game does: the game's
 * autopilot (src/engine/Autopilot.ts, as GameEngine.debugSim drives it: one decision per 60 Hz
 * frame, two 1/120 s physics steps), the engine's own step path (src/verify/runCore.ts SoloRun:
 * quantised input, wind clock, GO, checkpoints, finish) with the engine's recorder
 * (src/verify/recorder.ts), and the engine's frame rules after the steps: a crash lies 2.1 s and
 * then rewinds (or, at a spot crashed at again and again, carries the rider past: not eligible), the
 * stuck rule (src/engine/StuckWatch.ts) rewinds a stalled rider, and an optional manual rewind (R).
 */
import '../../src/verify/detmath'; // first: the game's deterministic Math
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { Autopilot } from '../../src/engine/Autopilot';
import { StuckWatch } from '../../src/engine/StuckWatch';
import { BikePhysics } from '../../src/physics/BikePhysics';
import type { Difficulty } from '../../src/physics/Difficulty';
import { trailSignature } from '../../src/share/trailSig';
import type { BikeUpgrades, InputState } from '../../src/types';
import { applyConditionPhysics, STANDARD_CODE } from '../../src/world/Conditions';
import type { WorldData } from '../../src/world/ZoneStructures';
import { blankInput } from '../../src/verify/input';
import { ProofRecorder } from '../../src/verify/recorder';
import { placeRider, rewindPoint, SoloRun, spawnRider, STEP_HZ } from '../../src/verify/runCore';
import { WorldCache } from '../../src/verify/worldCache';

export const worlds = new WorldCache(3);

export interface RideOptions {
  level?: Difficulty;
  cond?: string;
  bike?: number;
  upgrades?: BikeUpgrades;
  /** Autopilot pedalling cap, m/s. */
  cap?: number;
  /** Seconds of ride before giving up. */
  maxS?: number;
  /** Press R at these run-clock seconds (manual rewinds). */
  rewindsAt?: number[];
  /** Change the autopilot's input before each frame (e.g. make it crash). */
  tweak?: (inp: InputState, ctx: { t: number; run: SoloRun; world: WorldData }) => void;
  /** Override frame time (s); default 1/60. Frames with dt that is not a whole number of steps carry the rest. */
  frameDt?: () => number;
  /** Called after each frame's steps (tests forge proofs with it: a rewind that goes forward...). */
  onFrame?: (ctx: { t: number; run: SoloRun; world: WorldData; physics: BikePhysics; rec: ProofRecorder }) => void;
}

export interface RideResult {
  zoneId: string;
  finished: boolean;
  timeCs: number;
  bytes: Uint8Array | null;
  rewinds: number;
  crashes: number;
  carried: number;
  ineligible: string | null;
  steps: number;
  world: WorldData;
  recorder: ProofRecorder;
}

export function ride(zoneId: string, o: RideOptions = {}): RideResult {
  const level = o.level ?? 'easy';
  const cond = o.cond ?? STANDARD_CODE;
  const bike = BIKES[o.bike ?? 0];
  const upgrades = o.upgrades ?? { fork: 1, shock: 1, tires: 1, brakes: 1 };
  const spec = getEffectiveBikeSpec(bike, upgrades);
  const w = worlds.get(zoneId);
  applyConditionPhysics(w, cond);
  let crashes = 0;
  const physics = new BikePhysics(spec, {
    onHop() {},
    onLanding() {},
    onPumpBoost() {},
    onTrick() {},
    onManualComplete() {},
    onStoppieComplete() {},
    onCrash() {
      crashes++;
    },
  });
  physics.setDifficulty(level);
  spawnRider(physics, w);
  const run = new SoloRun(w, physics);
  const rec = new ProofRecorder({ zoneId, sig: trailSignature(w), cond, level, bikeId: bike.id, upgrades: { ...upgrades } });
  run.listener = rec;
  const pilot = new Autopilot();
  const stuck = new StuckWatch();
  const rewindsAt = [...(o.rewindsAt ?? [])].sort((a, b) => a - b);
  let rewinds = 0;
  let carried = 0;
  let accum = 0;
  let t = 0;
  const maxS = o.maxS ?? 600;
  const rewind = (): void => {
    const p = rewindPoint(w, run.lastSafeS);
    placeRider(physics, w, p.s, p.v, 0);
    rec.rewind(run, p.s, p.v);
    rewinds++;
  };
  const carryPast = (s: number): void => {
    let to = s + 12;
    for (const f of w.trail.feats) if (s >= f.s0 - 2 && s <= f.s0 + f.len + 2) to = Math.max(to, f.s0 + f.len + 6);
    const finishS = w.checkpoints.length ? w.checkpoints[w.checkpoints.length - 1].s : w.trail.length;
    const at = Math.max(0, Math.min(w.trail.length, Math.min(to, finishS - 4)));
    placeRider(physics, w, at, 5, w.trail.laneLat(at, 'safe'));
    run.lastSafeS = at;
    rec.disqualify('Carried past a stuck spot');
    carried++;
  };
  while (!run.finished && t < maxS) {
    const dt = o.frameDt ? o.frameDt() : 1 / 60;
    t += dt;
    const a = pilot.step(w, physics.state, spec, level, Math.min(dt, 1 / 20), { pedalTo: o.cap ?? 11 });
    const inp = blankInput();
    inp.steer = a.steer;
    inp.lean = a.lean;
    inp.throttle = a.throttle;
    inp.brake = a.brake;
    inp.hopHeld = !!a.hopHeld;
    inp.hopJustReleased = !!a.hopJustReleased;
    if (a.hopHeld || a.hopJustReleased) inp.hopCharge = a.hopCharge;
    o.tweak?.(inp, { t, run, world: w });
    if (rewindsAt.length && run.started && run.elapsed >= rewindsAt[0]) {
      rewindsAt.shift();
      rewind();
    }
    accum = Math.min(0.1, accum + dt);
    let first = true;
    while (accum >= 1 / STEP_HZ && !run.finished) {
      if (!first) inp.hopJustReleased = false;
      run.step(inp);
      accum -= 1 / STEP_HZ;
      first = false;
    }
    if (run.finished) break;
    o.onFrame?.({ t, run, world: w, physics, rec });
    const s = physics.state;
    if (s.crashed && s.crashTimer > 2.1) {
      if (run.started && stuck.crashAt(s.trailS, false) === 'past') carryPast(s.trailS);
      else rewind();
    }
    if (!run.started) stuck.newRun();
    const act = stuck.update({ dt, trailS: s.trailS, crashed: s.crashed, live: run.started && !run.finished, level, multiplayer: false });
    if (act === 'rewind') rewind();
    else if (act === 'past') carryPast(s.trailS);
  }
  const timeCs = run.finished ? Math.round(((run.finishStep - run.goStep) * 100) / STEP_HZ) : -1;
  return {
    zoneId,
    finished: run.finished,
    timeCs,
    bytes: run.finished ? rec.encode() : null,
    rewinds,
    crashes,
    carried,
    ineligible: rec.ineligible,
    steps: run.steps,
    world: w,
    recorder: rec,
  };
}

/**
 * The per-step logic of a solo run, shared by the game (GameEngine) and the server's verifier
 * (src/verify/verify.ts), so both run exactly the same code. Pure: no DOM, no three.js renderer.
 *
 * A step: the input is quantised (src/verify/input.ts), the wind clock is set from the run clock,
 * the physics steps 1/120 s, then the start gate (GO), the safe rewind point, checkpoints and the
 * finish are checked on the new state. The run clock is whole steps since GO, so a run's time is
 * (finish step - GO step) / 120 s on every machine and lag never costs time.
 *
 * Also here: where a run starts (`spawnRider`), where a rewind puts the rider and how fast
 * (`rewindPoint`, `rewindSpeedAt`), and putting the bike down on the trail (`placeRider`).
 */
import type { BikePhysics } from '../physics/BikePhysics';
import type { BikePhysicsState, InputState } from '../types';
import type { WorldData } from '../world/ZoneStructures';
import { quantiseInput } from './input';

export const STEP_HZ = 120;
export const FIXED_DT = 1 / STEP_HZ;
/** A proof carries the full physics state every this many steps (2 s). */
export const SNAPSHOT_EVERY = 240;

/** `SoloRun.step` result bits. */
export const STEP_GO = 1;
export const STEP_CHECKPOINT = 2;
export const STEP_FINISH = 4;

/** What of a built world the run logic needs (a WorldData has it all). */
export type RunWorld = Pick<WorldData, 'trail' | 'spawn' | 'startS' | 'checkpoints' | 'structures' | 'sampleGround' | 'wind' | 'bounds' | 'obstacles' | 'waterY'>;

/** Hooks a recorder (src/verify/recorder.ts) puts on a run. */
export interface StepListener {
  /** Called with the quantised input just before the physics steps it (`run.steps` steps done so far). */
  beforeStep(run: SoloRun, input: InputState): void;
  /** Called once, right after the step that crossed the finish. */
  finished(run: SoloRun): void;
}

/** The start of every run: the bike at the trail's spawn point, standing. */
export function spawnRider(physics: BikePhysics, world: Pick<RunWorld, 'spawn'>): void {
  const sp = world.spawn;
  physics.reset(sp.x, sp.y, sp.z, sp.yaw);
}

/**
 * Put the bike on the ground at distance `s` along the trail (clamped to the trail), `lat` metres
 * to the side, rolling at `speed` m/s along it. Returns the distance used.
 */
export function placeRider(physics: BikePhysics, world: Pick<RunWorld, 'trail' | 'sampleGround'>, s: number, speed: number, lat = 0): number {
  const trail = world.trail;
  const at = Math.max(0, Math.min(trail.length, s));
  const pose = trail.poseAt(at, lat);
  const g = world.sampleGround(pose.x, pose.z, 1e6);
  physics.reset(pose.x, g.height + 0.02, pose.z, pose.yaw, speed);
  return at;
}

/**
 * Restart speed at `s`: speed comes from the hill, so a fixed restart speed would leave the rider
 * short of a jump built for rolling speed. Just under the next jump's design speed if one is close
 * ahead, else 7.5 m/s (standing within the first 14 m).
 */
export function rewindSpeedAt(world: Pick<RunWorld, 'trail'>, s: number): number {
  if (!(s > 14)) return 0;
  let v = 7.5;
  let nearest = 45;
  let design = 0;
  for (const f of world.trail.feats) {
    if (f.lipAt === undefined || !f.designSpeed) continue;
    const ahead = f.s0 + f.lipAt - s;
    if (ahead > 0 && ahead < nearest) {
      nearest = ahead;
      design = f.designSpeed;
    }
  }
  if (design > 0) v = Math.max(v, Math.min(14, design - 1));
  return v;
}

/**
 * Where a rewind (R, a crash, the stuck rule) puts the rider: the last safe point, backed up out of
 * any feature, split or structure to its run-in; and how fast.
 */
export function rewindPoint(world: Pick<RunWorld, 'trail' | 'structures'>, lastSafeS: number): { s: number; v: number } {
  const trail = world.trail;
  let s = Math.max(3, lastSafeS);
  // Never drop the rider in the middle of a feature: back up to its run-in.
  for (let pass = 0; pass < 3; pass++) {
    for (const f of trail.feats) {
      if (s > f.s0 - 12 && s < f.s0 + f.len + 4) s = Math.max(3, f.s0 - 14);
    }
    s = trail.splitSafeS(s); // a split's centreline is its island
    for (const st of world.structures) {
      if (st.id === 'start_deck') continue;
      const m = trail.locate(st.x, st.z, 20);
      if (m && s > m.s - st.length * 0.5 - 10 && s < m.s + st.length * 0.5 + 4) s = Math.max(3, m.s - st.length * 0.5 - 12);
    }
  }
  return { s, v: rewindSpeedAt(world, s) };
}

/** True when the rider at `s` has gone through checkpoint `index` (the finish is the last one). */
export function checkpointPassed(world: Pick<RunWorld, 'checkpoints'>, s: BikePhysicsState, index: number): boolean {
  if (s.crashed || index >= world.checkpoints.length) return false;
  const cp = world.checkpoints[index];
  if (s.trailS < cp.s || s.trailS > cp.s + 30) return false;
  return Math.hypot(s.x - cp.x, s.z - cp.z) <= cp.width + 28;
}

/**
 * The bike model's pose for a physics state: on one wheel the model's root sits on that wheel.
 * Recorded frames (replays, ghosts) are taken from this.
 */
export function modelPose(s: BikePhysicsState, wheelbase: number, out: BikePhysicsState): BikePhysicsState {
  Object.assign(out, s);
  if (s.grounded && !s.crashed) {
    const halfWB = wheelbase * 0.5;
    if (s.pivotMode === 'rear') out.y = s.y - Math.sin(s.pitch) * halfWB;
    else if (s.pivotMode === 'front') out.y = s.y + Math.sin(s.pitch) * halfWB;
  }
  return out;
}

/**
 * One run, step by step. Solo: GO, the clock, checkpoints and the finish are all decided here.
 * In a race (`race`), the race clock lives in the engine: here only the input and the physics.
 */
export class SoloRun {
  /** Physics steps since the spawn. */
  public steps = 0;
  /** `steps` when the rider went through the start gate (-1: not yet). */
  public goStep = -1;
  /** `steps` when the rider crossed the finish (-1: not yet). */
  public finishStep = -1;
  /** Index of the next checkpoint to go through. */
  public nextCheckpoint = 0;
  /** Index of the checkpoint the last step went through (valid with STEP_CHECKPOINT). */
  public lastCheckpoint = -1;
  /** Where a rewind goes back to (see rewindPoint): kept about 16 m behind the rider's best progress on the trail. */
  public lastSafeS = 3;
  public listener: StepListener | null = null;

  constructor(
    public readonly world: RunWorld,
    public readonly physics: BikePhysics,
    public readonly race = false
  ) {}

  public get started(): boolean {
    return this.goStep >= 0;
  }

  public get finished(): boolean {
    return this.finishStep >= 0;
  }

  /** Run clock, seconds: whole steps since GO, stopped at the finish. */
  public get elapsed(): number {
    if (this.goStep < 0) return 0;
    return ((this.finishStep >= 0 ? this.finishStep : this.steps) - this.goStep) / STEP_HZ;
  }

  /** Quantise `input` (in place), step the physics once and check the new state. Returns STEP_* bits. */
  public step(input: InputState): number {
    quantiseInput(input);
    this.listener?.beforeStep(this, input);
    const w = this.world;
    if (w.wind && !this.race) w.wind.t = this.elapsed; // gusts follow the run clock
    this.physics.step(FIXED_DT, input, w as WorldData);
    this.steps++;
    const s = this.physics.state;
    let out = 0;
    if (s.trailS >= 0 && !s.crashed && s.grounded && s.onTrail && s.speed > 3 && s.trailS > this.lastSafeS + 1) this.lastSafeS = s.trailS - 16;
    if (this.race) return out;
    if (!this.started && !s.crashed && (s.trailS >= w.startS || Math.hypot(s.x - w.spawn.x, s.z - w.spawn.z) > 16)) {
      this.goStep = this.steps;
      out |= STEP_GO;
    }
    if (!this.finished && checkpointPassed(w, s, this.nextCheckpoint)) {
      this.lastCheckpoint = this.nextCheckpoint++;
      out |= STEP_CHECKPOINT;
      if (w.checkpoints[this.lastCheckpoint].isFinish) {
        this.finishStep = this.steps;
        out |= STEP_FINISH;
        this.listener?.finished(this);
      }
    }
    return out;
  }
}

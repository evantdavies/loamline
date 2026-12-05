/**
 * Records a solo run as a proof while it is ridden (src/verify/proof.ts): every step's quantised
 * input, every rewind, and the full physics state every 240 steps, after every rewind and at the
 * finish. Cheap enough for every step on a phone: seven bytes per step into a growing buffer, and a
 * state snapshot (about a kilobyte) every two seconds.
 */
import type { BikeUpgrades, InputState } from '../types';
import { INPUT_BYTES, packInput } from './input';
import { encodeProof, MAX_PROOF_STEPS, type ProofEvent, type ProofSnapshot } from './proof';
import { RULES_HASH, type BoardLevel } from './rules';
import { SNAPSHOT_EVERY, type SoloRun, type StepListener } from './runCore';

export interface ProofHeader {
  zoneId: string;
  sig: string;
  cond: string;
  level: BoardLevel;
  bikeId: string;
  upgrades: BikeUpgrades;
}

export class ProofRecorder implements StepListener {
  private inputs = new Uint8Array(INPUT_BYTES * 8192);
  private steps = 0;
  public readonly events: ProofEvent[] = [];
  public readonly snapshots: ProofSnapshot[] = [];
  /** A rewind happened at the current step boundary: snapshot before the next step. */
  private snapDue = false;
  /** Why this run cannot go on a world board (an assist that moves the rider forward), or null. */
  public ineligible: string | null = null;
  /** Set at the finish: the run is complete and nothing more is recorded. */
  public done = false;
  private goStep = -1;
  private finishStep = -1;

  constructor(public readonly header: ProofHeader) {}

  public beforeStep(run: SoloRun, input: InputState): void {
    if (this.done) return;
    const k = run.steps;
    if (k >= MAX_PROOF_STEPS) {
      // Past what a proof may hold: stop recording (and growing) for good.
      this.disqualify('Runs over 30 minutes have no world board');
      this.done = true;
      return;
    }
    if (this.snapDue || (k > 0 && k % SNAPSHOT_EVERY === 0)) this.snapshot(run);
    const o = k * INPUT_BYTES;
    if (o + INPUT_BYTES > this.inputs.length) {
      const b = new Uint8Array(this.inputs.length * 2);
      b.set(this.inputs);
      this.inputs = b;
    }
    packInput(input, this.inputs, o);
    this.steps = k + 1;
  }

  public finished(run: SoloRun): void {
    if (this.done) return;
    if (run.steps !== this.steps) return; // (not recorded from the spawn)
    this.goStep = run.goStep;
    this.finishStep = run.finishStep;
    this.snapshot(run);
    this.done = true;
  }

  /** The rider was put back at `s`, rolling at `v` (a rewind), before the next step. */
  public rewind(run: SoloRun, s: number, v: number): void {
    if (this.done) return;
    this.events.push({ step: run.steps, kind: 'rewind', s, v });
    this.snapDue = true;
  }

  /** The run used an assist that disqualifies it from the boards (first reason kept). */
  public disqualify(reason: string): void {
    if (!this.done && !this.ineligible) this.ineligible = reason;
  }

  /** Steps recorded so far. */
  public get length(): number {
    return this.steps;
  }

  /** The finished run's proof bytes (null before the finish). */
  public encode(opts: { compress?: boolean } = {}): Uint8Array | null {
    if (!this.done || this.goStep < 0) return null;
    const h = this.header;
    return encodeProof(
      { rules: RULES_HASH, zoneId: h.zoneId, sig: h.sig, cond: h.cond, level: h.level, bikeId: h.bikeId, upgrades: { ...h.upgrades }, goStep: this.goStep, finishStep: this.finishStep, steps: this.steps },
      this.inputs.subarray(0, this.steps * INPUT_BYTES),
      this.events,
      this.snapshots,
      opts
    );
  }

  private snapshot(run: SoloRun): void {
    const step = run.steps;
    const state = run.physics.saveState();
    const last = this.snapshots[this.snapshots.length - 1];
    if (last && last.step === step) last.state = state;
    else this.snapshots.push({ step, state });
    this.snapDue = false;
  }
}

/**
 * Racing a received ghost: the rival's bike drawn beside your own best-run ghost, and the gap to
 * them (live, at each split gate, at the finish).
 *
 * Driven entirely by engine events (run_begin, checkpoint, finish, mode) and the per-frame hook, so
 * the engine itself only holds the own-best ghost. Never active in a multiplayer room.
 */
import type { GameEngine } from '../engine/GameEngine';
import { Ghost } from '../engine/Ghost';
import { getBikeById, getEffectiveBikeSpec } from '../data/bikes';
import { getZoneMeta } from '../data/zones';
import { trailSignature } from './trailSig';
import type { ZoneId } from '../types';
import type { SharedRun } from './codec';
import { STRIDE } from './frames';
import { removeRival, RivalEntry, selectedRival } from './rivals';

export const RIVAL_TINT = 0xffa23a;

/** Plain message for a rival recorded on a layout the trail no longer has. */
export function staleRivalText(name: string, trail: string): string {
  return `${name}'s ghost was recorded on an older version of ${trail}, so it no longer follows the trail. Ask them to ride it again and send a new link.`;
}

export interface RivalSplit {
  index: number;
  label: string;
  /** + = you are behind the rival at this gate. */
  gap: number;
}

export interface LoadedRival {
  entry: RivalEntry;
  run: SharedRun;
  /** Furthest distance along the trail reached by each sample (metres). */
  prog: Float64Array;
}

export class RivalRace {
  public rival: LoadedRival | null = null;
  public splits: RivalSplit[] = [];
  /** Latest split, for a short HUD flash. */
  public lastSplit: { split: RivalSplit; at: number } | null = null;
  private ghost: Ghost | null = null;
  private ghostKey = '';
  private token = 0;
  private decoded = new Map<string, SharedRun>();

  constructor(
    private engine: GameEngine,
    private hooks: { message: (text: string) => void; changed: () => void }
  ) {
    engine.events.on((e) => {
      if (e.type === 'run_begin') void this.begin(e.zoneId, e.race);
      else if (e.type === 'checkpoint') this.onSplit(e.index, e.time);
      else if (e.type === 'mode' && e.mode !== 'riding') this.ghost?.hide();
    });
    engine.events.onFrame((dt) => this.frame(dt));
  }

  /** True while a rival is loaded for the run being ridden. */
  public get active(): boolean {
    return !!this.rival && this.rival.run.zoneId === this.engine.currentZoneId && this.engine.mode === 'riding' && !this.inRoom();
  }

  private inRoom(): boolean {
    return this.engine.net.state.status !== 'idle';
  }

  private clear(): void {
    this.rival = null;
    this.splits = [];
    this.lastSplit = null;
    this.ghost?.hide();
  }

  private async begin(zoneId: ZoneId, race: boolean): Promise<void> {
    const token = ++this.token;
    this.splits = [];
    this.lastSplit = null;
    const entry = race || this.inRoom() ? null : selectedRival(zoneId);
    if (!entry) {
      this.clear();
      return;
    }
    if (this.rival && this.rival.entry.id === entry.id && this.rival.run.zoneId === zoneId) {
      this.hooks.changed();
      return;
    }
    this.clear();
    let run = this.decoded.get(entry.code) ?? null;
    if (!run) {
      const { decodeRun } = await import('./codec');
      const res = await decodeRun(entry.code);
      if (token !== this.token) return;
      if (!res.ok) {
        removeRival(entry.id);
        this.hooks.message(`${entry.name}'s ghost could not be read (${res.error}) and was removed.`);
        return;
      }
      run = res.run;
      if (this.decoded.size >= 8) this.decoded.clear();
      this.decoded.set(entry.code, run);
    }
    if (token !== this.token || this.engine.currentZoneId !== zoneId || run.zoneId !== zoneId) return;
    // A rival is only raced in the condition and at the rider level it was set in (the trail card says so).
    if ((run.cond ?? '100000') !== this.engine.condition || (run.level ?? 'easy') !== this.engine.difficulty) {
      this.clear();
      this.hooks.changed();
      return;
    }
    // First line of defence: the run must come from this exact trail layout.
    const world = this.engine.world;
    if (!world || world.zoneId !== zoneId) return;
    if (!run.sig || run.sig !== trailSignature(world)) {
      removeRival(entry.id);
      this.hooks.message(staleRivalText(entry.name, getZoneMeta(zoneId).name));
      this.hooks.changed();
      return;
    }
    // Second line: it must actually follow the trail (catches edited links).
    const prog = this.trace(run);
    if (!prog) {
      removeRival(entry.id);
      this.hooks.message(`${entry.name}'s ghost does not follow this trail (it may have been edited), so it was removed.`);
      this.hooks.changed();
      return;
    }
    this.rival = { entry, run, prog };
    this.ensureGhost(run);
    this.hooks.changed();
  }

  /**
   * Map every sample to a distance along this trail. Returns null when the run does not plausibly
   * ride this trail: most samples must lie near it and it must reach the finish.
   */
  private trace(run: SharedRun): Float64Array | null {
    const world = this.engine.world;
    if (!world || world.zoneId !== run.zoneId) return null;
    const trail = world.trail;
    const finishS = world.checkpoints[world.checkpoints.length - 1].s;
    const n = run.f.length / STRIDE;
    const prog = new Float64Array(n);
    let near = 0;
    let best = 0;
    let bestAt = 0;
    for (let i = 0; i < n; i++) {
      const loc = trail.locate(run.f[i * STRIDE], run.f[i * STRIDE + 2], 40);
      if (loc) {
        near++;
        // A jump far ahead of where the rider was a moment ago is not riding: ignore it.
        const limit = best + ((i - bestAt) * 60) / run.hz + 5;
        if (loc.s > best && loc.s <= limit) {
          best = loc.s;
          bestAt = i;
        }
      }
      prog[i] = best;
    }
    if (near < n * 0.8) return null;
    if (best < finishS - 30) return null;
    return prog;
  }

  private ensureGhost(run: SharedRun): void {
    const key = JSON.stringify([run.bikeId, run.upgrades, run.livery, run.name]);
    const scene = this.engine.view.scene;
    if (!this.ghost || key !== this.ghostKey) {
      this.ghost?.dispose();
      const spec = getEffectiveBikeSpec(getBikeById(run.bikeId), run.upgrades);
      this.ghost = new Ghost(spec, run.upgrades, run.livery, this.engine.physics.state, { kind: 'rival', tint: RIVAL_TINT, label: run.name });
      scene.add(this.ghost.model.root);
      if (this.ghost.tag) scene.add(this.ghost.tag);
      this.ghostKey = key;
    }
    this.ghost.setData({ time: run.time, hz: run.hz, f: run.f });
  }

  private frame(dt: number): void {
    const g = this.ghost;
    if (!g) return;
    const e = this.engine;
    const on = this.active && e.runStarted && !e.runStats.finished;
    const s = e.physics.state;
    g.update(e.runStats.elapsedTime, dt, on, s.x, s.z, e.view.camera);
  }

  /** Where the rival's ghost is right now, for the course map; null when it is not running. */
  public ghostPos(): { x: number; z: number } | null {
    return this.active ? (this.ghost?.mapPos() ?? null) : null;
  }

  /** Run time at which the rival first reached distance `s`, or null if they never did. */
  public rivalTimeAt(s: number): number | null {
    const r = this.rival;
    if (!r) return null;
    const p = r.prog;
    const n = p.length;
    if (s > p[n - 1]) return null;
    if (s <= p[0]) return 0;
    let lo = 0;
    let hi = n - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (p[mid] >= s) hi = mid;
      else lo = mid;
    }
    const span = p[hi] - p[lo];
    const a = span > 1e-6 ? (s - p[lo]) / span : 1;
    return (lo + a) / r.run.hz;
  }

  /** Live gap (seconds, + = you are behind), or null when there is nothing to compare yet. */
  public liveGap(): number | null {
    if (!this.active || !this.engine.runStarted) return null;
    const s = this.engine.physics.state.trailS;
    if (!(s >= 0)) return null;
    const t = this.rivalTimeAt(s);
    if (t === null || t <= 0) return null;
    return this.engine.runStats.elapsedTime - t;
  }

  private onSplit(index: number, time: number): void {
    if (!this.active || !this.engine.world) return;
    const cp = this.engine.world.checkpoints[index];
    if (!cp) return;
    const t = this.rivalTimeAt(cp.s);
    if (t === null) return;
    const split: RivalSplit = { index, label: cp.label ?? `Split ${index + 1}`, gap: time - t };
    this.splits.push(split);
    this.lastSplit = { split, at: performance.now() };
  }

  /** Finish comparison for a solo run that just ended on the rival's trail. */
  public finishGap(zoneId: ZoneId, finishTime: number): { name: string; gap: number } | null {
    const r = this.rival;
    if (!r || r.run.zoneId !== zoneId || this.inRoom()) return null;
    return { name: r.run.name, gap: Math.round(finishTime * 100) / 100 - r.run.time };
  }
}

/**
 * What happens on the bike, published for feature modules (music, tutorial, multiplayer modes,
 * photo mode…) so they can react without each adding code to the engine's handlers.
 *
 *   const off = engine.events.on((e) => { if (e.type === 'trick') … });
 *   const offFrame = engine.events.onFrame((dt) => …);   // once per rendered frame, every mode
 *
 * Listeners run synchronously inside the engine's update. A listener that throws is logged and
 * skipped; it never breaks the frame.
 */
import type { RunStats, ZoneId } from '../types';

export type EngineEvent =
  /** The engine switched between 'menu' | 'garage' | 'riding' | 'replay'. */
  | { type: 'mode'; mode: string }
  | { type: 'pause'; paused: boolean }
  /** A run was set up: bike on the start line (also fires on restart). `race` = multiplayer race. */
  | { type: 'run_begin'; zoneId: ZoneId; race: boolean }
  /** The clock started: the rider rolled through the start gate (solo) or GO fired (race). */
  | { type: 'run_go' }
  | { type: 'hop'; charge: number }
  | { type: 'pump'; gain: number }
  /** A trick was completed in the air. Names: BARSPIN, WHIP, BACKFLIP, FRONTFLIP, TABLETOP, 360, 720, 1080, NO-HANDER. */
  | { type: 'trick'; name: string; points: number }
  | { type: 'manual'; time: number; dist: number }
  | { type: 'stoppie'; time: number }
  /** Wheels down after air. `banked` = combo points added to the score by this landing. */
  | {
      type: 'landing';
      quality: 'stomped' | 'clean' | 'sketchy';
      impactSpeed: number;
      airHeight: number;
      airTime: number;
      isDrop: boolean;
      banked: number;
    }
  | { type: 'crash'; reason: string }
  /** Rewound to the last safe spot (R). */
  | { type: 'rewind' }
  | { type: 'log_clear'; id: string }
  /** Rode through a split line. `hard` = the skilled lane; `points` > 0 only the first clean hard pass. */
  | { type: 'line'; split: number; lane: 'left' | 'right'; hard: boolean; clean: boolean; name: string; points: number }
  /** Passed a split gate (not the finish). `index` counts from 0. */
  | { type: 'checkpoint'; index: number; time: number }
  /** Crossed the finish line. In a race `newRecord` is always false. */
  | { type: 'finish'; stats: RunStats; newRecord: boolean; race: boolean };

export type EngineEventType = EngineEvent['type'];

export class EngineEvents {
  private listeners: Array<(e: EngineEvent) => void> = [];
  private frameListeners: Array<(dt: number) => void> = [];

  public on(cb: (e: EngineEvent) => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  /** Called once per rendered frame in every mode, after the simulation step and before the render. */
  public onFrame(cb: (dt: number) => void): () => void {
    this.frameListeners.push(cb);
    return () => {
      this.frameListeners = this.frameListeners.filter((l) => l !== cb);
    };
  }

  public emit(e: EngineEvent): void {
    const ls = this.listeners;
    for (let i = 0; i < ls.length; i++) {
      try {
        ls[i](e);
      } catch (err) {
        console.error('engine event listener', e.type, err);
      }
    }
  }

  public emitFrame(dt: number): void {
    const ls = this.frameListeners;
    for (let i = 0; i < ls.length; i++) {
      try {
        ls[i](dt);
      } catch (err) {
        console.error('engine frame listener', err);
      }
    }
  }
}

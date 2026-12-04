/**
 * The adaptive soundtrack, wired to the game. Two players share one interface (MusicPlayer): the
 * generated score (MusicEngine.ts) and the recorded one (RecordedMusic.ts: prepared loops from
 * public/music/, falling back to the generated score per theme). Settings → Soundtrack picks:
 * 'auto' (recorded where installed; generated when the browser asks to save data), 'recorded'
 * (recorded where installed, even on data saver) or 'generated' (never fetches anything). This file is small and always loaded; the music
 * engine and the score (`MusicEngine.ts`, `MusicScore.ts`) are fetched with a dynamic import the
 * first time music is actually needed: after the audio unlock, and only while the music volume is
 * above zero. With the volume at 0 nothing is loaded, scheduled or connected.
 *
 * It listens to `engine.events` and reads `engine.physics.state` / `engine.runStats` once per
 * frame; the engine's own scheduler runs from a timer against the audio clock.
 */
import type { GameEngine } from '../engine/GameEngine';
import type { EngineEvent } from '../engine/EngineEvents';
import type { ZoneId } from '../types';
import type { MusicFeed, MusicPhase, MusicPlayer } from './MusicEngine';
import { getZoneDesign } from '../world/Zones';

/** Default for `GameSettings.musicVolume` (0..1). Modest: the music sits under the effects. */
export const DEFAULT_MUSIC_VOLUME = 0.5;
/** Music output gain at volume 1, before the shared limiter. */
const MUSIC_TRIM = 0.75;
const TICK_MS = 25;

type Mods = { engine: typeof import('./MusicEngine'); score: typeof import('./MusicScore'); recorded?: typeof import('./RecordedMusic') };

export type SoundtrackSetting = 'auto' | 'generated' | 'recorded';

/** `GameSettings.soundtrack`, validated (it comes from localStorage). */
export function soundtrackSetting(v: unknown): SoundtrackSetting {
  return v === 'generated' || v === 'recorded' ? v : 'auto';
}

/** Phones and low-memory devices get the single full-mix file, never four decoded stems. */
function lowMemoryDevice(): boolean {
  try {
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    return (typeof mem === 'number' && mem <= 4) || window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return true;
  }
}

/** The data-saver flag: 'auto' then keeps to the generated score (no downloads). */
function saveData(): boolean {
  try {
    return !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  } catch {
    return false;
  }
}

export function musicVolumeSetting(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : DEFAULT_MUSIC_VOLUME;
}

export class GameMusic {
  private readonly game: GameEngine;
  private me: MusicPlayer | null = null;
  /** The soundtrack choice the running player was built for. */
  private builtFor: 'generated' | 'recorded' | null = null;
  private mods: Mods | null = null;
  private loading = false;
  private failed = false;
  private unlocked = false;
  private timer = 0;
  private sentVolume = -1;
  private hidden = false;
  private wasCrashed = false;

  // What should be playing, kept up to date even before the engine has loaded.
  private zone: ZoneId | null = null;
  private runPhase: MusicPhase = 'intro';
  private race = false;
  private runCount = 0;
  private paused = false;
  private lastSpectate: ZoneId | null = null;

  constructor(game: GameEngine) {
    this.game = game;
    game.events.on((e) => this.onEvent(e));
    game.events.onFrame((dt) => this.frame(dt));
    game.sound.onUnlock(() => {
      this.unlocked = true;
      this.ensure();
    });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** The running music engine, if any (tests and debugging). */
  public get engine(): MusicPlayer | null {
    return this.me;
  }

  private volumeSetting(): number {
    return musicVolumeSetting(this.game.profile.settings.musicVolume);
  }

  /** What to build: the generated engine, or the recorded soundtrack (which falls back per theme). */
  private wanted(): 'generated' | 'recorded' {
    const s = soundtrackSetting(this.game.profile.settings.soundtrack);
    if (s === 'generated' || (s === 'auto' && saveData())) return 'generated';
    return 'recorded';
  }

  private now(): number {
    return this.game.sound.getMusicPort()?.ctx.currentTime ?? 0;
  }

  /** Load and start the engine if music is wanted and allowed. */
  private ensure(): void {
    if (this.me || this.loading || this.failed || !this.unlocked || this.volumeSetting() <= 0) return;
    const rec = this.wanted() === 'recorded';
    if (this.mods && (!rec || this.mods.recorded)) {
      this.start();
      return;
    }
    this.loading = true;
    Promise.all([import('./MusicEngine'), import('./MusicScore'), rec ? import('./RecordedMusic') : Promise.resolve(undefined)])
      .then(([engine, score, recorded]) => {
        this.loading = false;
        this.mods = { engine, score, recorded: recorded ?? this.mods?.recorded };
        this.start();
      })
      .catch((err) => {
        this.loading = false;
        this.failed = true;
        console.error('music load', err);
      });
  }

  private start(): void {
    const port = this.game.sound.getMusicPort();
    if (!port || !this.mods || this.me || this.volumeSetting() <= 0) return;
    try {
      const kind = this.wanted();
      if (kind === 'recorded' && this.mods.recorded) {
        this.me = new this.mods.recorded.RecordedSoundtrack(port.ctx, port.input, {
          base: new URL('music/', document.baseURI).href,
          lowMemory: lowMemoryDevice(),
          onKey: (pc, minor, overlays) => this.game.sound.setMusicKey(pc, minor, overlays),
        });
        this.builtFor = 'recorded';
      } else {
        this.me = new this.mods.engine.MusicEngine(port.ctx, port.input);
        this.builtFor = 'generated';
      }
    } catch (err) {
      this.failed = true;
      console.error('music start', err);
      return;
    }
    this.sentVolume = -1;
    this.applyVolume();
    this.paused = this.game.paused;
    this.me.setPaused(this.paused, port.ctx.currentTime);
    this.applyPiece();
    this.startTimer();
    if (document.hidden) this.onVisibility();
  }

  private stop(): void {
    const me = this.me;
    if (!me) return;
    me.dispose(this.now());
    this.me = null;
    this.stopTimer();
    this.game.sound.setMusicKey(null);
  }

  private startTimer(): void {
    if (this.timer) return;
    this.timer = window.setInterval(() => {
      const me = this.me;
      if (!me) return;
      if (this.volumeSetting() <= 0) {
        this.stop();
        return;
      }
      try {
        me.tick(this.now());
      } catch (err) {
        console.error('music tick', err);
      }
    }, TICK_MS);
  }

  private stopTimer(): void {
    window.clearInterval(this.timer);
    this.timer = 0;
  }

  private applyVolume(): void {
    const v = this.volumeSetting();
    if (!this.me || Math.abs(v - this.sentVolume) < 0.001) return;
    this.sentVolume = v;
    this.me.setVolume(v * MUSIC_TRIM, this.now());
  }

  /** Put on the piece for the engine's current mode. */
  private applyPiece(): void {
    const me = this.me;
    const mods = this.mods;
    if (!me || !mods) return;
    const now = this.now();
    const { score } = mods;
    const mode = this.game.mode;
    let style;
    let seed: number;
    let variation = 0;
    let phase: MusicPhase = 'play';
    const spectating = this.spectateZone();
    if (spectating) {
      // Watching a live race from the menu: the trail's own piece, steady.
      style = score.styleForTheme(this.themeOf(spectating));
      seed = score.hashString(String(spectating));
    } else if (mode === 'menu') {
      style = score.MENU_STYLE;
      seed = 7;
    } else if (mode === 'garage') {
      style = score.GARAGE_STYLE;
      seed = 11;
    } else {
      const zone = (mode === 'replay' ? this.game.world?.zoneId : this.zone) ?? this.game.currentZoneId;
      style = score.styleForTheme(this.themeOf(zone));
      seed = score.hashString(String(zone));
      variation = mode === 'replay' ? 0 : this.runCount;
      phase = mode === 'replay' ? 'play' : this.runPhase;
    }
    // The key first: a recorded track then sets its measured key from inside setPiece.
    this.game.sound.setMusicKey(style.root % 12, style.mode === 'dorian' || style.mode === 'aeolian');
    me.setPiece(style, seed, variation, phase === 'cadence' ? 'post' : phase, now);
  }

  private themeOf(zone: ZoneId): string {
    try {
      return getZoneDesign(zone).theme;
    } catch {
      return 'meadow';
    }
  }

  /** The trail being spectated (menu mode, watching a live race with its world loaded), else null. */
  private spectateZone(): ZoneId | null {
    const g = this.game;
    return g.mode === 'menu' && g.spectating && g.world ? g.world.zoneId : null;
  }

  private onEvent(e: EngineEvent): void {
    const me = this.me;
    const now = me ? this.now() : 0;
    switch (e.type) {
      case 'mode':
        if (e.mode === 'menu' || e.mode === 'garage' || e.mode === 'replay') {
          this.paused = false;
          if (me) {
            me.setPaused(false, now);
            this.applyPiece();
          }
        }
        break;
      case 'run_begin':
        this.zone = e.zoneId;
        this.race = e.race;
        this.runPhase = e.race ? 'countdown' : 'intro';
        this.runCount++;
        this.wasCrashed = false;
        if (me) this.applyPiece();
        break;
      case 'run_go':
        this.runPhase = 'play';
        me?.go(now);
        break;
      case 'pause':
        this.paused = e.paused;
        me?.setPaused(e.paused, now);
        break;
      case 'landing':
        me?.landing(e.quality, e.banked, e.airTime, now);
        break;
      case 'trick':
        me?.trick(e.name, now);
        break;
      case 'line':
        if (e.hard && e.clean) me?.lineFlourish(e.points, now);
        break;
      case 'crash':
        this.wasCrashed = true;
        me?.crash(now);
        break;
      case 'rewind':
        this.wasCrashed = false;
        me?.recover(now);
        break;
      case 'checkpoint': {
        const d = this.game.splitDelta?.value;
        me?.checkpoint(d === null || d === undefined || !Number.isFinite(d) ? null : d < 0, now);
        break;
      }
      case 'finish':
        this.runPhase = 'cadence';
        me?.finish(!e.race && !!this.game.lastMedal, now);
        break;
      default:
        break;
    }
  }

  private frame(dt: number): void {
    const v = this.volumeSetting();
    if (v <= 0) {
      if (this.me) this.stop();
      return;
    }
    if (!this.me) {
      this.ensure();
      return;
    }
    // The soundtrack setting changed: rebuild (next frame) with the other player.
    if (this.builtFor !== this.wanted()) {
      this.stop();
      return;
    }
    this.applyVolume();
    const g = this.game;
    const s = g.physics.state;
    const mode = g.mode;
    let countdownLeft: number | null = null;
    if (mode === 'riding' && g.inNetRace && !g.runStarted) {
      try {
        const rc = g.net.raceClock();
        if (Number.isFinite(rc) && rc < 0) countdownLeft = -rc;
      } catch {
        // no clock: no tension ramp
      }
    }
    // Spectating starts and stops (and its world loads) without a mode change.
    const spec = this.spectateZone();
    if (spec !== this.lastSpectate) {
      this.lastSpectate = spec;
      if (mode === 'menu') this.applyPiece();
    }
    const feed: MusicFeed = {
      speed: mode === 'riding' ? s.speed : 0,
      grounded: s.grounded,
      airTime: s.airTime,
      crashed: s.crashed,
      comboCount: g.runStats.comboCount,
      countdownLeft,
      fixedIntensity: spec ? 0.55 : mode === 'menu' ? 0.42 : mode === 'garage' ? 0.6 : mode === 'replay' ? 0.78 : null,
    };
    const now = this.now();
    // A crash that ends without a rewind event (the run restarted) still lets the music recover.
    if (this.wasCrashed && !s.crashed && mode === 'riding') {
      this.wasCrashed = false;
      this.me.recover(now);
    }
    this.me.update(now, dt, feed);
  }

  private onVisibility = (): void => {
    this.hidden = document.hidden;
    const me = this.me;
    if (!me) return;
    const now = this.now();
    if (this.hidden) {
      // A live race keeps its music (with a long look-ahead: hidden tabs run timers about once a
      // second); anything else fades out and stops scheduling until the tab is back.
      if (this.game.inNetRace && this.runPhase === 'play') {
        me.lookahead = 1.6;
      } else {
        me.suspend(now);
        this.stopTimer();
      }
    } else {
      me.lookahead = 0.2;
      me.resume(now);
      this.startTimer();
    }
  };
}

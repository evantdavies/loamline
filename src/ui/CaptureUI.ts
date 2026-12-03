/**
 * Photo mode and clip export: the small, always-loaded part.
 *
 * UIManager drops the buttons this class writes into the pause menu, the replay viewer and the
 * finish card; clicks on them come here through one delegated listener on the UI root. The heavy
 * parts (PhotoMode, ClipExport) are loaded with import() on first use.
 *
 * This class also watches the run for its best moment (biggest air, biggest banked combo, a crash),
 * so the finish card can offer "Save highlight" positioned on it.
 */
import './CaptureUI.css';
import type { GameEngine } from '../engine/GameEngine';
import type { EngineEvent } from '../engine/EngineEvents';
import type { ZoneId } from '../types';
import type { PhotoMode } from '../replay/PhotoMode';
import type { ClipExport } from '../replay/ClipExport';

export type HighlightKind = 'air' | 'combo' | 'crash';

export interface Highlight {
  kind: HighlightKind;
  zoneId: ZoneId;
  /** Run time (s) of the moment itself: the top of the jump, the landing that banked, the crash. */
  t: number;
  /** How good it is, to compare moments of different kinds. */
  rank: number;
  label: string;
}

/** Rank one moment. Exported for tests. A 2 m jump is about as good as a 1000-point combo. */
export function rankMoment(e: EngineEvent, runTime: number, zoneId: ZoneId): Highlight | null {
  if (e.type === 'landing') {
    const air = Number.isFinite(e.airHeight) ? Math.max(0, e.airHeight) : 0;
    const airTime = Number.isFinite(e.airTime) ? Math.max(0, e.airTime) : 0;
    const banked = Number.isFinite(e.banked) ? Math.max(0, e.banked) : 0;
    const airRank = air + airTime * 0.6;
    const comboRank = banked / 500;
    if (airRank < 0.6 && comboRank < 0.6) return null;
    if (comboRank > airRank) {
      return { kind: 'combo', zoneId, t: runTime, rank: comboRank, label: `+${Math.round(banked).toLocaleString()} combo` };
    }
    return { kind: 'air', zoneId, t: Math.max(0, runTime - airTime * 0.5), rank: airRank, label: `${air.toFixed(1)} m air` };
  }
  if (e.type === 'crash') return { kind: 'crash', zoneId, t: runTime, rank: 1.4, label: 'Crash' };
  return null;
}

/** The clip window around a moment: lead-in before it, a little after. */
export function highlightWindow(h: Highlight, t0: number, t1: number): { start: number; end: number; focus: number } {
  const before = h.kind === 'crash' ? 2.5 : h.kind === 'air' ? 3 : 4;
  const after = h.kind === 'crash' ? 2.5 : 2;
  let start = Math.max(t0, h.t - before);
  let end = Math.min(t1, h.t + after);
  if (end - start < 1) {
    start = Math.max(t0, end - 1);
    end = Math.min(t1, start + 1);
  }
  return { start, end, focus: Math.max(t0, Math.min(t1, h.t)) };
}

export class CaptureUI {
  private highlight: Highlight | null = null;
  /** Highlight of the run that just finished, with the replay it was saved in. */
  private finished: { h: Highlight; replayId: string } | null = null;
  private runActive = false;
  private layer: HTMLElement;
  private photo: PhotoMode | null = null;
  private clip: ClipExport | null = null;
  private loading = false;

  constructor(
    private engine: GameEngine,
    root: HTMLElement
  ) {
    this.layer = document.createElement('div');
    this.layer.id = 'll-capture';
    (root.parentElement ?? document.body).appendChild(this.layer);
    engine.events.on((e) => this.onEvent(e));
    root.addEventListener('click', (e) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-capture]');
      if (!el || el.hasAttribute('disabled')) return;
      e.preventDefault();
      void this.act(el.dataset.capture ?? '');
    });
  }

  // ---------------------------------------------------------------- buttons for UIManager
  /** Pause menu (solo run). */
  public pauseHtml(): string {
    if (this.engine.inNetRace) return '';
    return `<button class="btn" data-capture="photo">Photo Mode</button>`;
  }

  /** Under the race pause card: why there is no photo mode. */
  public raceNoteHtml(): string {
    if (!this.engine.inNetRace) return '';
    return `<div class="cap-race-note">Photo mode is off in a race: the race keeps running while you're paused. Watch the replay afterwards to take photos.</div>`;
  }

  /** Replay viewer buttons. */
  public replayHtml(): string {
    return `<span class="cap-replay-btns"><button class="pill-btn" data-capture="photo">Photo</button><button class="pill-btn" data-capture="clip">Export Clip</button></span>`;
  }

  /** Finish card: "Save highlight" when this run had a moment worth keeping. */
  public finishHtml(): string {
    // The finish card is drawn just before the engine's finish event: settle the highlight here too.
    if (!this.finished && this.runActive && this.engine.runStats.finished) this.settleFinish(this.engine.runStats.elapsedTime);
    const f = this.finished;
    if (!f || !this.findReplay(f.replayId)) return '';
    return `<button class="btn" data-capture="highlight" title="${esc(f.h.label)}">Save Highlight</button>`;
  }

  /** Test hook: the moment the finish card would open. */
  public get debugHighlight(): { current: Highlight | null; finished: { h: Highlight; replayId: string } | null } {
    return { current: this.highlight, finished: this.finished };
  }

  /** Test hook / programmatic entry. */
  public async act(what: string): Promise<void> {
    if (this.loading) return;
    try {
      if (what === 'photo') await this.openPhoto();
      else if (what === 'clip') await this.openClip();
      else if (what === 'highlight') await this.openHighlight();
    } catch (err) {
      console.error('capture', what, err);
      this.toast('Could not open: ' + (err instanceof Error ? err.message : String(err)));
    }
  }

  public get photoMode(): PhotoMode | null {
    return this.photo;
  }

  public get clipExport(): ClipExport | null {
    return this.clip;
  }

  // ---------------------------------------------------------------- opening
  private async openPhoto(startTime?: number): Promise<void> {
    const eng = this.engine;
    if (eng.inNetRace) return;
    const ok = (eng.mode === 'riding' && eng.paused) || eng.mode === 'replay';
    if (!ok || this.photo) return;
    this.clip?.close();
    this.loading = true;
    try {
      const { PhotoMode } = await import('../replay/PhotoMode');
      // The world may have moved on while the module loaded.
      if (!((eng.mode === 'riding' && eng.paused) || eng.mode === 'replay') || eng.inNetRace) return;
      this.photo = new PhotoMode(eng, this.layer, { startTime, onClose: () => (this.photo = null) });
    } finally {
      this.loading = false;
    }
  }

  private async openClip(preset?: { start: number; end: number; focus: number }): Promise<void> {
    const eng = this.engine;
    if (eng.mode !== 'replay' || this.clip || this.photo) return;
    this.loading = true;
    try {
      const { ClipExport } = await import('../replay/ClipExport');
      if (eng.mode !== 'replay') return;
      this.clip = new ClipExport(eng, this.layer, {
        preset,
        onClose: () => (this.clip = null),
        openPhoto: (t) => void this.openPhoto(t),
      });
    } finally {
      this.loading = false;
    }
  }

  private async openHighlight(): Promise<void> {
    const f = this.finished;
    const rep = f ? this.findReplay(f.replayId) : null;
    if (!f || !rep || rep.frames.length < 2) {
      this.toast('That replay is no longer saved.');
      return;
    }
    this.engine.startReplay(rep);
    const t0 = rep.frames[0].t;
    const t1 = rep.frames[rep.frames.length - 1].t;
    const win = highlightWindow(f.h, t0, t1);
    this.engine.replayTime = win.focus;
    await this.openClip(win);
  }

  private findReplay(id: string) {
    return this.engine.replays.find((r) => r.id === id) ?? null;
  }

  // ---------------------------------------------------------------- run watching
  private onEvent(e: EngineEvent): void {
    const eng = this.engine;
    if (e.type === 'run_begin') {
      this.highlight = null;
      this.finished = null;
      this.runActive = !e.race;
      return;
    }
    if (e.type === 'mode' && e.mode !== 'riding') this.runActive = false;
    if (!this.runActive) return;
    if (e.type === 'finish') {
      if (!this.finished && !e.race) this.settleFinish(e.stats.elapsedTime);
      this.runActive = false;
      return;
    }
    if (!eng.runStarted) return;
    const m = rankMoment(e, eng.runStats.elapsedTime, eng.currentZoneId);
    if (m && (!this.highlight || m.rank > this.highlight.rank)) this.highlight = m;
  }

  /** Tie the run's best moment to the replay the engine saved at the finish. */
  private settleFinish(runTime: number): void {
    const rep = this.engine.replays[0];
    const h = this.highlight;
    if (!h || !rep || rep.zoneId !== h.zoneId || Math.abs(rep.duration - runTime) > 0.25) return;
    const frames = rep.frames;
    if (frames.length < 2 || h.t < frames[0].t - 0.5 || h.t > frames[frames.length - 1].t + 0.5) return;
    this.finished = { h, replayId: rep.id };
  }

  private toast(msg: string): void {
    const el = document.createElement('div');
    el.className = 'cap-toast';
    el.textContent = msg;
    this.layer.appendChild(el);
    window.setTimeout(() => el.remove(), 3500);
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

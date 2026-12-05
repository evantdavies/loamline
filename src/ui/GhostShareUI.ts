/**
 * Shareable ghosts: open a ghost link (challenge card), race the rival (HUD gap readout, finish
 * comparison), send runs as links (finish screen, trail cards) and manage received rivals.
 *
 * UIManager calls in through a handful of one-line hooks (hudHtml / patchHud / finishHtml /
 * zoneCardHtml / bind / checkLink). Everything else lives here, and the overlays (challenge card,
 * share sheet, messages) are drawn in this class's own layer so menu re-renders never wipe them.
 *
 * Every piece of text that came from a link is escaped before it reaches HTML.
 */
import './ghostshare.css';
import { getBikeById } from '../data/bikes';
import { getZoneMeta } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import { annotateOwnGhost, configureGhostStore, loadOwnGhost, pruneGenGhosts } from '../engine/Ghost';
import { saveProfile } from '../data/storage';
import { genState } from './trailsStore';
import { knownSignature, trailSignature } from '../share/trailSig';
import type { SharedRun } from '../share/codec';
import { resampleFrames } from '../share/frames';
import { ghostCodeFromHash, ghostUrl, initialGhostCode, roomInvitePresent, stripGhostFromUrl } from '../share/link';
import { sanitizeName } from '../share/names';
import { addRival, getRival, listRivals, removeRival, RivalEntry, rivalId, selectedRival, selectRival } from '../share/rivals';
import { STANDARD_CODE, shortCondition } from '../world/Conditions';
import { clearSessionCondition, homeCondition, setSessionCondition } from './conditionsStore';
import { conditionNoteHtml } from './ConditionsUI';
import { RivalRace, staleRivalText } from '../share/RivalRace';
import { DIFFICULTY_LABEL, levelsCoveredBy, type Difficulty } from '../physics/Difficulty';
import { levelTables } from '../data/levelRecords';
import { clearSessionLevel, dropLevelSplits, selectedLevel, setSessionLevel } from './levelsStore';
import { levelNoteHtml, levelTagHtml } from './LevelsUI';
import type { ReplayFrame, RunStats, ZoneId } from '../types';

const SHARE_LINE = 'Race my ghost in Loamline.';
const HONEST = 'Ghost links are not verified: anyone can edit one, so treat times as friendly, not official.';

export interface GhostShareHost {
  render: () => void;
  /** Start a solo run the way the trail list does (first-run briefing included). */
  startZone: (zoneId: ZoneId) => void;
}

type Overlay =
  | { kind: 'challenge'; run: SharedRun; code: string; stored: boolean }
  | { kind: 'message'; title: string; text: string }
  | { kind: 'share'; run: SharedRun; heading: string; code: string | null; status: string; failed: boolean };

export function esc(s: unknown): string {
  return String(s).replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function fmtTime(sec: number): string {
  const cs = Math.max(0, Math.round(sec * 100));
  const m = Math.floor(cs / 6000);
  const r = cs - m * 6000;
  const s = Math.floor(r / 100);
  return `${m}:${s < 10 ? '0' : ''}${s}.${String(r % 100).padStart(2, '0')}`;
}

const gapText = (g: number): string => `${Math.abs(g).toFixed(2)} s`;

export class GhostShareUI {
  public readonly race: RivalRace;
  private layer: HTMLElement;
  private overlay: Overlay | null = null;
  private lastRun: SharedRun | null = null;
  private hudAt = 0;
  private hudHtmlCache = '';
  private hudEl: HTMLElement | null = null;
  private encodeSeq = 0;
  private pendingCode: string | null = null;
  private cache: { at: number; rivals: RivalEntry[]; own: Map<string, number>; level?: Difficulty } | null = null;

  constructor(
    private engine: GameEngine,
    private host: GhostShareHost
  ) {
    this.layer = document.createElement('div');
    this.layer.className = 'gs-layer';
    (document.getElementById('game-root') ?? document.body).appendChild(this.layer);
    this.race = new RivalRace(engine, {
      message: (t) => this.showMessage('Rival ghost', t),
      changed: () => {
        this.cache = null;
      },
    });
    engine.events.on((e) => {
      if (e.type === 'finish' && !e.race) this.onFinish(e.stats, e.newRecord);
      else if (e.type === 'mode' && e.mode === 'menu' && this.pendingCode) {
        const code = this.pendingCode;
        this.pendingCode = null;
        void this.openCode(code);
      }
    });
    // Own-best ghosts: tag each with the layout it was recorded on, drop ones from another layout,
    // and keep generated-trail ghosts only for the trails whose records the profile keeps.
    configureGhostStore({
      signature: (z) => {
        const w = engine.world;
        return w && w.zoneId === z ? trailSignature(w) || null : null;
      },
      keepGen: () => genState(engine.profile).recent,
      onStale: (z, level) => {
        // The best time stays (still a time to beat); split times from the old layout would
        // compare against gates that moved, so they go with the ghost (of that rider level).
        if (dropLevelSplits(engine.profile, z, level)) saveProfile(engine.profile);
        this.cache = null;
      },
    });
    try {
      pruneGenGhosts();
    } catch {
      // storage unavailable: nothing to prune
    }
    window.addEventListener('hashchange', () => this.onHashChange());
    // Capture phase, so Esc closes the card instead of also pausing the ride underneath.
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.overlay) {
          e.stopImmediatePropagation();
          this.close();
        }
      },
      { capture: true }
    );
  }

  // ==================== links ====================

  /** Start-up: open a ghost link if the page came with one (a room invite outranks it). */
  public checkLink(): void {
    const code = initialGhostCode();
    if (code === null) return;
    if (roomInvitePresent()) {
      stripGhostFromUrl(false);
      return;
    }
    // The trail link (which a ghost outranks) is only cleared once the ghost has opened: a broken
    // ghost link leaves it in the address, so a reload still opens the trail.
    stripGhostFromUrl(false);
    void this.openCode(code);
  }

  /** A ghost link pasted into this tab's address bar. */
  private onHashChange(): void {
    const code = ghostCodeFromHash(window.location.hash);
    if (code === null) return;
    stripGhostFromUrl(false);
    if (this.engine.net.state.status !== 'idle') {
      this.showMessage('Ghost link', 'Leave the multiplayer room first, then open the link again to race this ghost.');
      return;
    }
    if (this.engine.mode === 'riding' || this.engine.mode === 'replay') {
      this.pendingCode = code;
      return;
    }
    void this.openCode(code);
  }

  private async openCode(code: string): Promise<void> {
    let res;
    try {
      const { decodeRun } = await import('../share/codec');
      res = await decodeRun(code);
    } catch {
      res = { ok: false as const, error: 'This ghost link could not be read.', reason: 'load' };
    }
    if (!res.ok) {
      this.showMessage("Can't open that ghost", `${res.error} The game carries on as normal.`);
      return;
    }
    const run = res.run;
    const known = knownSignature(run.zoneId);
    if (!run.sig || (known !== undefined && known !== run.sig)) {
      this.showMessage('Ghost challenge', staleRivalText(run.name, getZoneMeta(run.zoneId).name));
      return;
    }
    const { stored } = addRival({ zoneId: run.zoneId, name: run.name, time: run.time, bikeId: run.bikeId, date: run.date, code, ...(run.cond && run.cond !== STANDARD_CODE ? { cond: run.cond } : {}), ...(run.level && run.level !== 'easy' ? { level: run.level } : {}) }, true);
    setSessionCondition(run.zoneId, run.cond ?? STANDARD_CODE); // opening the link sets its condition
    setSessionLevel(run.zoneId, run.level ?? 'easy'); // and its rider level
    this.cache = null;
    stripGhostFromUrl(true);
    this.overlay = { kind: 'challenge', run, code, stored };
    this.renderOverlay();
    if (this.engine.mode === 'menu') this.host.render();
  }

  /**
   * Race a ghost from a world board (src/ui/WorldBoardUI.ts): the same as opening its link and
   * pressing Ride. It is saved as a rival on its trail (in its condition and at its level), then
   * that trail starts. Resolves to a sentence for the player when it cannot, else null.
   */
  public async raceCode(code: string): Promise<string | null> {
    if (this.engine.net.state.status !== 'idle') return 'Leave the multiplayer room first.';
    let res;
    try {
      const { decodeRun } = await import('../share/codec');
      res = await decodeRun(code);
    } catch {
      res = { ok: false as const, error: 'This ghost could not be read.', reason: 'load' };
    }
    if (!res.ok) return res.error;
    const run = res.run;
    const known = knownSignature(run.zoneId);
    if (!run.sig || (known !== undefined && known !== run.sig)) return staleRivalText(run.name, getZoneMeta(run.zoneId).name);
    addRival({ zoneId: run.zoneId, name: run.name, time: run.time, bikeId: run.bikeId, date: run.date, code, ...(run.cond && run.cond !== STANDARD_CODE ? { cond: run.cond } : {}), ...(run.level && run.level !== 'easy' ? { level: run.level } : {}) }, true);
    this.cache = null;
    this.ride(run, code);
    return null;
  }

  // ==================== finish ====================

  private onFinish(stats: RunStats, newRecord: boolean): void {
    let frames: ReplayFrame[] = [];
    try {
      frames = this.engine.getRunFrames();
    } catch {
      frames = [];
    }
    const id = this.engine.getRiderIdentity();
    const f = resampleFrames(frames, 10, stats.finishTime);
    const w = this.engine.world;
    const sig = w && w.zoneId === stats.zoneId ? trailSignature(w) : '';
    const ok = f.length >= 14 && stats.finishTime >= 1;
    this.lastRun = ok
      ? {
          zoneId: stats.zoneId,
          sig,
          time: Math.round(stats.finishTime * 100) / 100,
          score: Math.round(stats.score),
          name: id.name,
          bikeId: id.bikeId,
          upgrades: { ...id.upgrades },
          livery: { ...id.livery },
          date: Date.now(),
          hz: 10,
          f,
          cond: this.engine.condition,
          ...(this.engine.difficulty !== 'easy' ? { level: this.engine.difficulty } : {}),
        }
      : null;
    // Also when this run became the stored ghost without being a record (annotate checks the time matches).
    // A run counts for its rider level and every easier one, so it may be the ghost at several.
    if ((newRecord || ok) && this.engine.conditionHome) {
      for (const lv of levelsCoveredBy(this.engine.difficulty)) {
        annotateOwnGhost(stats.zoneId, stats.finishTime, {
          name: id.name,
          bikeId: id.bikeId,
          upgrades: { ...id.upgrades },
          livery: { ...id.livery },
          score: Math.round(stats.score),
          date: Date.now(),
        }, sig || undefined, lv);
      }
      this.cache = null;
    }
  }

  /** Rival verdict, split gaps and the share button for the solo finish card. */
  public finishHtml(stats: RunStats): string {
    if (this.engine.net.state.status !== 'idle') return '';
    const cmp = this.race.finishGap(stats.zoneId, stats.finishTime);
    let verdict = '';
    let splits = '';
    if (cmp) {
      const name = esc(cmp.name);
      const g = cmp.gap;
      const text = g < 0 ? `You beat ${name} by ${gapText(g)}` : g > 0 ? `${gapText(g)} behind ${name}` : `Dead heat with ${name}`;
      verdict = `<div class="gs-verdict ${g < 0 ? 'win' : g > 0 ? 'lose' : ''}"><i class="gs-dot"></i><span>${text}</span></div>`;
      splits = this.race.splits.length
        ? `<div class="gs-splits">${this.race.splits
            .map((s) => `<span class="${s.gap <= 0 ? 'ahead' : 'behind'}">${esc(s.label)} <b>${s.gap <= 0 ? '−' : '+'}${Math.abs(s.gap).toFixed(2)}</b></span>`)
            .join('')}</div>`
        : '';
    }
    return `
      <div class="gs-fin">
        <div class="gs-fin-main">
          ${verdict || '<span class="gs-fin-note">Challenge a friend: the link carries this whole run.</span>'}${splits}
        </div>
        <button class="btn gs-send" data-gs="share-run">${cmp ? 'Send it back' : 'Share this run'}</button>
      </div>`;
  }

  // ==================== HUD ====================

  public hudHtml(): string {
    if (this.engine.net.state.status !== 'idle') return '';
    return '<div class="gs-hud" id="gs-hud" aria-live="off"></div>';
  }

  /** Called with every HUD patch; redraws the rival readout a few times a second. */
  public patchHud(root: HTMLElement): void {
    const now = performance.now();
    if (now - this.hudAt < 200) return;
    this.hudAt = now;
    const el = root.querySelector<HTMLElement>('#gs-hud');
    if (!el) return;
    let html = '';
    const r = this.race.rival;
    if (this.race.active && r && !this.engine.runStats.finished) {
      const name = `<span class="gs-hud-name">${esc(r.run.name)}</span>`;
      const ls = this.race.lastSplit;
      if (ls && now - ls.at < 3500) {
        const g = ls.split.gap;
        html = `<i class="gs-dot"></i><span class="gs-hud-lbl">${esc(ls.split.label)}</span><b class="${g <= 0 ? 'ahead' : 'behind'}">${g <= 0 ? '−' : '+'}${Math.abs(g).toFixed(2)}</b>${name}`;
      } else {
        const g = this.race.liveGap();
        html =
          g === null
            ? `<i class="gs-dot"></i>${name}<span class="gs-hud-lbl">${fmtTime(r.run.time)}</span>`
            : `<i class="gs-dot"></i>${name}<b class="${g <= 0 ? 'ahead' : 'behind'}">${gapText(g)} ${g <= 0 ? 'ahead' : 'behind'}</b>`;
      }
    }
    if (html !== this.hudHtmlCache || el !== this.hudEl) {
      this.hudHtmlCache = html;
      this.hudEl = el;
      el.innerHTML = html;
    }
  }

  // ==================== trail cards ====================

  private data(): { rivals: RivalEntry[]; own: Map<string, number>; level?: Difficulty } {
    const now = performance.now();
    const level = selectedLevel(this.engine.profile);
    if (!this.cache || now - this.cache.at > 1000 || this.cache.level !== level) {
      if (this.engine.world) trailSignature(this.engine.world); // remember the built trail's layout
      const own = new Map<string, number>();
      // "Share my best" shares the selected rider level's ghost.
      for (const zid of Object.keys(levelTables(this.engine.profile, level)?.bestTimes ?? {})) {
        const g = loadOwnGhost(zid as ZoneId, level);
        // Only a ghost known to match the trail's layout can be shared.
        const known = knownSignature(zid);
        if (g && g.sig && (known === undefined || known === g.sig)) own.set(zid, g.time);
      }
      this.cache = { at: now, rivals: listRivals(), own, level };
    }
    return this.cache;
  }

  /** Rivals (pick / delete) and "Share my best" for one trail card. Empty when there is nothing. */
  public zoneCardHtml(zoneId: ZoneId): string {
    if (this.engine.net.state.status !== 'idle') return '';
    const d = this.data();
    const rivals = d.rivals.filter((r) => r.zoneId === zoneId);
    const own = d.own.has(zoneId);
    if (!own && !rivals.length) return '';
    const sel = selectedRival(zoneId);
    const z = esc(zoneId);
    const chips = rivals
      .map((r) => {
        const on = sel?.id === r.id;
        return `<span class="gs-chip${on ? ' on' : ''}"><button class="gs-chip-main" data-gs="sel" data-zone="${z}" data-id="${esc(r.id)}" aria-pressed="${on}" title="Race ${esc(r.name)}'s ghost (not verified)"><i class="gs-dot"></i>${esc(r.name)} <b>${fmtTime(r.time)}</b>${r.cond ? ` <em class="cond-chip-tag">${esc(shortCondition(r.cond))}</em>` : ''}${levelTagHtml(r.level)}</button><button class="gs-chip-x" data-gs="del" data-id="${esc(r.id)}" aria-label="Remove ${esc(r.name)}'s ghost" title="Remove">×</button></span>`;
      })
      .join('');
    const none = rivals.length
      ? `<span class="gs-chip${sel ? '' : ' on'}"><button class="gs-chip-main" data-gs="sel" data-zone="${z}" data-id="" aria-pressed="${!sel}">No rival</button></span>`
      : '';
    return `
      <div class="gs-card">
        ${rivals.length ? `<div class="gs-card-row"><span class="gs-card-lbl">Rivals</span>${none}${chips}</div>` : ''}
        ${own ? `<div class="gs-card-row"><button class="gs-share-best" data-gs="share-best" data-zone="${z}">Share my best (${fmtTime(d.own.get(zoneId)!)}${d.level && d.level !== 'easy' ? `, ${DIFFICULTY_LABEL[d.level]}` : ''}) →</button></div>` : ''}
      </div>`;
  }

  /** Bind this class's buttons inside freshly rendered UIManager markup. */
  public bind(root: HTMLElement): void {
    root.querySelectorAll<HTMLElement>('.gs-card').forEach((el) => el.addEventListener('click', (e) => e.stopPropagation()));
    root.querySelectorAll<HTMLElement>('[data-gs]').forEach((el) =>
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.act(el.dataset.gs ?? '', el.dataset);
      })
    );
  }

  private act(kind: string, ds: DOMStringMap): void {
    if (kind === 'sel' && ds.zone) {
      selectRival(ds.zone, ds.id || null);
      const picked = ds.id ? getRival(ds.id) : null;
      if (picked) {
        setSessionCondition(ds.zone as ZoneId, picked.cond ?? STANDARD_CODE); // race it in its own condition
        setSessionLevel(ds.zone as ZoneId, picked.level ?? 'easy'); // and at its own rider level
      } else {
        clearSessionCondition(ds.zone as ZoneId); // no rival: back to the condition picked for this trail
        clearSessionLevel(ds.zone as ZoneId);
      }
      this.cache = null;
      this.host.render();
    } else if (kind === 'del' && ds.id) {
      const gone = getRival(ds.id);
      removeRival(ds.id);
      // A rival's condition must not outlive the rival.
      if (gone && !selectedRival(gone.zoneId)) {
        clearSessionCondition(gone.zoneId as ZoneId);
        clearSessionLevel(gone.zoneId as ZoneId);
      }
      this.cache = null;
      this.host.render();
    } else if (kind === 'share-best' && ds.zone) {
      const run = this.bestRun(ds.zone as ZoneId);
      if (run) this.openShare(run, 'Share your best run');
      else this.showMessage('Share my best', 'Your best-run ghost on this trail could not be found. Ride it again to make a new one.');
    } else if (kind === 'share-run') {
      if (this.lastRun) this.openShare(this.lastRun, this.race.finishGap(this.lastRun.zoneId, this.lastRun.time) ? 'Send it back' : 'Share this run');
      else this.showMessage('Share this run', 'This run was too short to share.');
    }
  }

  private bestRun(zoneId: ZoneId): SharedRun | null {
    const level = selectedLevel(this.engine.profile);
    const g = loadOwnGhost(zoneId, level);
    if (!g || !g.sig) return null;
    const known = knownSignature(zoneId);
    if (known !== undefined && known !== g.sig) return null;
    const id = this.engine.getRiderIdentity();
    const m = g.meta;
    const bikeOk = m && typeof m.bikeId === 'string' && m.upgrades && m.livery;
    return {
      zoneId,
      sig: g.sig,
      time: Math.round(g.time * 100) / 100,
      score: Math.round(Number(m?.score) || levelTables(this.engine.profile, level)?.bestScores[zoneId] || 0),
      name: id.name,
      bikeId: bikeOk ? m!.bikeId : id.bikeId,
      upgrades: bikeOk ? { ...m!.upgrades } : { ...id.upgrades },
      livery: bikeOk ? { ...m!.livery } : { ...id.livery },
      date: Number.isFinite(m?.date) ? m!.date : Date.now(),
      hz: g.hz ?? 10,
      f: g.f,
      cond: homeCondition(zoneId),
      ...(level !== 'easy' ? { level } : {}),
    };
  }

  // ==================== overlays ====================

  private showMessage(title: string, text: string): void {
    this.overlay = { kind: 'message', title, text };
    this.renderOverlay();
  }

  private close(): void {
    this.overlay = null;
    this.encodeSeq++;
    this.renderOverlay();
  }

  private openShare(run: SharedRun, heading: string): void {
    this.overlay = { kind: 'share', run: { ...run, name: this.engine.getPlayerName() }, heading, code: null, status: '', failed: false };
    this.renderOverlay();
    void this.encodeShare();
  }

  private async encodeShare(): Promise<void> {
    const ov = this.overlay;
    if (!ov || ov.kind !== 'share') return;
    const seq = ++this.encodeSeq;
    let code: string | null = null;
    try {
      const { encodeRun } = await import('../share/codec');
      code = await encodeRun(ov.run);
    } catch {
      code = null;
    }
    if (seq !== this.encodeSeq || this.overlay !== ov) return;
    ov.code = code;
    ov.failed = !code;
    ov.status = code ? '' : 'This run could not be packed into a link.';
    this.updateShareBits();
  }

  private updateShareBits(): void {
    const ov = this.overlay;
    if (!ov || ov.kind !== 'share') return;
    const box = this.layer.querySelector<HTMLTextAreaElement>('#gs-linkbox');
    const btn = this.layer.querySelector<HTMLButtonElement>('[data-gso="share"]');
    const status = this.layer.querySelector<HTMLElement>('#gs-status');
    const url = ov.code ? ghostUrl(ov.code) : '';
    if (box) box.value = url;
    if (btn) btn.disabled = !ov.code;
    if (status) status.textContent = ov.status || (ov.code ? `Link ready · ${url.length.toLocaleString()} characters` : 'Packing your run…');
  }

  private useNativeShare(): boolean {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    let coarse = false;
    try {
      coarse = window.matchMedia('(pointer: coarse)').matches;
    } catch {
      coarse = false;
    }
    return coarse && typeof nav.share === 'function';
  }

  private setStatus(text: string): void {
    const ov = this.overlay;
    if (ov && ov.kind === 'share') ov.status = text;
    this.updateShareBits();
  }

  private doShare(): void {
    const ov = this.overlay;
    if (!ov || ov.kind !== 'share' || !ov.code) return;
    const url = ghostUrl(ov.code);
    if (this.useNativeShare()) {
      navigator
        .share({ title: 'Loamline', text: SHARE_LINE, url })
        .then(() => this.setStatus('Sent. Now wait for their reply link.'))
        .catch((err: unknown) => {
          if ((err as { name?: string } | null)?.name === 'AbortError') return;
          this.copy(url);
        });
      return;
    }
    this.copy(url);
  }

  private copy(url: string): void {
    const fallback = (): void => {
      const box = this.layer.querySelector<HTMLTextAreaElement>('#gs-linkbox');
      let ok = false;
      if (box) {
        box.focus();
        box.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
      }
      this.setStatus(ok ? 'Link copied. Paste it to a friend.' : 'Copy the link from the box below.');
    };
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(url).then(() => this.setStatus('Link copied. Paste it to a friend.'), fallback);
        return;
      }
    } catch {
      // fall through
    }
    fallback();
  }

  private renderOverlay(): void {
    const ov = this.overlay;
    if (!ov) {
      this.layer.innerHTML = '';
      return;
    }
    let inner = '';
    if (ov.kind === 'message') {
      inner = `
        <div class="panel-header"><div><div class="panel-eyebrow">GHOST LINK</div><h2>${esc(ov.title)}</h2></div></div>
        <div class="panel-body gs-body">
          <p class="gs-text">${esc(ov.text)}</p>
          <div class="gs-actions"><button class="btn lime" data-gso="close">OK</button></div>
        </div>`;
    } else if (ov.kind === 'challenge') {
      const r = ov.run;
      const meta = getZoneMeta(r.zoneId);
      const bike = getBikeById(r.bikeId);
      const best = levelTables(this.engine.profile, r.level ?? 'easy')?.bestTimes[r.zoneId];
      const when = new Date(r.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      inner = `
        <div class="gs-chal-head" style="--zone:${esc(meta.accent)}">
          <div class="panel-eyebrow">GHOST CHALLENGE</div>
          <h2 class="gs-chal-title"><span class="gs-name">${esc(r.name)}</span> rode ${esc(meta.name)} in <span class="gs-time">${fmtTime(r.time)}</span>. Can you beat it?</h2>
        </div>
        <div class="panel-body gs-body">
          <div class="gs-facts">
            <div><span>Bike</span><strong>${esc(bike.name)}</strong></div>
            <div><span>Score</span><strong>${Math.round(r.score).toLocaleString()}</strong></div>
            <div><span>Ridden</span><strong>${esc(when)}</strong></div>
            <div><span>Your best</span><strong>${best !== undefined ? fmtTime(best) : '—'}</strong></div>
          </div>
          ${conditionNoteHtml(r.cond)}
          ${levelNoteHtml(r.level)}
          <p class="gs-note">Their ghost rides beside yours, with a live gap. ${ov.stored ? `Saved to your rivals on ${esc(meta.name)}.` : 'Storage is full, so this ghost is kept for this visit only.'}</p>
          <p class="gs-note dim">${esc(HONEST)}</p>
          <div class="gs-actions">
            <button class="btn" data-gso="close">Not now</button>
            <button class="btn lime" data-gso="ride">Ride →</button>
          </div>
        </div>`;
    } else {
      const meta = getZoneMeta(ov.run.zoneId);
      const bike = getBikeById(ov.run.bikeId);
      const native = this.useNativeShare();
      inner = `
        <div class="panel-header">
          <div><div class="panel-eyebrow">GHOST LINK</div><h2>${esc(ov.heading)}</h2></div>
          <button class="btn ghost-close" data-gso="close">Close</button>
        </div>
        <div class="panel-body gs-body">
          <p class="gs-lead"><b>${esc(meta.name)}</b> · <span class="gs-time">${fmtTime(ov.run.time)}</span> · ${esc(bike.name)}${levelTagHtml(ov.run.level)}</p>
          <label class="gs-field"><span>Name on the ghost</span><input id="gs-name" type="text" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(ov.run.name)}" /></label>
          <div class="gs-actions left"><button class="btn lime" data-gso="share" disabled>${native ? 'Share link' : 'Copy link'}</button></div>
          <div class="gs-status" id="gs-status" aria-live="polite"></div>
          <textarea class="gs-linkbox" id="gs-linkbox" readonly rows="3" aria-label="Ghost link"></textarea>
          <p class="gs-note dim">The link carries the whole run, so it works with no server and no account. ${esc(HONEST)}</p>
        </div>`;
    }
    this.layer.innerHTML = `<div class="panel-backdrop pointer-auto gs-backdrop"><div class="panel-window gs-window" role="dialog" aria-modal="true">${inner}</div></div>`;

    const backdrop = this.layer.querySelector<HTMLElement>('.gs-backdrop');
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop && ov.kind !== 'challenge') this.close();
    });
    this.layer.querySelectorAll<HTMLElement>('[data-gso]').forEach((el) =>
      el.addEventListener('click', () => {
        const a = el.dataset.gso;
        if (a === 'close') this.close();
        else if (a === 'share') this.doShare();
        else if (a === 'ride' && ov.kind === 'challenge') this.ride(ov.run, ov.code);
      })
    );
    const name = this.layer.querySelector<HTMLInputElement>('#gs-name');
    if (name && ov.kind === 'share') {
      let t = 0;
      name.addEventListener('input', () => {
        window.clearTimeout(t);
        t = window.setTimeout(() => {
          const clean = sanitizeName(name.value);
          if (!clean || clean === ov.run.name) return;
          ov.run = { ...ov.run, name: clean };
          this.engine.setPlayerName(clean);
          ov.code = null;
          this.updateShareBits();
          void this.encodeShare();
        }, 300);
      });
      name.addEventListener('keydown', (e) => e.stopPropagation());
    }
    if (ov.kind === 'share') this.updateShareBits();
    this.layer.querySelector<HTMLElement>('.btn.lime')?.setAttribute('data-fnav-default', '');
  }

  private ride(run: SharedRun, code: string): void {
    if (this.engine.net.state.status !== 'idle') {
      this.showMessage('Ghost challenge', 'Leave the multiplayer room first. The ghost is saved on the trail card.');
      return;
    }
    this.close();
    // Make sure this rival is the one raced (the list may have changed since the card opened).
    selectRival(run.zoneId, rivalId(code));
    setSessionCondition(run.zoneId, run.cond ?? STANDARD_CODE);
    setSessionLevel(run.zoneId, run.level ?? 'easy');
    this.host.startZone(run.zoneId);
  }
}

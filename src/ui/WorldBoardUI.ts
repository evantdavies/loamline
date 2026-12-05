/**
 * World boards in the game: the world row on the solo finish card, the world-record line on trail
 * cards, the board panel (level tabs, top 20, Race a ghost), the posting setting, and the pending
 * queue's triggers (start-up, `online`, after a finish).
 *
 * UIManager calls in through a few one-line hooks. The board panel is drawn in this class's own
 * layer, so menu re-renders never wipe it; the finish row and the card lines are patched in place
 * when an answer arrives, so a slow server never redraws the screen under the player. Clicks are
 * handled by one capture-phase listener on the document (a card's own "ride" click never sees
 * them). Every piece of text from the server is cleaned in src/online/worldBoard.ts and escaped
 * here. With no relay configured the whole feature is hidden.
 */
import './worldboard.css';
import { getBikeById, BIKES } from '../data/bikes';
import { getBikeLivery } from '../data/storage';
import { getZoneMeta } from '../data/zones';
import type { GameEngine } from '../engine/GameEngine';
import { DIFFICULTY_LABEL, cleanDifficulty } from '../physics/Difficulty';
import { sanitizeName } from '../share/names';
import { knownSignature } from '../share/trailSig';
import { describeCondition, isStandardCode } from '../world/Conditions';
import { getZoneDesign } from '../world/Zones';
import { nameAllowed } from '../verify/names';
import { BOARD_LEVELS, RULES_HASH, boardCondition, trailBoardReason, type BoardLevel, type WorldRun } from '../verify/rules';
import { makeItem, outcomeOf, PendingQueue, type PendingItem } from '../online/pending';
import {
  fmtCs,
  liveryHex,
  loadPlayerId,
  pageBase,
  WorldBoardClient,
  type BoardOk,
  type BoardQuery,
  type LbError,
  type RecordsOk,
  type SubmitOk,
} from '../online/worldBoard';
import { selectedLevel } from './levelsStore';
import type { ZoneId } from '../types';

export interface WorldBoardHost {
  /** Race a ghost-link code on its trail (GhostShareUI.raceCode). Resolves to an error text, or null once the ride starts. */
  race(code: string): Promise<string | null>;
}

type Row =
  | { kind: 'ineligible'; reason: string }
  | { kind: 'off' }
  | { kind: 'name'; error: string; value: string }
  | { kind: 'posting' }
  | { kind: 'posted'; res: SubmitOk; serverCs: number | null }
  | { kind: 'queued'; text: string }
  | { kind: 'failed'; text: string };

interface FinishState {
  run: WorldRun;
  item: PendingItem | null;
  row: Row;
}

type PanelState =
  | { phase: 'loading' }
  | { phase: 'ready'; data: BoardOk }
  | { phase: 'error'; err: LbError };

interface Panel {
  zoneId: string;
  level: BoardLevel;
  state: PanelState;
  /** Entry whose ghost is being fetched. */
  racing: string | null;
  note: string;
  seq: number;
}

/** A name the game made up ("Rider 4821"): the player is asked once before the first post. */
const DEFAULT_NAME = /^Rider \d{4}$/;
const NAMED_KEY = 'loamline_lb_named';
/** After a failed records fetch, the trail list waits this long before asking again. */
const RECORDS_RETRY_MS = 30_000;

function esc(s: unknown): string {
  return String(s).replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** "5 Dec", or "5 Dec 2025" outside this year (UTC, as the server dates entries). */
function dayLabel(day: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const sameYear = d.getUTCFullYear() === new Date().getUTCFullYear();
  try {
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }), timeZone: 'UTC' });
  } catch {
    return day;
  }
}

const sigMemo = new Map<string, string>();

/**
 * Layout signature of a trail: the built one's if it was built this visit, else from its script
 * (a few milliseconds; the same function the world builder runs, without the terrain).
 */
export function boardSig(zoneId: string): string {
  const known = knownSignature(zoneId);
  if (known) return known;
  let sig = sigMemo.get(zoneId);
  if (sig === undefined) {
    try {
      sig = String(getZoneDesign(zoneId as ZoneId).build().signature());
    } catch {
      sig = '';
    }
    sigMemo.set(zoneId, sig);
  }
  return sig;
}

const condMemo = new Map<string, string>();

/** A trail's board condition (memoised: for a trail of the day it compiles the trail). */
function condOf(zoneId: string): string {
  let c = condMemo.get(zoneId);
  if (c === undefined) {
    c = boardCondition(zoneId);
    if (condMemo.size > 32) condMemo.clear();
    condMemo.set(zoneId, c);
  }
  return c;
}

/** True when the trail has a world board (today, for a trail of the day). */
export function hasBoard(zoneId: string): boolean {
  return trailBoardReason(zoneId, condOf(zoneId)) === null;
}

/** The board a trail has (at `level`), or null when it has none. */
export function boardOf(zoneId: string, level: BoardLevel): BoardQuery | null {
  const cond = condOf(zoneId);
  if (trailBoardReason(zoneId, cond) !== null) return null;
  const sig = boardSig(zoneId);
  return sig ? { zone: zoneId, sig, cond, level } : null;
}

export class WorldBoardUI {
  public readonly client: WorldBoardClient;
  public readonly queue: PendingQueue;
  private fin: FinishState | null = null;
  private panel: Panel | null = null;
  private layer: HTMLElement;
  private recordsSeq = 0;
  private recordsFail: { level: BoardLevel; at: number; err: LbError } | null = null;
  /** The relay answered that it has no boards (404, e.g. a LAN host without them): hide them for this visit. */
  private serverOff = false;

  constructor(
    private engine: GameEngine,
    private host: WorldBoardHost
  ) {
    const store = storage();
    let player = '';
    const random = typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function' ? (b: Uint8Array) => void crypto.getRandomValues(b) : null;
    this.client = new WorldBoardClient({
      base: pageBase(),
      player: () => (player ||= loadPlayerId(store, random)),
      online: () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
    });
    this.queue = new PendingQueue({
      client: this.client,
      store,
      rules: RULES_HASH,
      identity: () => (this.nameProblem() ? null : { name: this.name() }),
      enabled: () => this.posting,
    });
    this.layer = document.createElement('div');
    this.layer.className = 'wb-layer';
    (document.getElementById('game-root') ?? document.body).appendChild(this.layer);

    if (!this.enabled) return;
    document.addEventListener('click', this.onClick, true);
    // Capture phase, so Esc closes the panel instead of also pausing or leaving the screen beneath.
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.panel) {
          e.stopImmediatePropagation();
          this.closePanel();
        }
      },
      { capture: true }
    );
    window.addEventListener('online', () => void this.flush());
    engine.events.on((e) => {
      if (e.type === 'run_begin') this.fin = null;
      // The engine may hand the proof out after the results card was drawn: pick it up then.
      else if (e.type === 'finish' && !e.race && !this.fin && this.inSolo()) this.takeRun(true);
    });
    // Start-up: anything left from last time (after the first trail has had time to build).
    if (this.queue.list().length) window.setTimeout(() => void this.flush(), 2500);
    // Test hook (like window.loamlineNav): the build's rules hash and the queue.
    (window as unknown as { loamlineBoards?: unknown }).loamlineBoards = {
      rules: RULES_HASH,
      base: this.client.base,
      pending: () => this.queue.list().map(({ b64, ...rest }) => ({ ...rest, bytes: Math.floor((b64.length * 3) / 4) })),
      flush: () => this.flush(),
      open: (zoneId: string, level?: BoardLevel) => this.openPanel(zoneId, level),
    };
  }

  /** False with no relay configured (or one without boards): everything here draws nothing. */
  public get enabled(): boolean {
    return this.client.enabled && !this.serverOff;
  }

  /** Note an answer; one saying the relay has no boards at all hides them. */
  private seen(res: { ok: boolean; code?: string }): void {
    if (res.ok || res.code !== 'off' || this.serverOff) return;
    this.serverOff = true;
    document.querySelectorAll('.wb-card').forEach((el) => el.remove());
    this.patchRow();
  }

  private get posting(): boolean {
    return this.engine.profile.settings.worldPost !== false;
  }

  private inSolo(): boolean {
    return this.engine.net.state.status === 'idle';
  }

  // ==================== names ====================

  private name(): string {
    return sanitizeName(this.engine.profile.playerName ?? '');
  }

  /** Why the current rider name cannot be posted yet ('' = it can). */
  private nameProblem(): string {
    const n = this.name();
    if (!n) return 'Pick a rider name for the world boards.';
    if (!nameAllowed(n)) return 'Your rider name can’t go on the world boards. Pick another.';
    if (DEFAULT_NAME.test(n)) {
      let ok = '';
      try {
        ok = storage()?.getItem(NAMED_KEY) ?? '';
      } catch {
        ok = '';
      }
      if (ok !== n) return 'Pick the name the world boards show for you.';
    }
    return '';
  }

  private confirmName(n: string): void {
    try {
      storage()?.setItem(NAMED_KEY, n);
    } catch {
      // asked again next visit
    }
  }

  // ==================== pending ====================

  private async flush(): Promise<void> {
    if (!this.enabled || !this.posting || !this.queue.list().length) return;
    const results = await this.queue.flush();
    for (const r of results) if (r.res.ok) this.client.invalidate({ zone: r.item.zoneId, sig: r.item.sig, cond: r.item.cond, level: r.item.level });
    // A finish card still showing one of these runs as waiting: show where it landed.
    const f = this.fin;
    if (f && f.item && f.row.kind === 'queued') {
      const mine = results.find((r) => r.item.board === f.item!.board && r.item.b64 === f.item!.b64);
      if (mine) this.applyResult(f, mine.res);
    }
  }

  // ==================== finish ====================

  /** UIManager.onRunFinished (solo): take this run's proof and start posting it. */
  public onRunFinished(): void {
    this.fin = null;
    if (!this.enabled || !this.inSolo()) return;
    this.takeRun(false);
  }

  private takeRun(patch: boolean): void {
    let run: WorldRun | null = null;
    try {
      run = this.engine.takeWorldRun();
    } catch {
      run = null;
    }
    if (!run) return;
    const f: FinishState = { run, item: null, row: { kind: 'posting' } };
    this.fin = f;
    if (!run.eligible) {
      // Trail reasons are whole sentences ("Other conditions have no world board"); assists are not ("Went back to a marker").
      const why = run.reason || 'This run can’t go on a world board';
      f.row = { kind: 'ineligible', reason: /board/i.test(why) ? why : `${why}, so this run isn’t on the world board` };
      void this.flush(); // still "after a finish"
    } else if (!this.posting) {
      f.row = { kind: 'off' };
    } else {
      f.item = makeItem(run, RULES_HASH, Date.now(), this.liveryFor(run.bikeId));
      const problem = this.nameProblem();
      if (problem) {
        // Kept while the player picks a name, so leaving the card does not lose the run.
        this.queue.add(f.item);
        f.row = { kind: 'name', error: problem, value: DEFAULT_NAME.test(this.name()) ? '' : this.name() };
      } else void this.post(f);
    }
    if (patch) this.patchRow();
  }

  private liveryFor(bikeId: string): string | undefined {
    try {
      return liveryHex(getBikeLivery(this.engine.profile, bikeId));
    } catch {
      return undefined;
    }
  }

  private async post(f: FinishState): Promise<void> {
    if (!f.item) return;
    f.row = { kind: 'posting' };
    this.patchRow();
    const res = await this.queue.submitOne(f.item, this.name());
    this.applyResult(f, res);
    this.seen(res);
    // After a finish, the proofs still waiting go too (unless the server is plainly down).
    if (res.ok || res.code === 'invalid' || res.code === 'ineligible' || res.code === 'rules') void this.flush();
  }

  private applyResult(f: FinishState, res: SubmitOk | LbError): void {
    const item = f.item!;
    const outcome = outcomeOf(res, item, RULES_HASH, Date.now());
    if (outcome === 'keep') this.queue.add(item);
    else this.queue.discard(item);
    if (res.ok) {
      this.client.invalidate({ zone: item.zoneId, sig: item.sig, cond: item.cond, level: item.level });
      let serverCs: number | null = null;
      if (res.timeCs !== f.run.timeCs) {
        // Equal by design (both are fixed-step simulation time): say so loudly if they are not.
        console.warn(`[world board] server time ${res.timeCs} cs differs from the game's ${f.run.timeCs} cs`);
        serverCs = res.timeCs;
      }
      f.row = { kind: 'posted', res, serverCs };
    } else {
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      switch (res.code) {
        case 'name':
          f.row = { kind: 'name', error: res.reason || 'That name is not allowed. Pick another.', value: this.name() };
          break;
        case 'rules':
          f.row = { kind: 'failed', text: 'Update the game to post to the world board' };
          break;
        case 'invalid':
          f.row = { kind: 'failed', text: 'The world board could not verify this run' };
          break;
        case 'ineligible':
          f.row = { kind: 'failed', text: res.reason || 'This run can’t go on a world board' };
          break;
        case 'bad':
          f.row = { kind: 'failed', text: 'This run could not be posted' };
          break;
        case 'busy':
        case 'rate':
          f.row = { kind: 'queued', text: 'The world board is busy · it will post later' };
          break;
        default:
          f.row =
            offline || res.code === 'offline'
              ? { kind: 'queued', text: 'Will post when you’re back online' }
              : { kind: 'queued', text: 'Couldn’t reach the world board · it will post later' };
      }
    }
    if (f === this.fin) this.patchRow();
  }

  /** The world row for the solo finish card ('' when there is nothing to say). */
  public finishHtml(): string {
    const f = this.fin;
    if (!this.enabled || !this.inSolo()) return '';
    // A slot for a proof the engine hands out after the card is drawn.
    if (!f) return '<div class="wb-fin" data-wb-row hidden></div>';
    const r = f.row;
    const level = f.run.level;
    const open = hasBoard(f.run.zoneId)
      ? `<button class="btn btn-sm wb-open" data-wb="open" data-wb-zone="${esc(f.run.zoneId)}" data-wb-level="${level}">World board ›</button>`
      : '';
    let cls = '';
    let main = '';
    switch (r.kind) {
      case 'posting':
        cls = 'busy';
        main = '<span class="wb-fin-txt">Posting to the world board…</span>';
        break;
      case 'posted': {
        const res = r.res;
        const place = `World <b>#${res.rank.toLocaleString()}</b> of ${res.total.toLocaleString()}`;
        const time = r.serverCs !== null ? ` · <b class="wb-mono">${fmtCs(r.serverCs)}</b> verified` : '';
        const tail = res.personalBest
          ? ' · <em class="wb-pb">new personal best</em>'
          : res.previousCs !== null
            ? ` · your best <b class="wb-mono">${fmtCs(res.previousCs)}</b>`
            : '';
        cls = res.personalBest ? 'good' : '';
        main = `<span class="wb-fin-txt">${place}${time}${tail}</span>`;
        break;
      }
      case 'name':
        cls = 'ask';
        main = `
          <span class="wb-fin-txt">${esc(r.error)}</span>
          <span class="wb-name-row">
            <input id="wb-name" class="wb-name" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Rider name" aria-label="Rider name for the world boards" value="${esc(r.value)}" />
            <button class="btn btn-sm lime" data-wb="post-name">Post</button>
          </span>
          <span class="wb-fin-note">Your rider name, bike and times are shown publicly. Nothing else is sent.</span>`;
        break;
      case 'off':
        cls = 'dim';
        main = '<span class="wb-fin-txt">Posting to the world boards is off (Settings)</span>';
        break;
      case 'ineligible':
        cls = 'dim';
        main = `<span class="wb-fin-txt">${esc(r.reason)}</span>`;
        break;
      case 'queued':
        cls = 'wait';
        main = `<span class="wb-fin-txt">${esc(r.text)}</span>`;
        break;
      case 'failed':
        cls = 'dim';
        main = `<span class="wb-fin-txt">${esc(r.text)}</span>`;
        break;
    }
    return `<div class="wb-fin ${cls}" data-wb-row aria-live="polite"><span class="wb-badge">World</span><div class="wb-fin-main">${main}</div>${open}</div>`;
  }

  /** Redraw just the world row on the finish card (keeps the rest of the card, and its scroll, still). */
  private patchRow(): void {
    const el = document.querySelector<HTMLElement>('[data-wb-row]');
    if (!el) return;
    const html = this.finishHtml();
    if (!html) {
      el.remove();
      return;
    }
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const next = tmp.firstElementChild as HTMLElement | null;
    if (!next) return;
    el.replaceWith(next);
    this.bindFinish(next);
  }

  /** Wire up the name field (UIManager calls this after drawing the finish card). */
  public bindFinish(root: ParentNode): void {
    const input = root.querySelector<HTMLInputElement>('#wb-name');
    if (!input) return;
    // Riding keys and the map key already ignore text boxes; arrows and Esc stay with FocusNav.
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      this.postName(input.value);
    });
    input.addEventListener('input', () => {
      if (this.fin && this.fin.row.kind === 'name') this.fin.row.value = input.value;
    });
  }

  private postName(raw: string): void {
    const f = this.fin;
    if (!f || f.row.kind !== 'name') return;
    const clean = sanitizeName(raw);
    if (!clean) {
      f.row = { kind: 'name', error: 'Type a name first.', value: raw };
    } else if (!nameAllowed(clean)) {
      f.row = { kind: 'name', error: 'That name can’t go on the world boards. Try another.', value: clean };
    } else {
      this.engine.setPlayerName(clean);
      this.confirmName(clean);
      void this.post(f);
      return;
    }
    this.patchRow();
    document.querySelector<HTMLInputElement>('#wb-name')?.focus();
  }

  // ==================== settings ====================

  public settingsRowHtml(): string {
    if (!this.enabled) return '';
    return `
            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Post my times to the world boards</div>
                <div class="setting-sub">Your rider name, bike and times are shown publicly. Nothing else is sent.</div>
              </div>
              <span class="ui-switch"><input id="set-worldpost" type="checkbox" ${this.posting ? 'checked' : ''} /><i></i></span>
            </label>`;
  }

  public bindSettings(root: ParentNode): void {
    const box = root.querySelector<HTMLInputElement>('#set-worldpost');
    box?.addEventListener('change', () => {
      this.engine.profile.settings.worldPost = box.checked;
      this.engine.applySettings();
      if (box.checked) void this.flush();
    });
  }

  // ==================== trail cards ====================

  /** "World record 1:23.45 · Name" for one trail card at the picked level ('' for a trail with no board). */
  public cardHtml(zoneId: string): string {
    if (!this.enabled || !this.inSolo()) return '';
    const level = selectedLevel(this.engine.profile);
    if (!hasBoard(zoneId)) return '';
    const recs = this.client.peek<RecordsOk>(this.client.recordsKey(level)) ?? (this.recordsFail?.level === level ? this.recordsFail.err : undefined);
    return `<button class="wb-card" data-wb="open" data-wb-zone="${esc(zoneId)}" data-wb-level="${level}" title="World board · ${DIFFICULTY_LABEL[level]}">${this.cardInner(zoneId, recs ?? null, !recs)}</button>`;
  }

  private cardInner(zoneId: string, recs: RecordsOk | LbError | null, loading: boolean): string {
    const go = '<i class="wb-card-go" aria-hidden="true">›</i>';
    if (loading) return `<span class="wb-card-lbl">World record</span><span class="wb-card-val dim">…</span>${go}`;
    if (!recs || !recs.ok) return `<span class="wb-card-lbl">World board</span>${go}`;
    const q = boardOf(zoneId, selectedLevel(this.engine.profile));
    const rec = q ? recs.records.find((r) => r.zone === q.zone && r.cond === q.cond && r.sig === q.sig) : undefined;
    if (!rec) return `<span class="wb-card-lbl">World record</span><span class="wb-card-val dim">none yet · be the first</span>${go}`;
    return `<span class="wb-card-lbl">World record</span><span class="wb-card-val"><b class="wb-mono">${fmtCs(rec.timeCs)}</b> · ${esc(rec.name)}</span>${go}`;
  }

  /** The trail list is on screen: fetch the records of the picked level once and fill in the cards. */
  public onTrailList(): void {
    if (!this.enabled || !document.querySelector('.wb-card')) return;
    const level = selectedLevel(this.engine.profile);
    if (this.client.peek(this.client.recordsKey(level))) return;
    // A failed fetch is not repeated on every redraw of the list.
    const fail = this.recordsFail;
    if (fail && fail.level === level && Date.now() - fail.at < RECORDS_RETRY_MS) return;
    const seq = ++this.recordsSeq;
    void this.client.records(level).then((recs) => {
      if (seq !== this.recordsSeq) return;
      this.recordsFail = recs.ok ? null : { level, at: Date.now(), err: recs };
      this.seen(recs);
      if (this.serverOff) return;
      document.querySelectorAll<HTMLElement>('.wb-card').forEach((el) => {
        const z = el.dataset.wbZone ?? '';
        if (el.dataset.wbLevel !== level) return;
        el.innerHTML = this.cardInner(z, recs, false);
      });
    });
  }

  // ==================== board panel ====================

  private onClick = (e: MouseEvent): void => {
    const t = (e.target as HTMLElement | null)?.closest?.('[data-wb]') as HTMLElement | null;
    if (!t) return;
    e.stopPropagation();
    e.preventDefault();
    const act = t.dataset.wb;
    if (act === 'open') this.openPanel(t.dataset.wbZone ?? '', cleanDifficulty(t.dataset.wbLevel));
    else if (act === 'post-name') this.postName(document.querySelector<HTMLInputElement>('#wb-name')?.value ?? '');
    else if (act === 'close') this.closePanel();
    else if (act === 'level' && this.panel) {
      const lv = cleanDifficulty(t.dataset.wbLevel);
      if (lv !== this.panel.level) {
        this.panel.level = lv;
        this.panel.note = '';
        void this.loadPanel(false);
      }
    } else if (act === 'retry' && this.panel) void this.loadPanel(true);
    else if (act === 'race' && t.dataset.wbId) void this.race(t.dataset.wbId);
  };

  public openPanel(zoneId: string, level: BoardLevel = selectedLevel(this.engine.profile)): void {
    if (!this.enabled || !zoneId) return;
    this.panel = { zoneId, level, state: { phase: 'loading' }, racing: null, note: '', seq: 0 };
    void this.loadPanel(false);
  }

  private closePanel(): void {
    this.panel = null;
    this.renderPanel();
  }

  private async loadPanel(fresh: boolean): Promise<void> {
    const p = this.panel;
    if (!p) return;
    const seq = ++p.seq;
    const q = boardOf(p.zoneId, p.level);
    if (!q) {
      p.state = { phase: 'error', err: { ok: false, code: 'ineligible', reason: 'This trail has no world board.' } };
      this.renderPanel();
      return;
    }
    const cached = fresh ? undefined : this.client.peek<BoardOk>(this.client.boardKey(q));
    p.state = cached ? { phase: 'ready', data: cached } : { phase: 'loading' };
    this.renderPanel();
    if (cached) return;
    const res = await this.client.board(q, 20, fresh);
    if (this.panel !== p || p.seq !== seq) return;
    p.state = res.ok ? { phase: 'ready', data: res } : { phase: 'error', err: res };
    this.renderPanel();
  }

  private async race(id: string): Promise<void> {
    const p = this.panel;
    if (!p || p.racing) return;
    p.racing = id;
    p.note = '';
    this.renderPanel();
    const res = await this.client.ghost(id);
    if (this.panel !== p) return;
    if (!res.ok) {
      p.racing = null;
      p.note = res.code === 'offline' ? 'You’re offline: the ghost could not be loaded.' : res.code === 'missing' ? res.reason : 'That ghost could not be loaded. Try again.';
      // A ghost that is gone means the board has changed: show it as it is now.
      if (res.code === 'missing') void this.loadPanel(true);
      else this.renderPanel();
      return;
    }
    const problem = await this.host.race(res.code);
    if (this.panel !== p) return;
    if (problem) {
      p.racing = null;
      p.note = problem;
      this.renderPanel();
      return;
    }
    this.closePanel();
  }

  private rowHtml(e: { rank: number; id: string; name: string; timeCs: number; bikeId: string; day: string }, you: boolean, canRace: boolean, racing: string | null): string {
    const bike = e.bikeId && BIKES.some((b) => b.id === e.bikeId) ? getBikeById(e.bikeId).name : '';
    const meta = [bike, dayLabel(e.day)].filter(Boolean).map(esc).join(' · ');
    const btn = canRace
      ? `<button class="btn btn-sm wb-race" data-wb="race" data-wb-id="${esc(e.id)}"${racing ? ' disabled' : ''} aria-label="Race ${esc(e.name)}’s ghost">${racing === e.id ? 'Loading…' : 'Race'}</button>`
      : '';
    return `
      <div class="wb-row${you ? ' you' : ''}${e.rank <= 3 ? ` top${e.rank}` : ''}">
        <span class="wb-rank">${e.rank.toLocaleString()}</span>
        <span class="wb-who"><span class="wb-name-txt">${esc(e.name)}${you ? ' <em class="wb-you">you</em>' : ''}</span>${meta ? `<span class="wb-meta">${meta}</span>` : ''}</span>
        <span class="wb-time wb-mono">${fmtCs(e.timeCs)}</span>
        ${btn}
      </div>`;
  }

  private renderPanel(): void {
    const p = this.panel;
    if (!p) {
      this.layer.innerHTML = '';
      return;
    }
    const meta = getZoneMeta(p.zoneId as ZoneId);
    const cond = condOf(p.zoneId);
    const condLabel = isStandardCode(cond) ? '' : ` · ${describeCondition(cond)}`;
    const canRace = this.inSolo();
    const tabs = BOARD_LEVELS.map(
        (l) =>
          `<button class="wb-tab lvl-${l}${l === p.level ? ' on' : ''}" role="tab" aria-selected="${l === p.level}" data-wb="level" data-wb-level="${l}">${DIFFICULTY_LABEL[l]}</button>`
      )
      .join('');
    let body = '';
    const st = p.state;
    if (st.phase === 'loading') {
      body = '<div class="wb-state"><i class="wb-spin" aria-hidden="true"></i>Loading the board…</div>';
    } else if (st.phase === 'error') {
      const e = st.err;
      const offline = e.code === 'offline';
      const title = offline ? 'You’re offline' : e.code === 'ineligible' ? 'No world board' : e.code === 'off' ? 'World boards are not available' : 'Can’t reach the world board';
      const text = offline ? 'The boards need a connection. Your own times are still saved on this device.' : e.code === 'ineligible' ? e.reason : 'Check your connection and try again in a moment.';
      body = `<div class="wb-state err"><b>${esc(title)}</b><span>${esc(text)}</span>${e.code === 'ineligible' ? '' : '<button class="btn btn-sm" data-wb="retry">Try again</button>'}</div>`;
    } else {
      const d = st.data;
      const you = d.you;
      if (!d.entries.length) {
        body = `<div class="wb-state empty"><b>Be the first</b><span>No one has a time on ${esc(meta.name)} at ${DIFFICULTY_LABEL[p.level]} yet. Finish a run to set it.</span></div>`;
      } else {
        const rows = d.entries.map((e) => this.rowHtml(e, !!you && e.id === you.id, canRace, p.racing)).join('');
        const own =
          you && !d.entries.some((e) => e.id === you.id)
            ? `<div class="wb-gap" aria-hidden="true">⋯</div>${this.rowHtml({ rank: you.rank, id: you.id, name: this.name() || 'You', timeCs: you.timeCs, bikeId: '', day: '' }, true, canRace, p.racing)}`
            : '';
        body = `<div class="wb-rows">${rows}${own}</div>`;
      }
    }
    const total = st.phase === 'ready' && st.data.total > 0 ? `${st.data.total.toLocaleString()} rider${st.data.total === 1 ? '' : 's'} · ` : '';
    this.layer.innerHTML = `
      <div class="panel-backdrop pointer-auto wb-backdrop">
        <div class="panel-window wb-window" role="dialog" aria-modal="true" aria-label="World board">
          <div class="panel-header wb-head" style="--zone:${esc(meta.accent)}">
            <div>
              <div class="panel-eyebrow">WORLD BOARD${esc(condLabel.toUpperCase())}</div>
              <h2>${esc(meta.name)}</h2>
            </div>
            <button class="btn ghost-close" data-wb="close" data-fnav-back>Close</button>
          </div>
          <div class="panel-body wb-body">
            <div class="wb-tabs" role="tablist" aria-label="Rider level">${tabs}</div>
            ${p.note ? `<div class="wb-note-msg" role="status">${esc(p.note)}</div>` : ''}
            ${body}
            <p class="wb-foot">${total}Every time is checked by the server riding the run again.${canRace && st.phase === 'ready' && st.data.entries.length ? ' Race any ghost to ride against it.' : ''}</p>
          </div>
        </div>
      </div>`;
    const backdrop = this.layer.querySelector<HTMLElement>('.wb-backdrop');
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) this.closePanel();
    });
    this.layer.querySelector<HTMLElement>('.wb-tab.on')?.setAttribute('data-fnav-default', '');
  }
}

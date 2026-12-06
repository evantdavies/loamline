import { getBikeById } from '../data/bikes';
import { saveProfile } from '../data/storage';
import { getZoneMeta, isZoneId, ZONES } from '../data/zones';
import type { EngineMode, GameEngine } from '../engine/GameEngine';
import { MODE_BLURBS, MODE_NAMES } from '../net/series';
import { chooseTransport } from '../net/transports';
import {
  EMOTES,
  GAME_MODES,
  GameMode,
  isValidRoomCode,
  MAX_RIDERS,
  normaliseRoomCode,
  ReactionKind,
  RoomPlayer,
  SessionEvent,
  SessionState,
} from '../net/types';
import { RunStats, ZoneId, ZoneMeta } from '../types';
import { dailyZoneId, randomZoneId } from '../world/TrailGen';
import { lobbyConditionHtml, roomConditionForZone } from './ConditionsUI';
import { lobbyLevelHtml } from './LevelsUI';
import { selectedLevel } from './levelsStore';
import { kbd } from '../input/bindings';
import './mp-modes.css';
import { OFFLINE_ROOM_MESSAGE, roomNeedsNetwork } from '../pwa/offline';

/** What the multiplayer screens need from the UIManager that hosts them. */
export interface MultiplayerHost {
  /** Rebuild the whole screen for the current engine mode. */
  render(): void;
  /** True when the on-screen touch controls are in use. */
  touchActive(): boolean;
  /** Show the first-run briefing; its button runs `runIntroAction`. */
  openIntro(): void;
}

type PendingAction = { kind: 'create' } | { kind: 'join'; code: string };

interface Notice {
  /** Another rider's name (truncated first when space is short), or empty. */
  name: string;
  text: string;
  tone: 'join' | 'leave' | 'finish' | 'host';
  until: number;
}

const NOTICE_MS = 4200;
const NOTICE_MAX = 3;
/** How long an emote stays beside a rider's name. */
const EMOTE_MS = 4500;
const EMOTE_LABELS: Record<ReactionKind, string> = { bell: 'Ding!', hi: 'Hi!', gg: 'Good race', go: 'Let’s ride' };
const MODE_SHORT: Record<GameMode, string> = { race: 'First to the bottom', jam: 'Highest trick score', elim: 'Slowest rider out' };

/** Generated trails (trail of the day, random) are offered once the generator is in this build. */
function genTrailsAvailable(): boolean {
  try {
    return isZoneId(dailyZoneId());
  } catch {
    return false;
  }
}
function isGenerated(id: ZoneId): boolean {
  return typeof id === 'string' && id.startsWith('gen:');
}
function zoneMeta(id: ZoneId): ZoneMeta {
  try {
    return getZoneMeta(id);
  } catch {
    return ZONES[0];
  }
}

/** Text from other people's browsers goes through here before it touches innerHTML. */
export function esc(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A livery colour from another peer, accepted only if it is a plain hex colour. */
function safeColor(raw: unknown, fallback = '#f4f3ef'): string {
  return typeof raw === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : fallback;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(2)}`;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const mins = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${mins}:${s < 10 ? '0' : ''}${s}`;
}

export function ordinal(n: number): string {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

/** Pull a room code out of whatever was typed or pasted: a bare code, "abc-de", or a whole invite link. */
export function parseRoomInput(raw: string): string {
  const m = /[?&]room=([^&#\s]+)/i.exec(raw);
  let v = raw;
  if (m) {
    try {
      v = decodeURIComponent(m[1]);
    } catch {
      v = m[1]; // malformed %-escape in a pasted link: use it as typed
    }
  }
  return normaliseRoomCode(v);
}

function pts(n: number): string {
  return Math.round(Number.isFinite(n) ? n : 0).toLocaleString();
}

/** Racers in standing order: finishers by time, then the rest by place / progress. */
function racersInOrder(st: SessionState): RoomPlayer[] {
  return st.players
    .filter((p) => p.inRace)
    .slice()
    .sort((a, b) => {
      const pa = a.place > 0 ? a.place : 999;
      const pb = b.place > 0 ? b.place : 999;
      if (pa !== pb) return pa - pb;
      if (a.finishTime !== null && b.finishTime !== null) return a.finishTime - b.finishTime;
      if (a.finishTime !== null) return -1;
      if (b.finishTime !== null) return 1;
      return b.progress - a.progress;
    });
}

function diffPips(difficulty: number): string {
  const d = Math.max(0, Math.min(5, Math.round(difficulty)));
  return Array.from({ length: 5 }, (_, i) => `<i class="diff-pip${i < d ? ' on' : ''}"></i>`).join('');
}

const BELL_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c-3.1 0-5.1 2.4-5.1 5.6v3.3c0 1.3-.6 2.4-1.7 3.2l-.6.4h14.8l-.6-.4c-1.1-.8-1.7-1.9-1.7-3.2V8.8c0-3.2-2-5.6-5.1-5.6z" fill="currentColor"/><circle cx="12" cy="18.6" r="1.9" fill="currentColor"/></svg>';

/**
 * Every multiplayer screen: the entry dialog, connecting / error, the lobby, the live and final
 * standings, the countdown, the in-race standings and notices, and the race pause menu. The UI is a
 * function of `engine.net.state`; this class only keeps what the session does not (drafts, which
 * dialog is open, the local finish card).
 *
 * The session is always read as `this.engine.net` at the moment of use: tests swap it.
 */
export class MultiplayerUI {
  private engine: GameEngine;
  private host: MultiplayerHost;

  // ---- entry dialog ----
  private dialogOpen = false;
  private codeDraft = '';
  private nameDraft: string | null = null;
  private fromLink = false;
  private entryMsg: string | null = null;
  private lastAction: PendingAction | null = null;
  private introAction: PendingAction | null = null;
  private errorAcked = false;
  private selfLeaving = false;

  // ---- lobby ----
  private copyNote: { ok: boolean; text: string; link?: string } | null = null;
  private copyNoteTimer = 0;

  // ---- race ----
  private localFinish: { raceId: number; time: number; score: number } | null = null;
  private notices: Notice[] = [];
  private pauseLoop = 0;

  // ---- reactions / spectating ----
  private emotes = new Map<string, { kind: ReactionKind; until: number }>();
  private emoteTimer = 0;
  private bellFlashUntil = 0;
  private specTick = 0;
  private menuRoot: HTMLElement | null = null;

  // ---- DOM ----
  private menuHost: HTMLElement | null = null;
  private menuHtml = '';
  private layer: HTMLElement | null = null;
  private refs: Record<string, HTMLElement | null> = {};
  private cache: Record<string, string> = {};

  constructor(engine: GameEngine, host: MultiplayerHost) {
    this.engine = engine;
    this.host = host;
    // Spectating: ← / → (or A / D) switch rider; the view refreshes a few times a second.
    window.addEventListener('keydown', (ev) => {
      if (!this.engine.spectating || this.engine.mode !== 'menu') return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') this.engine.spectateCycle(-1);
      else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') this.engine.spectateCycle(1);
      else return;
      ev.preventDefault();
    });
    try {
      this.engine.events.onFrame(() => {
        if (!this.engine.spectating || this.engine.mode !== 'menu') return;
        const now = performance.now();
        if (now - this.specTick < 250) return;
        this.specTick = now;
        this.refreshMenu();
      });
    } catch {
      /* engine without events (tests) */
    }
  }

  private get state(): SessionState {
    return this.engine.net.state;
  }

  /** In a room (connected). */
  public inRoom(): boolean {
    return this.state.status === 'in_room';
  }

  /** The local player is lined up in / riding the current race. */
  public racing(): boolean {
    const st = this.state;
    if (st.status !== 'in_room' || st.spectating) return false;
    if (st.phase !== 'countdown' && st.phase !== 'racing' && st.phase !== 'results') return false;
    const me = this.self();
    return !me || me.inRace;
  }

  private self(): RoomPlayer | undefined {
    return this.state.players.find((p) => p.self);
  }

  // =====================================================================================
  // Lifecycle hooks from UIManager
  // =====================================================================================

  /** Called once at start-up: `?room=CODE` in the address opens straight into joining. */
  public checkInviteLink(): void {
    let raw: string | null = null;
    try {
      raw = new URLSearchParams(window.location.search).get('room');
    } catch {
      raw = null;
    }
    if (raw === null) return;
    const code = normaliseRoomCode(raw);
    if (!isValidRoomCode(code)) {
      this.dialogOpen = true;
      this.entryMsg = `That invite link has no valid room code. Ask for the five-character code instead.`;
      this.setUrlRoom(null);
      return;
    }
    this.codeDraft = code;
    this.fromLink = true;
    if (roomNeedsNetwork()) this.entryMsg = OFFLINE_ROOM_MESSAGE;
    if (!this.engine.profile.seenIntro) {
      // First visit: the briefing doubles as the join screen, so it is still a single tap.
      this.introAction = { kind: 'join', code };
      this.host.openIntro();
    } else {
      this.dialogOpen = true;
    }
  }

  public onModeChange(mode: EngineMode): void {
    if (mode !== 'riding') this.localFinish = null;
  }

  public onPauseChange(paused: boolean): void {
    window.cancelAnimationFrame(this.pauseLoop);
    this.pauseLoop = 0;
    // The engine may stop its HUD tick while paused, but a race does not stop: keep the clock moving.
    if (paused && this.inRoom()) {
      let last = 0;
      const step = (now: number): void => {
        if (!this.engine.paused || this.engine.mode !== 'riding') {
          this.pauseLoop = 0;
          return;
        }
        if (now - last > 200) {
          last = now;
          this.tick();
        }
        this.pauseLoop = window.requestAnimationFrame(step);
      };
      this.pauseLoop = window.requestAnimationFrame(step);
    }
  }

  /** The local rider crossed the line in a room race. Returns false when this is a solo run. */
  public onRunFinished(stats: RunStats): boolean {
    if (!this.inRoom()) return false;
    this.localFinish = { raceId: this.state.raceId, time: stats.finishTime, score: stats.score };
    return true;
  }

  /** True while the "you finished, race still open" card (or results) replaces the riding HUD. */
  public localFinished(): boolean {
    if (!this.inRoom()) return false;
    const st = this.state;
    if (this.localFinish && this.localFinish.raceId === st.raceId) return true;
    return Boolean(this.self()?.finished) && st.phase !== 'lobby';
  }

  public onEvent(e: SessionEvent): void {
    const st = this.state;
    switch (e.type) {
      case 'joined_room':
        this.entryMsg = null;
        this.errorAcked = false;
        if (st.roomCode) this.setUrlRoom(st.roomCode);
        break;
      case 'left_room':
        this.setUrlRoom(null);
        this.localFinish = null;
        this.notices = [];
        if (this.selfLeaving) {
          this.selfLeaving = false;
          this.dialogOpen = false;
        } else {
          // Dropped, kicked or the host closed the room: say so and offer the way back in.
          this.dialogOpen = true;
          this.entryMsg = e.reason ? `You left the room: ${e.reason}` : 'You left the room.';
        }
        break;
      case 'player_joined':
        if (!e.player.self) this.notify(e.player.identity.name, ' joined', 'join');
        break;
      case 'player_left':
        if (!e.player.self) this.notify(e.player.identity.name, ' left', 'leave');
        break;
      case 'player_finished':
        if (!e.player.self) this.notify(e.player.identity.name, ` finished — ${ordinal(e.place)}`, 'finish');
        break;
      case 'host_changed':
        if (e.player.self) this.notify('', 'You are now the host', 'host');
        else this.notify(e.player.identity.name, ' is now the host', 'host');
        break;
      case 'countdown':
        this.localFinish = null;
        this.notices = [];
        break;
      case 'lobby':
        this.localFinish = null;
        break;
      case 'reaction':
        if (e.kind === 'bell') {
          if (e.player.self) {
            this.bellFlashUntil = performance.now() + 350;
            window.setTimeout(() => this.tick(), 380);
          }
        } else {
          this.emotes.set(e.player.id, { kind: e.kind, until: performance.now() + EMOTE_MS });
          window.clearTimeout(this.emoteTimer);
          this.emoteTimer = window.setTimeout(() => this.onNetChange(), EMOTE_MS + 50);
        }
        break;
      default:
        break;
    }
  }

  /** Emote chip beside a rider's name (empty when they haven't sent one lately). */
  private emoteChip(id: string): string {
    const e = this.emotes.get(id);
    if (!e || e.until < performance.now()) return '';
    return `<span class="mp-emote-chip k-${e.kind}">${esc(EMOTE_LABELS[e.kind])}</span>`;
  }

  private emoteBarHtml(): string {
    return `<div class="mp-emotes" role="group" aria-label="Quick messages">${EMOTES.map(
      (k) => `<button class="mp-emote k-${k}" data-mp="emote" data-k="${k}">${esc(EMOTE_LABELS[k])}</button>`,
    ).join('')}</div>`;
  }

  /** After any room state change. */
  public onNetChange(): void {
    const st = this.state;
    if (st.status === 'in_room' && st.roomCode) this.setUrlRoom(st.roomCode);
    if (st.status !== 'error') this.errorAcked = false;
    if (this.engine.mode === 'menu') this.refreshMenu();
    else if (this.engine.mode === 'riding') this.tick();
  }

  // =====================================================================================
  // First-run briefing
  // =====================================================================================

  public introPending(): boolean {
    return this.introAction !== null;
  }

  public introFootHtml(): string {
    const a = this.introAction;
    if (!a) return '';
    const label = a.kind === 'join' ? `Join room ${esc(a.code)} →` : 'Create room →';
    return `
      <label class="mp-intro-name">
        <span>Your rider name</span>
        <input id="mp-intro-name" class="mp-input" type="text" maxlength="16" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(this.nameDraft ?? this.engine.getPlayerName())}" />
      </label>
      <div class="mp-intro-btns">
        <button class="btn ghost-close" data-action="intro-cancel">Not now</button>
        <button class="btn lime" data-action="intro-go">${label}</button>
      </div>`;
  }

  /** The briefing's button was pressed: save the name, mark it seen, then create / join. */
  public runIntroAction(root: HTMLElement): void {
    const a = this.introAction;
    this.introAction = null;
    if (!a) return;
    const nameEl = root.querySelector<HTMLInputElement>('#mp-intro-name');
    if (nameEl) this.saveName(nameEl.value);
    this.engine.profile.seenIntro = true;
    saveProfile(this.engine.profile);
    this.dialogOpen = true;
    this.perform(a);
  }

  public cancelIntro(): void {
    if (this.introAction?.kind === 'join') this.dialogOpen = true;
    this.introAction = null;
  }

  // =====================================================================================
  // Menu: entry dialog, connecting, error, lobby, live race, results
  // =====================================================================================

  /** The multiplayer panel owns the menu (so trail select and solo starts are out of reach). */
  public menuActive(): boolean {
    return this.dialogOpen || this.state.status !== 'idle';
  }

  public openDialog(): void {
    this.dialogOpen = true;
    this.entryMsg = null;
    this.refreshMenu();
  }

  public menuNavHtml(): string {
    const st = this.state;
    const sub =
      st.status === 'in_room' && st.roomCode
        ? `In room ${esc(st.roomCode)} · ${st.players.length}/${MAX_RIDERS}`
        : `Race friends live · up to ${MAX_RIDERS} riders`;
    return `
      <button class="nav-btn mp-nav" data-action="open-mp">
        <div class="nav-btn-main">
          <span class="nav-title">Multiplayer</span>
          <span class="nav-sub">${sub}</span>
        </div>
        <span class="nav-chevron" aria-hidden="true">›</span>
      </button>`;
  }

  /** Mount point for the panel; `mountMenu` fills it after the menu's innerHTML is set. */
  public menuHostHtml(): string {
    return `<div id="mp-menu"></div>`;
  }

  public mountMenu(root: HTMLElement): void {
    this.menuRoot = root;
    this.menuHost = root.querySelector<HTMLElement>('#mp-menu');
    this.menuHtml = '';
    const el = this.menuHost;
    if (!el) return;
    el.addEventListener('click', (ev) => this.onClick(ev));
    el.addEventListener('input', (ev) => this.onInput(ev));
    el.addEventListener('change', (ev) => {
      const t = ev.target as HTMLElement;
      if (t.id === 'mp-name') this.saveName((t as HTMLInputElement).value);
    });
    el.addEventListener('keydown', (ev) => {
      const t = ev.target as HTMLElement;
      if (ev.key !== 'Enter') return;
      if (t.id === 'mp-code') {
        ev.preventDefault();
        this.doJoin();
      } else if (t.id === 'mp-name') {
        (t as HTMLInputElement).blur();
      }
    });
    this.refreshMenu();
  }

  /** Re-draw the panel only when its markup changed, keeping scroll position and focus. */
  public refreshMenu(): void {
    const el = this.menuHost;
    if (!el || !el.isConnected) return;
    const html = this.menuActive() ? this.buildMenuPanel() : '';
    // While watching a race the menu itself steps aside: the view is the race.
    const shell = this.menuRoot?.querySelector<HTMLElement>('.menu-shell');
    if (shell) shell.classList.toggle('mp-shell-hidden', html.includes('mp-spec-root'));
    if (html === this.menuHtml) return;
    const body = el.querySelector<HTMLElement>('.panel-body');
    const scroll = body ? body.scrollTop : 0;
    const focusId = el.contains(document.activeElement) ? (document.activeElement as HTMLElement).id : '';
    this.menuHtml = html;
    el.innerHTML = html;
    const nb = el.querySelector<HTMLElement>('.panel-body');
    if (nb) nb.scrollTop = scroll;
    if (focusId) {
      const f = el.querySelector<HTMLInputElement>(`#${focusId}`);
      if (f) {
        f.focus();
        const n = f.value.length;
        try {
          f.setSelectionRange(n, n);
        } catch {
          /* not a text input */
        }
      }
    }
  }

  private buildMenuPanel(): string {
    const st = this.state;
    if (st.status === 'connecting') return this.connectingHtml();
    if (st.status === 'error' && !this.errorAcked) return this.errorHtml();
    if (st.status === 'in_room') {
      if (st.phase === 'lobby') return this.lobbyHtml();
      if (st.phase === 'results') {
        return this.panel('mp-results-window', this.resultsHeadHtml(), `${this.resultsBodyHtml()}<div class="mp-ov-series">${this.seriesLineHtml()}</div>${this.emoteBarHtml()}`, this.resultsFootHtml());
      }
      if (this.engine.spectating) return this.spectatorHtml();
      return this.livePanelHtml();
    }
    return this.entryHtml();
  }

  private panel(cls: string, head: string, body: string, foot = ''): string {
    return `
      <div class="panel-backdrop pointer-auto mp-backdrop">
        <div class="panel-window mp-window ${cls}" role="dialog" aria-modal="true">
          ${head}
          <div class="panel-body">${body}</div>
          ${foot ? `<div class="mp-foot">${foot}</div>` : ''}
        </div>
      </div>`;
  }

  private entryHtml(): string {
    const name = this.nameDraft ?? this.engine.getPlayerName();
    const code = this.codeDraft;
    const valid = isValidRoomCode(code);
    const head = `
      <div class="panel-header">
        <div>
          <div class="panel-eyebrow">${this.fromLink ? 'YOU’VE BEEN INVITED' : `RIDE TOGETHER · UP TO ${MAX_RIDERS}`}</div>
          <h2>${this.fromLink && valid ? `Join room <span class="mp-inline-code">${esc(code)}</span>` : 'Multiplayer'}</h2>
        </div>
        <button class="btn ghost-close" data-mp="close">← Back</button>
      </div>`;
    const join = `
      <section class="mp-choice${this.fromLink ? ' invited' : ''}">
        <h3>Join a room</h3>
        <p>Type the five-character code a friend shared, or paste their link.</p>
        <div class="mp-join-row">
          <input id="mp-code" class="mp-input mp-code-input" type="text" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="80" placeholder="ABCDE" aria-label="Room code" value="${esc(code)}" />
          <button class="btn lime mp-big" data-mp="join" id="mp-join-btn" ${valid ? '' : 'disabled'}>Join →</button>
        </div>
        <div class="mp-hint" id="mp-code-hint">${this.codeHint(code)}</div>
      </section>`;
    const create = `
      <section class="mp-choice">
        <h3>Host a room</h3>
        <p>You choose the trail and start the race. Friends join with the code or a link.</p>
        <button class="btn accent mp-big mp-wide" data-mp="create">Create room</button>
      </section>`;
    const body = `
      ${this.entryMsg ? `<div class="mp-alert" role="status">${esc(this.entryMsg)}</div>` : ''}
      <label class="mp-field">
        <span>Your rider name</span>
        <input id="mp-name" class="mp-input" type="text" maxlength="16" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(name)}" />
      </label>
      <div class="mp-entry-grid">${this.fromLink ? join + create : create + join}</div>
      <p class="mp-note">Everyone rides their own bike and passes straight through each other. Race to the bottom, out-trick each other in a Trick Jam, or knock riders out round by round in Elimination. A host can start alone to try it out.</p>`;
    return this.panel('mp-entry', head, body);
  }

  private codeHint(code: string): string {
    if (isValidRoomCode(code)) return 'Ready to join';
    if (!code) return 'Letters and numbers · no 0, O, 1 or I';
    return `${code.length}/5 characters`;
  }

  private connectingHtml(): string {
    const st = this.state;
    const code = st.roomCode ?? (this.lastAction?.kind === 'join' ? this.lastAction.code : null);
    const creating = this.lastAction?.kind === 'create' || (st.isHost && !this.lastAction);
    const head = `
      <div class="panel-header">
        <div>
          <div class="panel-eyebrow">${code ? 'ROOM CODE' : 'MULTIPLAYER'}</div>
          <h2>${code ? `<span class="mp-inline-code">${esc(code)}</span>` : 'Connecting'}</h2>
        </div>
      </div>`;
    const body = `
      <div class="mp-connecting" role="status" aria-live="polite">
        <div class="mp-spinner" aria-hidden="true"><i></i><i></i><i></i></div>
        <div>
          <b>${creating ? 'Opening your room…' : 'Finding the room…'}</b>
          <span>Linking up with the other riders. Peer-to-peer connections can take several seconds.</span>
        </div>
      </div>`;
    const foot = `<div class="mp-foot-note"></div><div class="mp-foot-btns"><button class="btn" data-mp="cancel">Cancel</button></div>`;
    return this.panel('mp-small', head, body, foot);
  }

  private errorHtml(): string {
    const st = this.state;
    const head = `
      <div class="panel-header">
        <div>
          <div class="panel-eyebrow">MULTIPLAYER</div>
          <h2>Couldn’t connect</h2>
        </div>
      </div>`;
    const body = `
      <div class="mp-alert error" role="alert">${esc(st.error || 'Something went wrong connecting to the room.')}</div>
      <p class="mp-note">Check the code and your connection, then try again. If it keeps failing, one of you can create a new room.</p>`;
    const foot = `
      <div class="mp-foot-note"></div>
      <div class="mp-foot-btns">
        <button class="btn" data-mp="back">← Back</button>
        ${this.lastAction ? `<button class="btn lime" data-mp="retry">Try again</button>` : ''}
      </div>`;
    return this.panel('mp-small', head, body, foot);
  }

  private roomHeadHtml(eyebrow: string, title: string): string {
    const st = this.state;
    const shareLabel = this.copyNote?.ok ? '✓ Link copied' : this.canNativeShare() ? 'Share link' : 'Copy link';
    return `
      <div class="panel-header mp-room-head">
        <div class="mp-code-block">
          <div class="panel-eyebrow">${eyebrow}</div>
          ${title}
        </div>
        <div class="mp-head-btns">
          ${st.roomCode ? `<button class="btn mp-copy${this.copyNote?.ok ? ' done' : ''}" data-mp="copy" aria-live="polite">${shareLabel}</button>` : ''}
          <button class="btn danger" data-mp="leave">Leave</button>
        </div>
      </div>
      ${this.copyNoteHtml()}`;
  }

  private copyNoteHtml(): string {
    const n = this.copyNote;
    if (!n || n.ok) return '';
    return `
      <div class="mp-copy-note fail" role="status">
        <span>${esc(n.text)}</span>
        <input class="mp-input mp-linkbox" type="text" readonly value="${esc(n.link ?? '')}" aria-label="Invite link" />
      </div>`;
  }

  private lobbyHtml(): string {
    const st = this.state;
    const me = this.self();
    const isHost = st.isHost;
    const players = st.players;
    const zone = getZoneMeta(st.zoneId);

    const roster = players.map((p) => this.riderRowHtml(p, true)).join('');
    // Joining a code nobody is in opens that room with us as host: say so, in case it was a typo.
    const joinedEmpty = players.length < 2 && isHost && this.lastAction?.kind === 'join';
    const empty = joinedEmpty
      ? `<div class="mp-empty">Nobody was in room <b>${esc(st.roomCode ?? '')}</b>, so you’re hosting it. If you expected friends here, check the code with them — or wait, they can still join.</div>`
      : players.length < 2
        ? `<div class="mp-empty">Nobody else yet. Send the code <b>${esc(st.roomCode ?? '')}</b> or the link — friends can join at any time.</div>`
        : '';

    let trailHtml: string;
    const daily = genTrailsAvailable() ? dailyZoneId() : null;
    const card = (z: ZoneMeta, attrs: string, on: boolean, sub: string, name: string): string => `
          <button class="mp-trail${on ? ' on' : ''}" ${attrs} style="--zone:${safeColor(z.accent, '#a3e635')}" role="radio" aria-checked="${on}">
            <span class="mp-trail-main"><span class="mp-trail-sub">${esc(sub)}</span><b>${esc(name)}</b></span>
            <span class="mp-trail-meta"><span class="zone-diff" title="Difficulty">${diffPips(z.difficulty)}</span><span>~${formatClock(z.parTime)}</span></span>
          </button>`;
    if (isHost) {
      let gen = '';
      if (daily) {
        const dm = zoneMeta(daily);
        gen += card(dm, 'data-mp="zone-daily"', st.zoneId === daily, 'Trail of the day', dm.name);
        if (isGenerated(st.zoneId) && st.zoneId !== daily) {
          const cm = zoneMeta(st.zoneId);
          gen += card(cm, 'data-mp="zone-random" title="Roll another"', true, 'Random trail · tap to re-roll', cm.name);
        } else {
          gen += `
          <button class="mp-trail mp-trail-roll" data-mp="zone-random" style="--zone:#38bdf8" role="radio" aria-checked="false">
            <span class="mp-trail-main"><span class="mp-trail-sub">Random trail</span><b>Roll a new one</b></span>
            <span class="mp-trail-meta"><span class="mp-roll" aria-hidden="true">⟳</span></span>
          </button>`;
        }
      }
      trailHtml = `<div class="mp-trails" role="radiogroup" aria-label="Trail">${gen}${ZONES.map((z) =>
        card(z, `data-mp="zone" data-zone="${z.id}"`, z.id === st.zoneId, z.subtitle, z.name),
      ).join('')}</div>`;
    } else {
      const sub = daily && st.zoneId === daily ? 'Trail of the day' : isGenerated(st.zoneId) ? 'Random trail' : zone.subtitle;
      trailHtml = `
        <div class="mp-trail on static" style="--zone:${safeColor(zone.accent, '#a3e635')}">
          <span class="mp-trail-main"><span class="mp-trail-sub">${esc(sub)}</span><b>${esc(zone.name)}</b></span>
          <span class="mp-trail-meta"><span class="zone-diff" title="Difficulty">${diffPips(zone.difficulty)}</span><span>~${formatClock(zone.parTime)}</span></span>
        </div>
        <p class="mp-trail-desc">${esc(zone.description)}</p>
        <p class="mp-note">The host picks the mode and the trail.</p>`;
    }
    const modeHtml = isHost
      ? `<div class="mp-modes" role="radiogroup" aria-label="Game mode">${GAME_MODES.map((m) => {
          const on = m === st.mode;
          return `<button class="mp-mode${on ? ' on' : ''}" data-mp="mode" data-m="${m}" role="radio" aria-checked="${on}"><b>${MODE_NAMES[m]}</b><span>${MODE_SHORT[m]}</span></button>`;
        }).join('')}</div><p class="mp-mode-desc">${MODE_BLURBS[st.mode]}</p>`
      : `<div class="mp-modes static"><div class="mp-mode on"><b>${MODE_NAMES[st.mode]}</b><span>${MODE_SHORT[st.mode]}</span></div></div><p class="mp-mode-desc">${MODE_BLURBS[st.mode]}</p>`;

    const others = players.filter((p) => !p.host);
    const readyCount = others.filter((p) => p.ready).length;
    const allReady = others.length > 0 && readyCount === others.length;
    const hostP = players.find((p) => p.host);

    let note = '';
    let noteCls = '';
    if (isHost) {
      if (others.length === 0) note = 'Just you so far — you can start alone to try the trail.';
      else if (allReady) {
        note = others.length === 1 ? 'Your rider is ready.' : `All ${others.length} riders are ready.`;
        noteCls = 'good';
      } else {
        note = `${readyCount} of ${others.length} ready — you can start anyway.`;
        noteCls = 'warn';
      }
    } else if (me?.ready) {
      note = `Ready. Waiting for ${hostP ? esc(hostP.identity.name) : 'the host'} to start.`;
      noteCls = 'good';
    } else {
      note = 'Tap Ready when you’re set.';
    }

    const head = this.roomHeadHtml('ROOM CODE · TELL YOUR FRIENDS', `<div class="mp-code" aria-label="Room code">${esc(st.roomCode ?? '·····')}</div>`);
    const body = `
      <div class="mp-lobby-grid">
        <section>
          <div class="mp-sec-title">Riders <b>${players.length}/${MAX_RIDERS}</b></div>
          <div class="mp-roster">${roster}</div>
          ${empty}
          ${players.length > 1 ? this.emoteBarHtml() : ''}
        </section>
        <section>
          <div class="mp-sec-title">Mode ${isHost ? '<b>you choose</b>' : ''}</div>
          ${modeHtml}
          <div class="mp-sec-title mp-sec-gap">Trail</div>
          ${trailHtml}
          ${lobbyConditionHtml(this.engine)}
          ${lobbyLevelHtml(this.engine)}
        </section>
      </div>`;
    const foot = `
      <div class="mp-foot-note ${noteCls}">${note}</div>
      <div class="mp-foot-btns">
        <button class="btn" data-mp="garage">Garage</button>
        ${
          isHost
            ? `<button class="btn lime mp-big" data-mp="start">${allReady || others.length === 0 ? (st.mode === 'elim' ? 'Start series →' : st.mode === 'jam' ? 'Start jam →' : 'Start race →') : 'Start anyway →'}</button>`
            : `<button class="btn mp-big mp-ready${me?.ready ? ' on' : ''}" data-mp="ready" aria-pressed="${me?.ready ? 'true' : 'false'}">${me?.ready ? '✓ Ready' : 'Ready'}</button>`
        }
      </div>`;
    return this.panel('mp-lobby', head, body, foot);
  }

  private riderRowHtml(p: RoomPlayer, lobby: boolean): string {
    const bike = getBikeById(p.identity.bikeId).name;
    let right = '';
    if (lobby) {
      right = p.host ? `<span class="status-tag gold">Host</span>` : p.ready ? `<span class="status-tag ok">Ready</span>` : `<span class="status-tag">Not ready</span>`;
    }
    const flags = [p.away ? 'away' : '', p.left ? 'left' : ''].filter(Boolean).join(' · ');
    return `
      <div class="mp-rider${p.self ? ' self' : ''}${p.away ? ' away' : ''}">
        <i class="mp-swatch" style="--c:${safeColor(p.identity.livery?.primaryColor)}"></i>
        <div class="mp-rider-main">
          <div class="mp-rider-name"><span class="mp-name-txt">${esc(p.identity.name)}</span>${p.self ? '<span class="mp-tag you">You</span>' : ''}${this.emoteChip(p.id)}</div>
          <div class="mp-rider-sub">${esc(bike)}${flags ? ` · <span class="mp-flag">${flags}</span>` : ''}</div>
        </div>
        ${right}
      </div>`;
  }

  /** In the menu while a race runs: spectating (joined mid-race), retired, or about to load in. */
  private livePanelHtml(): string {
    const st = this.state;
    const me = this.self();
    const zone = getZoneMeta(st.zoneId);
    let title = 'Race starting';
    let line = 'Loading the trail…';
    if (st.spectating || (me && !me.inRace)) {
      title = st.series ? `Round ${st.series.round} in progress` : 'Race in progress';
      line = this.watchReason();
    } else if (me?.retired) {
      title = 'You retired';
      line = 'The race is still running. Results show here when it closes.';
    }
    const clock = this.engine.net.raceClock();
    const head = this.roomHeadHtml(`ROOM ${esc(st.roomCode ?? '')} · ${zone.name.toUpperCase()}`, `<h2>${title}</h2>`);
    const body = `
      <div class="mp-live-note"><i class="mp-live-dot"></i><span>${line}</span>${
        Number.isFinite(clock) && clock >= 0 ? `<b class="mp-mono">${formatClock(clock)}</b>` : ''
      }</div>
      ${st.raceEndsIn !== null ? `<div class="mp-closes">Race closes in <b>${Math.ceil(st.raceEndsIn)}s</b></div>` : ''}
      ${this.tableHtml(false)}`;
    const foot = `<div class="mp-foot-note">${st.players.filter((p) => !p.inRace && !p.left).length > 0 ? 'Riders not in this race wait here.' : ''}</div><div class="mp-foot-btns">${
      st.isHost && (st.phase === 'countdown' || st.phase === 'racing') ? '<button class="btn" data-mp="end">End race for everyone</button>' : ''
    }<button class="btn" data-mp="garage">Garage</button></div>`;
    return this.panel('mp-live', head, body, foot);
  }

  /** Why the local player is watching rather than riding. */
  private watchReason(): string {
    const st = this.state;
    const me = this.self();
    if (me?.inRace && me.finished) return `You finished ${ordinal(me.place || 1)}. Watching the others.`;
    if (me?.inRace && me.retired) return 'You retired. Watching the rest of the race.';
    if (st.series && me && me.outRound > 0) return `You’re out (round ${me.outRound}). Watching round ${st.series.round}.`;
    if (st.series && me && me.outRound < 0) return 'You joined mid-series. You’ll ride in the next one.';
    return 'You joined mid-race. You’ll line up with everyone for the next one.';
  }

  // =====================================================================================
  // Spectating: the race through a chase camera on another rider
  // =====================================================================================

  private spectatorHtml(): string {
    const st = this.state;
    const zone = zoneMeta(st.zoneId);
    const racers = racersInOrder(st);
    const watchId = this.engine.spectateTargetId;
    const target = st.players.find((p) => p.id === watchId);
    const clock = this.engine.net.raceClock();
    const finishS = this.finishDistance();
    const jam = st.mode === 'jam';

    let status = '';
    if (st.loading) status = `Waiting for riders to load · ${st.loading.loaded}/${st.loading.total}`;
    else if (Number.isFinite(clock) && clock < 0) status = `Starting in ${Math.ceil(-clock)}s`;
    else if (Number.isFinite(clock)) status = `<b class="mp-mono">${formatClock(clock)}</b>`;
    if (st.raceEndsIn !== null) status += ` · closes in ${Math.ceil(st.raceEndsIn)}s`;

    const val = (p: RoomPlayer): string => {
      if (jam) return `${pts(p.score)} pts`;
      if (p.finishTime !== null) return formatTime(p.finishTime);
      if (p.left) return 'LEFT';
      if (p.retired) return 'OUT';
      return finishS > 0 ? `${Math.round(Math.max(0, Math.min(1, p.progress / finishS)) * 100)}%` : '';
    };
    const who = target
      ? `<i class="mp-swatch" style="--c:${safeColor(target.identity.livery?.primaryColor)}"></i><b class="mp-name-txt">${esc(target.identity.name)}</b><em>${target.place ? ordinal(target.place) : ''}${target.finished ? ' · finished' : ''} · ${val(target)}</em>`
      : `<b>Waiting for riders…</b>`;
    const rows = racers
      .map((p, i) => {
        const cls = ['mp-s-row', 'mp-spec-row', p.id === watchId ? 'watching' : '', p.self ? 'self' : '', p.left || p.retired ? 'out' : '', p.finished ? 'done' : ''].filter(Boolean).join(' ');
        const can = !p.self && !p.left && !p.retired;
        return `<button class="${cls}" ${can ? `data-mp="watch" data-id="${esc(p.id)}"` : 'disabled'} aria-pressed="${p.id === watchId}"><b>${p.place || i + 1}</b><i class="mp-swatch" style="--c:${safeColor(p.identity.livery?.primaryColor)}"></i><span class="mp-name-txt">${esc(p.identity.name)}</span>${p.finished ? '<span class="mp-tick">✓</span>' : ''}<em>${val(p)}</em></button>`;
      })
      .join('');
    const now = performance.now();
    const notices = this.notices
      .filter((n) => n.until > now)
      .map((n) => `<div class="mp-notice ${n.tone}">${n.name ? `<span class="mp-name-txt">${esc(n.name)}</span>` : ''}<span class="mp-notice-txt">${esc(n.text)}</span></div>`)
      .join('');
    const series = st.series ? ` · ROUND ${st.series.round}` : '';
    return `
      <div class="mp-spec-root" role="region" aria-label="Watching the race">
        <button class="mp-spec-tap" data-mp="spec-next" aria-label="Watch the next rider" tabindex="-1"></button>
        <div class="mp-spec-top">
          <div class="mp-spec-card">
            <div class="mp-spec-eyebrow"><i class="mp-live-dot"></i>WATCHING · ${esc(MODE_NAMES[st.mode].toUpperCase())}${series} · ${esc(zone.name.toUpperCase())}</div>
            <div class="mp-spec-who">${who}</div>
            <div class="mp-spec-status">${status}</div>
          </div>
          <div class="mp-spec-list" aria-label="Standings">${rows}</div>
        </div>
        <div class="mp-notices mp-spec-notices" aria-live="polite">${notices}</div>
        <div class="mp-spec-bottom">
          <div class="mp-spec-nav">
            <button class="btn mp-spec-arrow" data-mp="spec-prev" aria-label="Previous rider">‹</button>
            <span class="mp-spec-hint">${this.host.touchActive() ? 'Tap to switch rider' : '<kbd>←</kbd><kbd>→</kbd> switch rider'}</span>
            <button class="btn mp-spec-arrow" data-mp="spec-next" aria-label="Next rider">›</button>
          </div>
          <div class="mp-spec-foot">
            <span class="mp-spec-why">${esc(this.watchReason())}</span>
            <span class="mp-spec-btns">
              ${st.isHost ? `<button class="btn" data-mp="end">End ${st.series ? 'round' : 'race'}</button>` : ''}
              <button class="btn" data-mp="garage">Garage</button>
              <button class="btn danger" data-mp="leave">Leave</button>
            </span>
          </div>
        </div>
      </div>`;
  }

  // =====================================================================================
  // Standings tables
  // =====================================================================================

  /** Live (`final` false) or closed race standings. */
  private tableHtml(final: boolean): string {
    const st = this.state;
    const racers = racersInOrder(st);
    if (racers.length === 0) return `<div class="mp-empty">No riders in this race.</div>`;
    const best = racers.reduce<number | null>((m, p) => (p.finishTime !== null && (m === null || p.finishTime < m) ? p.finishTime : m), null);
    const finishS = this.finishDistance();
    const jam = st.mode === 'jam';
    const rows = racers
      .map((p, i) => {
        const place = p.place > 0 ? p.place : i + 1;
        let time: string;
        let gap: string;
        if (jam) {
          time = `${pts(p.score)}`;
          gap =
            p.finishTime !== null
              ? formatTime(p.finishTime)
              : final || p.left || p.retired
                ? '<span class="mp-dnf">DNF</span>'
                : finishS
                  ? `${Math.round(Math.max(0, Math.min(1, p.progress / finishS)) * 100)}%`
                  : '<span class="mp-riding">riding</span>';
        } else if (p.finishTime !== null) {
          time = formatTime(p.finishTime);
          gap = best !== null && p.finishTime > best ? `+${((Math.round(p.finishTime * 100) - Math.round(best * 100)) / 100).toFixed(2)}` : best !== null ? '—' : '';
        } else if (final || p.left || p.retired) {
          time = '<span class="mp-dnf">DNF</span>';
          gap = '';
        } else {
          time = finishS ? `${Math.round(Math.max(0, Math.min(1, p.progress / finishS)) * 100)}%` : `${Math.round(p.progress)} m`;
          gap = '<span class="mp-riding">riding</span>';
        }
        const tags = [p.self ? '<span class="mp-tag you">You</span>' : '', p.left ? '<span class="mp-tag left">Left</span>' : '', p.retired ? '<span class="mp-tag left">Retired</span>' : '', p.away && !p.left ? '<span class="mp-tag away">Away</span>' : '']
          .filter(Boolean)
          .join('');
        const outTag = st.series && p.outRound === st.series.round && final ? '<span class="mp-tag left">Out</span>' : '';
        const medal = p.finishTime !== null && place <= 3 ? ` m${place}` : '';
        const scoreCol = jam ? '' : p.finishTime !== null ? Math.round(p.score).toLocaleString() : final ? '—' : '';
        return `
          <div class="mp-tr${p.self ? ' self' : ''}${p.left || p.retired ? ' out' : ''}">
            <span class="mp-pl${medal}">${p.finishTime !== null || !final ? place : '—'}</span>
            <span class="mp-who"><i class="mp-swatch" style="--c:${safeColor(p.identity.livery?.primaryColor)}"></i><span class="mp-name-txt">${esc(p.identity.name)}</span>${tags}${outTag}${this.emoteChip(p.id)}</span>
            <span class="mp-num">${time}${p.finished ? ' <span class="mp-tick" aria-label="finished">✓</span>' : ''}</span>
            <span class="mp-num mp-gap">${gap}</span>
            <span class="mp-num mp-score">${scoreCol}</span>
          </div>`;
      })
      .join('');
    const head = jam
      ? `<span>#</span><span>Rider</span><span class="mp-num">Score</span><span class="mp-num mp-gap">${final ? 'Time' : 'Time / %'}</span><span class="mp-num mp-score"></span>`
      : `<span>#</span><span>Rider</span><span class="mp-num">${final ? 'Time' : 'Time / %'}</span><span class="mp-num mp-gap">Gap</span><span class="mp-num mp-score">Score</span>`;
    return `
      <div class="mp-table${final ? ' final' : ' live'}${jam ? ' jam' : ''}">
        <div class="mp-tr mp-th">${head}</div>
        ${rows}
      </div>`;
  }

  private finishDistance(): number {
    const w = this.engine.world;
    if (!w || w.zoneId !== this.state.zoneId || w.checkpoints.length === 0) return 0;
    return w.checkpoints[w.checkpoints.length - 1].s;
  }

  private resultsHeadHtml(): string {
    const st = this.state;
    const zone = zoneMeta(st.zoneId);
    const racers = racersInOrder(st);
    const winner = racers.find((p) => p.finishTime !== null);
    const name = (p: RoomPlayer): string => (p.self ? 'You' : esc(p.identity.name));
    let title = winner ? `${winner.self ? 'You win' : `${esc(winner.identity.name)} wins`}` : 'No finishers';
    let extra = winner?.finishTime != null ? ` <span class="mp-mono">${formatTime(winner.finishTime)}</span>` : '';
    let eyebrow = `RESULTS · ${esc(zone.name.toUpperCase())} · RACE ${st.raceId}`;
    if (st.mode === 'jam') {
      eyebrow = `TRICK JAM · ${esc(zone.name.toUpperCase())}`;
      extra = winner ? ` <span class="mp-mono">${pts(winner.score)} pts</span>` : '';
    }
    const se = st.series;
    if (se) {
      eyebrow = `ELIMINATION · ROUND ${se.round} · ${esc(zone.name.toUpperCase())}`;
      const champ = st.players.find((p) => p.id === se.winnerId);
      const out = se.lastOut.map((id) => st.players.find((p) => p.id === id)).filter((p): p is RoomPlayer => !!p);
      if (se.done) {
        title = champ ? (champ.self ? 'You win the series' : `${esc(champ.identity.name)} wins the series`) : 'Series over';
        extra = '';
      } else {
        title = out.length ? `${out.map(name).join(' & ')} ${out.length === 1 && !out[0].self ? 'is' : 'are'} out` : 'Nobody out — run it again';
        extra = '';
      }
    }
    return `
      <div class="panel-header mp-room-head" style="--zone:${safeColor(zone.accent, '#a3e635')}">
        <div class="mp-code-block">
          <div class="panel-eyebrow">${eyebrow}</div>
          <h2 class="mp-results-title">${title}${extra}</h2>
        </div>
      </div>`;
  }

  /** Elimination: who is still in, and when the next round starts. */
  private seriesLineHtml(): string {
    const st = this.state;
    const se = st.series;
    if (!se) return '';
    const me = this.self();
    const still = st.players.filter((p) => p.outRound === 0 && !p.left);
    const chips = still.map((p) => `<span class="mp-still${p.self ? ' self' : ''}">${esc(p.identity.name)}</span>`).join('');
    let line: string;
    if (se.done) line = `Series over after ${se.round} round${se.round === 1 ? '' : 's'}.`;
    else if (se.nextIn !== null) line = `Round ${se.round + 1} starts in <b>${Math.ceil(se.nextIn)}s</b>${me && me.outRound !== 0 ? ' — you’ll watch it' : ''}`;
    else line = `Round ${se.round + 1} is next.`;
    return `<div class="mp-series"><span class="mp-series-line">${line}</span>${se.done ? '' : `<span class="mp-series-still"><small>Still in</small>${chips}</span>`}</div>`;
  }

  private resultsBodyHtml(): string {
    const me = this.self();
    const st = this.state;
    let mine = '';
    if (me && me.inRace) {
      if (st.mode === 'jam') {
        mine =
          me.finishTime !== null
            ? `<div class="mp-mine">You placed <b>${ordinal(me.place || 1)}</b> with <b class="mp-mono">${pts(me.score)}</b> points</div>`
            : `<div class="mp-mine dim">You didn’t finish this one, so your score doesn’t count.</div>`;
      } else {
        mine =
          me.finishTime !== null
            ? `<div class="mp-mine">You finished <b>${ordinal(me.place || 1)}</b> in <b class="mp-mono">${formatTime(me.finishTime)}</b></div>`
            : `<div class="mp-mine dim">You didn’t finish this one.</div>`;
      }
      if (st.series && me.outRound === st.series.round) mine += `<div class="mp-mine dim">You’re out of the series${st.series.done ? '' : ' — watch the rest from here'}.</div>`;
    }
    return `${mine}${this.tableHtml(true)}`;
  }

  private resultsFootHtml(): string {
    const st = this.state;
    const hostP = st.players.find((p) => p.host);
    const se = st.series;
    const running = !!se && !se.done;
    if (st.isHost) {
      return `
        <div class="mp-foot-note">${running ? 'The next round starts by itself.' : 'Run it back, or pick another trail in the lobby.'}</div>
        <div class="mp-foot-btns">
          <button class="btn danger" data-mp="leave">Leave</button>
          <button class="btn" data-mp="to-lobby">${running ? 'End series' : 'Back to lobby'}</button>
          <button class="btn lime mp-big" data-mp="again">${running ? 'Next round now →' : se ? 'New series →' : st.mode === 'jam' ? 'Jam again →' : 'Race again →'}</button>
        </div>`;
    }
    return `
      <div class="mp-foot-note"><i class="mp-live-dot idle"></i>${running ? 'Next round starts by itself…' : `Waiting for ${hostP ? esc(hostP.identity.name) : 'the host'} to start the next race…`}</div>
      <div class="mp-foot-btns"><button class="btn danger" data-mp="leave">Leave room</button></div>`;
  }

  // =====================================================================================
  // Riding: countdown, standings, rider markers, notices, finish / results cards
  // =====================================================================================

  /** Extra markup inside the progress bar (rider markers). */
  public progressMarkersHtml(): string {
    return this.inRoom() ? `<div class="mp-marks" id="mp-marks"></div>` : '';
  }

  /** The other riders in the race, by distance down the trail, for the course map. */
  public mapRiders(): { s: number; color: string }[] {
    const st = this.state;
    if (st.status !== 'in_room') return [];
    const finishS = this.finishDistance();
    const out: { s: number; color: string }[] = [];
    for (const p of st.players) {
      if (p.self || p.left || p.retired || !p.inRace) continue;
      out.push({ s: p.finished ? finishS : Math.max(0, Math.min(finishS, p.progress)), color: safeColor(p.identity.livery?.primaryColor) });
    }
    return out;
  }

  /** The line under the timer: replaces the solo medal target in a race. */
  public targetHtml(): string {
    return `<span id="mp-target"></span>`;
  }

  public ridingLayerHtml(): string {
    if (!this.inRoom()) return '';
    return `
      <div class="mp-layer" id="mp-layer">
        <div class="mp-standings" id="mp-standings" aria-label="Live standings"></div>
        <div class="mp-notices" id="mp-notices" aria-live="polite"></div>
        <div class="mp-countdown" id="mp-countdown" aria-live="assertive"></div>
        <div class="mp-bellwrap" id="mp-bellwrap"></div>
        <div id="mp-overlay"></div>
      </div>`;
  }

  public pauseHtml(): string {
    const st = this.state;
    const zone = getZoneMeta(this.engine.currentZoneId);
    return `
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window pause-window mp-pause">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">ROOM ${esc(st.roomCode ?? '')} · ${zone.name.toUpperCase()}</div>
              <h2>Paused</h2>
            </div>
            <button class="btn lime" data-pause-act="resume">Resume →</button>
          </div>
          <div class="panel-body pause-body">
            <div class="pause-actions-col">
              <div class="mp-live-note warn"><i class="mp-live-dot"></i><span>Race clock still running</span><b class="mp-mono" id="mp-pause-clock"></b></div>
              <button class="btn" data-pause-act="checkpoint">Rewind a Few Seconds</button>
              <button class="btn" data-pause-act="camera">Switch Camera</button>
              <button class="btn" data-pause-act="settings">Settings</button>
              <button class="btn" data-pause-act="mp-retire">${this.canRetire() ? 'Retire to Lobby' : 'Back to Lobby'}</button>
              ${st.isHost && (st.phase === 'countdown' || st.phase === 'racing') ? `<button class="btn" data-pause-act="mp-end">End Race for Everyone</button>` : ''}
              <button class="btn danger" data-pause-act="mp-leave">Leave Room</button>
            </div>
            <div class="mp-pause-table" id="mp-pause-table"></div>
          </div>
        </div>
      </div>`;
  }

  /** Pause-menu actions that belong to the room. Returns true if handled. */
  public handlePauseAction(act: string | undefined): boolean {
    if (act === 'mp-retire') {
      // Still racing: retire (the engine leaves the race when the room says so). Already finished,
      // or the race has closed: there is nothing to retire from, so just go back to the room panel.
      if (this.canRetire()) this.engine.net.retire();
      else this.engine.openMenu();
      return true;
    }
    if (act === 'mp-end') {
      this.engine.net.endRace();
      this.engine.togglePause(false); // the results card replaces the pause menu
      return true;
    }
    if (act === 'mp-leave') {
      this.leave();
      return true;
    }
    return false;
  }

  /** The local rider is in a running race and has neither finished nor retired. */
  private canRetire(): boolean {
    const st = this.state;
    const me = this.self();
    return st.status === 'in_room' && (st.phase === 'countdown' || st.phase === 'racing') && !!me?.inRace && !me.finished && !me.retired && !this.localFinished();
  }

  /** Called right after the riding shell is (re)built. */
  public bindRiding(root: HTMLElement): void {
    this.layer = root.querySelector<HTMLElement>('#mp-layer');
    const q = (id: string): HTMLElement | null => root.querySelector<HTMLElement>(`#${id}`);
    this.refs = {
      standings: q('mp-standings'),
      notices: q('mp-notices'),
      countdown: q('mp-countdown'),
      overlay: q('mp-overlay'),
      marks: q('mp-marks'),
      target: q('mp-target'),
      pauseClock: q('mp-pause-clock'),
      pauseTable: q('mp-pause-table'),
      bell: q('mp-bellwrap'),
    };
    this.cache = {};
    if (this.layer) this.layer.addEventListener('click', (ev) => this.onClick(ev));
    this.tick();
  }

  private put(key: string, el: HTMLElement | null, html: string): void {
    if (!el || this.cache[key] === html) return;
    this.cache[key] = html;
    el.innerHTML = html;
  }

  /** Every HUD tick while riding (and on every room change). Everything here is derived from state + raceClock(). */
  public tick(): void {
    if (this.engine.mode !== 'riding') return;
    const r = this.refs;
    if (!r.target && !this.layer) return;
    if ((r.target && !r.target.isConnected) || (this.layer && !this.layer.isConnected)) return;
    const st = this.state;
    const inRoom = st.status === 'in_room';
    const paused = this.engine.paused;
    const now = performance.now();
    const clock = inRoom ? this.engine.net.raceClock() : NaN;
    const me = this.self();
    const racers = inRoom ? racersInOrder(st) : [];
    const lined = this.racing();

    // ---- line under the timer ----
    let target = '';
    if (inRoom) {
      const n = racers.length;
      const label = st.series ? `ROUND ${st.series.round}` : st.mode === 'jam' ? 'JAM' : 'RACE';
      if (st.phase === 'results') target = st.series ? `ROUND ${st.series.round} CLOSED` : `${label} CLOSED`;
      else if (me && me.place > 0 && Number.isFinite(clock) && clock >= 0) target = `${st.series ? `${label} · ` : ''}${ordinal(me.place).toUpperCase()} OF ${n}${st.mode === 'jam' ? ` · ${pts(me.score)} PTS` : ''}`;
      else target = `${label} · ${n} RIDER${n === 1 ? '' : 'S'}`;
      if (st.raceEndsIn !== null && st.phase === 'racing') target += ` · CLOSES ${Math.ceil(st.raceEndsIn)}s`;
    }
    this.put('target', r.target, esc(target));

    // ---- countdown: from the shared clock only ----
    let cd = '';
    const modeLine = `<div class="mp-cd-mode">${MODE_NAMES[st.mode]}${st.series ? ` · Round ${st.series.round}` : ''}</div>`;
    if (inRoom && lined && !paused && st.loading && st.phase === 'countdown') {
      // The host holds the 3-2-1 until everyone's trail has loaded.
      const names = racers.map((p) => `<span class="${p.self ? 'me ' : ''}${p.loaded ? 'ok' : 'wait'}">${esc(p.identity.name)}</span>`).join('');
      cd = `<div class="mp-cd ready">${modeLine}<div class="mp-cd-lbl">Waiting for riders</div><div class="mp-cd-sub">${st.loading.loaded}/${st.loading.total} loaded · starting anyway in ${st.loading.endsIn}s</div><div class="mp-cd-riders">${names}</div></div>`;
    } else if (inRoom && lined && !paused && Number.isFinite(clock) && (st.phase === 'countdown' || st.phase === 'racing') && clock < 0.9) {
      if (clock < -3) {
        const names = racers.map((p) => `<span${p.self ? ' class="me"' : ''}>${esc(p.identity.name)}${this.emoteChip(p.id)}</span>`).join('');
        cd = `<div class="mp-cd ready">${modeLine}<div class="mp-cd-lbl">Get ready</div><div class="mp-cd-sub">Starting in ${Math.ceil(-clock)}s · hold your brakes · ${kbd('bell')} bell</div><div class="mp-cd-riders">${names}</div></div>`;
      } else if (clock < 0) {
        const n = Math.ceil(-clock);
        cd = `<div class="mp-cd num n${n}" data-n="${n}">${n}</div>`;
      } else {
        cd = `<div class="mp-cd go">GO</div>`;
      }
    }
    this.put('cd', r.countdown, cd);

    // ---- overlay: finished-and-waiting, or results ----
    let overlayKey = '';
    if (inRoom && st.phase === 'results') overlayKey = `results:${st.raceId}:${st.isHost}:${st.series?.done ?? ''}`;
    else if (inRoom && this.localFinished() && (st.phase === 'racing' || st.phase === 'countdown')) overlayKey = `finish:${st.raceId}`;
    if (this.cache.overlayKey !== overlayKey) {
      this.cache.overlayKey = overlayKey;
      delete this.cache.ovTable;
      delete this.cache.ovCloses;
      delete this.cache.ovPlace;
      if (r.overlay) r.overlay.innerHTML = overlayKey ? this.overlayShellHtml(overlayKey.split(':')[0] as 'results' | 'finish') : '';
    }
    if (overlayKey && r.overlay) {
      const ov = r.overlay;
      if (overlayKey.startsWith('results')) {
        this.put('ovTable', ov.querySelector<HTMLElement>('#mp-ov-table'), this.resultsBodyHtml());
        this.put('ovSeries', ov.querySelector<HTMLElement>('#mp-ov-series'), this.seriesLineHtml());
      } else {
        this.put('ovTable', ov.querySelector<HTMLElement>('#mp-ov-table'), this.tableHtml(false));
        const closes = st.raceEndsIn !== null ? `Race closes in <b>${Math.ceil(Math.max(0, st.raceEndsIn))}s</b>` : 'Waiting for the others to finish…';
        this.put('ovCloses', ov.querySelector<HTMLElement>('#mp-ov-closes'), closes);
        const place = me && me.place > 0 ? me.place : 0;
        this.put('ovPlace', ov.querySelector<HTMLElement>('#mp-ov-place'), place ? `${place}<small>${ordinal(place).slice(-2)}</small>` : '✓');
        this.put('ovSub', ov.querySelector<HTMLElement>('#mp-ov-sub'), place ? `${ordinal(place)} of ${racers.length} so far${st.mode === 'jam' && me ? ` · ${pts(me.score)} pts` : ''}` : 'Finished');
        const riding = racers.some((p) => !p.self && !p.finished && !p.left && !p.retired);
        this.put('ovWatch', ov.querySelector<HTMLElement>('#mp-ov-watch'), riding ? '<button class="btn" data-mp="watch-live">Watch the others →</button>' : '');
      }
    }

    // ---- bell (touch / click; B and the pad's d-pad up work too) ----
    const canRing = inRoom && lined && !paused && !overlayKey && (st.phase === 'countdown' || st.phase === 'racing') && !!me?.inRace && !me.finished && !me.retired;
    const flash = now < this.bellFlashUntil;
    this.put(
      'bell',
      r.bell,
      canRing ? `<button class="mp-bell${flash ? ' rung' : ''}" data-mp="bell" aria-label="Ring your bell">${BELL_SVG}${this.host.touchActive() ? '' : kbd('bell')}</button>` : '',
    );


    // ---- compact standings ----
    // Before GO everyone is on 0%: the countdown card lists the riders instead.
    const showStandings = inRoom && !paused && !overlayKey && racers.length > 0 && !(Number.isFinite(clock) && clock < 0) && st.phase !== 'countdown';
    let sHtml = '';
    if (showStandings) sHtml = this.miniStandingsHtml(racers);
    this.put('stand', r.standings, sHtml);

    // ---- markers on the progress bar ----
    if (r.marks) {
      const finishS = this.finishDistance();
      let marks = '';
      if (inRoom && finishS > 0) {
        for (const p of racers) {
          if (p.self || p.left) continue;
          const f = p.finished ? 1 : Math.max(0, Math.min(1, p.progress / finishS));
          marks += `<i class="mp-mark${p.away ? ' away' : ''}" style="left:${(f * 100).toFixed(1)}%;--c:${safeColor(p.identity.livery?.primaryColor)}" title="${esc(p.identity.name)}"></i>`;
        }
      }
      this.put('marks', r.marks, marks);
    }

    // ---- notices ----
    this.notices = this.notices.filter((n) => n.until > now);
    const nHtml = paused || overlayKey ? '' : this.notices.map((n) => `<div class="mp-notice ${n.tone}">${n.name ? `<span class="mp-name-txt">${esc(n.name)}</span>` : ''}<span class="mp-notice-txt">${esc(n.text)}</span></div>`).join('');
    this.put('notices', r.notices, nHtml);

    // ---- pause menu ----
    if (paused && r.pauseClock && r.pauseClock.isConnected) {
      this.put('pclock', r.pauseClock, Number.isFinite(clock) && clock >= 0 ? formatClock(clock) : '');
      this.put('ptable', r.pauseTable, inRoom ? `<div class="trick-list-title">Live standings</div>${this.tableHtml(false)}` : '');
    }
  }

  private miniStandingsHtml(racers: RoomPlayer[]): string {
    const touch = this.host.touchActive();
    const short = window.innerHeight < 521 || window.innerWidth <= 720 || touch;
    // Small screens: the top three plus you, so the list never reaches the thumbstick.
    let shown = racers;
    const limit = short ? 4 : MAX_RIDERS;
    if (racers.length > limit) {
      const meIdx = racers.findIndex((p) => p.self);
      shown = racers.slice(0, limit - 1);
      shown.push(meIdx >= limit - 1 ? racers[meIdx] : racers[limit - 1]);
    }
    const leaderT = racers.find((p) => p.finishTime !== null)?.finishTime ?? null;
    const finishS = this.finishDistance();
    return shown
      .map((p, i) => {
        const place = p.place > 0 ? p.place : i + 1;
        let val: string;
        if (p.left) val = 'LEFT';
        else if (p.retired) val = 'OUT';
        else if (this.state.mode === 'jam') val = pts(p.score);
        else if (p.finishTime !== null) val = leaderT !== null && p.finishTime > leaderT ? `+${(p.finishTime - leaderT).toFixed(1)}` : formatTime(p.finishTime);
        else if (p.away) val = 'AWAY';
        else if (finishS > 0) val = `${Math.round(Math.max(0, Math.min(1, p.progress / finishS)) * 100)}%`;
        else val = '';
        const cls = ['mp-s-row', p.self ? 'self' : '', p.left || p.retired ? 'out' : '', p.away ? 'away' : '', p.finished ? 'done' : ''].filter(Boolean).join(' ');
        return `<div class="${cls}"><b>${place}</b><i class="mp-swatch" style="--c:${safeColor(p.identity.livery?.primaryColor)}"></i><span class="mp-name-txt">${esc(p.identity.name)}</span>${p.finished ? '<span class="mp-tick">✓</span>' : ''}<em>${val}</em></div>`;
      })
      .join('');
  }

  private overlayShellHtml(kind: 'results' | 'finish'): string {
    if (kind === 'results') {
      return `
        <div class="panel-backdrop pointer-auto mp-over">
          <div class="panel-window mp-window mp-results-window">
            ${this.resultsHeadHtml()}
            <div class="panel-body"><div id="mp-ov-table"></div><div class="mp-ov-series" id="mp-ov-series"></div>${this.emoteBarHtml()}</div>
            <div class="mp-foot">${this.resultsFootHtml()}</div>
          </div>
        </div>`;
    }
    const st = this.state;
    const zone = getZoneMeta(st.zoneId);
    const me = this.self();
    const time = me?.finishTime ?? this.localFinish?.time ?? 0;
    return `
      <div class="panel-backdrop pointer-auto mp-over">
        <div class="panel-window fin mp-window mp-finish-window">
          <div class="fin-head" style="--zone:${zone.accent}">
            <div class="fin-medal mp-place" id="mp-ov-place"></div>
            <div>
              <div class="fin-zone">${esc(zone.name)} · Finished</div>
              <div class="fin-time">${formatTime(time)}${st.mode === 'jam' ? ` <small class="mp-fin-pts">${pts(me?.score ?? this.localFinish?.score ?? 0)} pts</small>` : ''}</div>
              <div class="fin-sub" id="mp-ov-sub"></div>
            </div>
          </div>
          <div class="panel-body">
            <div class="mp-closes" id="mp-ov-closes"></div>
            <div id="mp-ov-table"></div>
          </div>
          <div class="mp-foot">
            <div class="mp-foot-note">Results appear when the ${st.series ? 'round' : st.mode === 'jam' ? 'jam' : 'race'} closes.</div>
            <div class="mp-foot-btns"><span id="mp-ov-watch"></span><button class="btn danger" data-mp="leave">Leave room</button></div>
          </div>
        </div>
      </div>`;
  }

  private notify(name: string, text: string, tone: Notice['tone']): void {
    this.notices.push({ name, text, tone, until: performance.now() + NOTICE_MS });
    if (this.notices.length > NOTICE_MAX) this.notices.splice(0, this.notices.length - NOTICE_MAX);
    this.tick();
  }

  // =====================================================================================
  // Actions
  // =====================================================================================

  private onInput(ev: Event): void {
    const t = ev.target as HTMLInputElement;
    if (t.id === 'mp-name') {
      this.nameDraft = t.value;
    } else if (t.id === 'mp-code') {
      const code = parseRoomInput(t.value);
      this.codeDraft = code;
      if (t.value !== code) t.value = code;
      const btn = this.menuHost?.querySelector<HTMLButtonElement>('#mp-join-btn');
      if (btn) btn.disabled = !isValidRoomCode(code);
      const hint = this.menuHost?.querySelector<HTMLElement>('#mp-code-hint');
      if (hint) hint.textContent = this.codeHint(code);
      // Keep the cached markup in step so a later refresh does not think nothing changed.
      this.menuHtml = '';
    }
  }

  private onClick(ev: Event): void {
    const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-mp]');
    if (t) {
      if ((t as HTMLButtonElement).disabled) return;
      this.act(t.dataset.mp ?? '', t);
      return;
    }
    const box = (ev.target as HTMLElement).closest<HTMLInputElement>('.mp-linkbox');
    if (box) box.select();
  }

  private act(action: string, el: HTMLElement): void {
    const net = this.engine.net;
    switch (action) {
      case 'close':
        this.dialogOpen = false;
        this.fromLink = false;
        this.entryMsg = null;
        this.flushName();
        this.host.render();
        return;
      case 'create':
        this.flushName();
        this.start({ kind: 'create' });
        return;
      case 'join':
        this.flushName();
        this.doJoin();
        return;
      case 'cancel':
        this.leave();
        this.dialogOpen = true;
        this.refreshMenu();
        return;
      case 'back':
        this.errorAcked = true;
        this.dialogOpen = true;
        net.leave();
        this.refreshMenu();
        return;
      case 'retry':
        if (this.lastAction) this.perform(this.lastAction);
        return;
      case 'copy':
        void this.shareLink();
        return;
      case 'leave':
        this.leave();
        if (this.engine.mode === 'menu') this.host.render();
        return;
      case 'ready': {
        const me = this.self();
        net.setReady(!(me?.ready ?? false));
        this.refreshMenu();
        return;
      }
      case 'start':
        net.startRace();
        return;
      case 'again':
        net.startRace();
        return;
      case 'end':
        net.endRace();
        return;
      case 'to-lobby':
        net.returnToLobby();
        return;
      case 'garage':
        this.engine.openGarage();
        return;
      case 'zone': {
        const id = el.dataset.zone as ZoneId | undefined;
        if (id && this.state.isHost && ZONES.some((z) => z.id === id) && id !== this.state.zoneId) {
          net.setZone(id);
          net.setCondition?.(roomConditionForZone(id, this.state.cond));
          this.refreshMenu();
        }
        return;
      }
      case 'zone-daily':
      case 'zone-random': {
        if (!this.state.isHost || !genTrailsAvailable()) return;
        const id = action === 'zone-daily' ? dailyZoneId() : randomZoneId();
        if (isZoneId(id) && id !== this.state.zoneId) {
          net.setZone(id);
          net.setCondition?.(roomConditionForZone(id, this.state.cond));
          this.refreshMenu();
        }
        return;
      }
      case 'mode': {
        const m = el.dataset.m as GameMode | undefined;
        if (m && GAME_MODES.includes(m) && this.state.isHost) {
          net.setMode(m);
          this.refreshMenu();
        }
        return;
      }
      case 'emote': {
        const k = el.dataset.k as ReactionKind | undefined;
        if (k && EMOTES.includes(k) && !net.react(k)) {
          el.classList.add('wait');
          window.setTimeout(() => el.classList.remove('wait'), 400);
        }
        return;
      }
      case 'bell':
        this.engine.ringBell();
        return;
      case 'spec-prev':
        this.engine.spectateCycle(-1);
        return;
      case 'spec-next':
        this.engine.spectateCycle(1);
        return;
      case 'watch':
        if (el.dataset.id) this.engine.spectatePick(el.dataset.id);
        return;
      case 'watch-live':
        // Finished: leave the finish card and watch the rest live (the race keeps our result).
        this.engine.openMenu();
        return;
      default:
        return;
    }
  }

  private doJoin(): void {
    const input = this.menuHost?.querySelector<HTMLInputElement>('#mp-code');
    const code = parseRoomInput(input ? input.value : this.codeDraft);
    this.codeDraft = code;
    if (!isValidRoomCode(code)) {
      const hint = this.menuHost?.querySelector<HTMLElement>('#mp-code-hint');
      if (hint) {
        hint.textContent = 'Room codes are five characters, like K7MQX.';
        hint.classList.add('bad');
      }
      input?.focus();
      return;
    }
    this.start({ kind: 'join', code });
  }

  /** Create / join, going through the first-run briefing first if it has not been seen. */
  private start(a: PendingAction): void {
    if (!this.engine.profile.seenIntro) {
      this.introAction = a;
      this.dialogOpen = false;
      this.host.openIntro();
      return;
    }
    this.perform(a);
  }

  private perform(a: PendingAction): void {
    // No network at all: say so now rather than spin until the room times out (src/pwa/offline.ts).
    if (roomNeedsNetwork()) {
      this.entryMsg = OFFLINE_ROOM_MESSAGE;
      this.dialogOpen = true;
      this.refreshMenu();
      return;
    }
    this.lastAction = a;
    this.entryMsg = null;
    this.errorAcked = false;
    this.selfLeaving = false;
    this.copyNote = null;
    this.dialogOpen = true;
    const net = this.engine.net;
    if (a.kind === 'create') {
      const cur = this.engine.currentZoneId;
      const zone = ZONES.some((z) => z.id === cur) || (isGenerated(cur) && isZoneId(cur)) ? cur : 'honey_run';
      const code = net.createRoom(this.engine.getRiderIdentity(), zone);
      net.setDifficulty?.(selectedLevel(this.engine.profile)); // the room starts at the host's own rider level
      if (code) this.setUrlRoom(code);
    } else {
      net.joinRoom(a.code, this.engine.getRiderIdentity());
    }
    this.refreshMenu();
  }

  public leave(): void {
    this.selfLeaving = true;
    this.dialogOpen = false;
    this.fromLink = false;
    this.copyNote = null;
    this.localFinish = null;
    this.setUrlRoom(null);
    this.engine.net.leave();
    // A session that is already idle will not send left_room.
    if (this.state.status === 'idle') this.selfLeaving = false;
  }

  private flushName(): void {
    const el = this.menuHost?.querySelector<HTMLInputElement>('#mp-name');
    if (el) this.saveName(el.value);
  }

  private saveName(raw: string): void {
    const v = raw.trim();
    if (v) this.engine.setPlayerName(v);
    this.nameDraft = null;
  }

  // =====================================================================================
  // Invite link
  // =====================================================================================

  public inviteLink(code: string): string {
    const u = new URL(window.location.href);
    // Keep the connection choice (?relay= / ?net=) so the friend ends up on the same network path.
    const keep: [string, string][] = [];
    for (const k of ['relay', 'net']) {
      const v = u.searchParams.get(k);
      if (v !== null) keep.push([k, v]);
    }
    // The online server didn't answer when this room was made, so it went peer-to-peer: send the
    // friend the same way, or they'd look for the room on the server.
    if (!keep.length && this.engine.net.state.transport === 'p2p' && chooseTransport().kind === 'relay') {
      keep.push(['net', 'p2p']);
    }
    u.search = '';
    u.hash = '';
    for (const [k, v] of keep) u.searchParams.set(k, v);
    u.searchParams.set('room', code);
    return u.toString();
  }

  private canNativeShare(): boolean {
    return this.host.touchActive() && typeof navigator.share === 'function';
  }

  private async shareLink(): Promise<void> {
    const code = this.state.roomCode;
    if (!code) return;
    const link = this.inviteLink(code);
    if (this.canNativeShare()) {
      try {
        await navigator.share({ title: 'Loamline', text: `Race me on Loamline — room ${code}`, url: link });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
        // Share sheet unavailable: fall back to the clipboard.
      }
    }
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = this.legacyCopy(link);
    this.setCopyNote(ok ? { ok: true, text: `Link copied — send it to your friends.` } : { ok: false, text: 'Couldn’t copy automatically. Copy this link:', link });
  }

  private legacyCopy(text: string): boolean {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  private setCopyNote(n: { ok: boolean; text: string; link?: string }): void {
    this.copyNote = n;
    window.clearTimeout(this.copyNoteTimer);
    if (n.ok) {
      this.copyNoteTimer = window.setTimeout(() => {
        this.copyNote = null;
        this.refreshMenu();
      }, 3200);
    }
    this.refreshMenu();
    if (!n.ok) {
      const box = this.menuHost?.querySelector<HTMLInputElement>('.mp-linkbox');
      box?.focus();
      box?.select();
    }
  }

  /** Keep `?room=CODE` in the address while in a room (reload rejoins; the address bar is the invite). */
  private setUrlRoom(code: string | null): void {
    try {
      const u = new URL(window.location.href);
      const cur = u.searchParams.get('room');
      if (code === null && cur === null) return;
      if (code !== null && cur === code) return;
      if (code === null) u.searchParams.delete('room');
      else u.searchParams.set('room', code);
      window.history.replaceState(window.history.state, '', u.toString());
    } catch {
      /* sandboxed / file: URL */
    }
  }
}

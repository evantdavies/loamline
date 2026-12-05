/**
 * World boards: the client for the leaderboard API that the relay process serves
 * (relay/lan-host.mjs with LEADERBOARD_DB set). Every time on a board is the server's own re-run of
 * the run's proof, so this client only carries proofs up and boards down.
 *
 * - Every call has a timeout and resolves to a result object (`ok: true` or an `LbError`); nothing
 *   throws into the UI.
 * - Reads (records, boards) are cached for a minute; a successful submit drops the cached copies
 *   of its board.
 * - Untrusted data from the server is checked and cleaned here (names, ids, numbers) before the UI
 *   sees it.
 *
 * Where the API lives (first match), see `resolveBase`:
 *   localStorage `loamline_lb_base`   test hook: a base URL, or "off"
 *   ?net=local / ?net=p2p             the page keeps off the relay, so no boards either
 *   <meta name="loamline-relay">      the page was served by the relay itself (LAN host)
 *   VITE_RELAY_URL (build time)       wss://host → https://host, ws://host → http://host
 * With none of these the feature hides itself.
 */
import { sanitizeName } from '../share/names';
import type { BoardLevel } from '../verify/rules';

export type LbErrorCode =
  // from the server (COMMON contract)
  | 'rules'
  | 'busy'
  | 'rate'
  | 'invalid'
  | 'name'
  | 'ineligible'
  | 'bad'
  // client side
  | 'off' // no relay configured, or the relay has no boards (404)
  | 'missing' // that entry (its ghost) is not on the board any more
  | 'network' // could not reach it (also what a browser reports for a CORS refusal)
  | 'offline' // the browser says it is offline
  | 'timeout'
  | 'server'; // 5xx or an answer that is not the API's

export interface LbError {
  ok: false;
  code: LbErrorCode;
  reason: string;
  status?: number;
}

export interface LbInfo {
  ok: true;
  rules: string;
  season: number;
  accepting: boolean;
}

export interface SubmitOk {
  ok: true;
  board: string;
  timeCs: number;
  rank: number;
  total: number;
  personalBest: boolean;
  previousCs: number | null;
  entryId: string;
}

export interface BoardEntry {
  rank: number;
  id: string;
  name: string;
  timeCs: number;
  bikeId: string;
  /** UTC yyyy-mm-dd of the entry. */
  day: string;
}

export interface BoardOk {
  ok: true;
  board: string;
  total: number;
  entries: BoardEntry[];
  you: { rank: number; id: string; timeCs: number } | null;
}

export interface RecordRow {
  zone: string;
  sig: string;
  cond: string;
  timeCs: number;
  name: string;
  id: string;
}

export interface RecordsOk {
  ok: true;
  records: RecordRow[];
}

export interface GhostOk {
  ok: true;
  code: string;
}

export interface BoardQuery {
  zone: string;
  sig: string;
  cond: string;
  level: BoardLevel;
}

/** Codes worth trying again later: the run is fine, the server or the connection is not. */
export function isRetryable(code: LbErrorCode): boolean {
  return code === 'busy' || code === 'rate' || code === 'network' || code === 'offline' || code === 'timeout' || code === 'server' || code === 'off';
}

// ------------------------------------------------------------------ base URL

/**
 * The API's base for a relay address: `wss://host[/path]` → `https://host[/path]`, `ws://` →
 * `http://`; http(s) pass through. No trailing slash, no query. Anything else → null.
 */
export function baseFromRelay(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.trim();
  if (!s) return null;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  const proto = u.protocol === 'wss:' || u.protocol === 'https:' ? 'https:' : u.protocol === 'ws:' || u.protocol === 'http:' ? 'http:' : '';
  if (!proto || !u.host) return null;
  return `${proto}//${u.host}${u.pathname.replace(/\/+$/, '')}`;
}

export interface BaseSources {
  /** localStorage `loamline_lb_base` (test hook): a URL, or "off". */
  override?: string | null;
  /** The page's query string. */
  search?: string;
  /** Content of `<meta name="loamline-relay">`, '' when present but empty, null when absent. */
  meta?: string | null;
  /** The page's own origin (for an empty meta). */
  origin?: string;
  /** VITE_RELAY_URL. */
  build?: string | null;
}

/** Where the API lives, or null when the feature is off. See the file header for the order. */
export function resolveBase(src: BaseSources): string | null {
  const ov = typeof src.override === 'string' ? src.override.trim() : '';
  if (ov) return ov.toLowerCase() === 'off' ? null : baseFromRelay(ov);
  try {
    const net = new URLSearchParams(src.search ?? '').get('net');
    if (net === 'local' || net === 'p2p') return null;
  } catch {
    // an unreadable query is no instruction
  }
  if (typeof src.meta === 'string') return baseFromRelay(src.meta.trim() || src.origin || '');
  return baseFromRelay(src.build ?? '');
}

const BASE_KEY = 'loamline_lb_base';

function buildRelayUrl(): string {
  try {
    return import.meta.env.VITE_RELAY_URL ?? '';
  } catch {
    return ''; // not a Vite build (node tests)
  }
}

/** The base for this page (browser only). */
export function pageBase(): string | null {
  let override: string | null = null;
  try {
    override = localStorage.getItem(BASE_KEY);
  } catch {
    override = null;
  }
  try {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="loamline-relay"]');
    return resolveBase({ override, search: location.search, meta: meta ? meta.content : null, origin: location.origin, build: buildRelayUrl() });
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ player id

const PLAYER_KEY = 'loamline_lb_player';
const PLAYER_RE = /^[0-9a-f]{32}$/;

export interface KeyStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

/**
 * The player's random id: 32 hex characters, made once and kept in localStorage. Not personal (the
 * server stores only its hash), but it is the key to the player's board entries. '' when the
 * browser has no secure random source.
 */
export function loadPlayerId(store: KeyStore | null, random: ((b: Uint8Array) => void) | null): string {
  try {
    const v = store?.getItem(PLAYER_KEY) ?? null;
    if (v && PLAYER_RE.test(v)) return v;
  } catch {
    // unreadable storage: make one for this visit
  }
  if (!random) return '';
  const b = new Uint8Array(16);
  try {
    random(b);
  } catch {
    return '';
  }
  const id = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  try {
    store?.setItem(PLAYER_KEY, id);
  } catch {
    // kept for this visit only
  }
  return id;
}

// ------------------------------------------------------------------ the client

export interface ClientDeps {
  base: string | null;
  fetch?: typeof fetch;
  /** Player id (see loadPlayerId). */
  player?: () => string;
  now?: () => number;
  /** false when the browser knows it is offline. */
  online?: () => boolean;
  /** Milliseconds: reads, submits. */
  timeouts?: { read?: number; submit?: number };
  cacheMs?: number;
}

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const CODE_RE = /^[A-Za-z0-9_-]{8,60000}$/;
const SERVER_CODES: ReadonlySet<string> = new Set(['rules', 'busy', 'rate', 'invalid', 'name', 'ineligible', 'bad']);

const int = (v: unknown, lo: number, hi: number): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : null);
const MAX_CS = 360_000; // an hour

const err = (code: LbErrorCode, reason: string, status?: number): LbError => ({ ok: false, code, reason, ...(status !== undefined ? { status } : {}) });

/** Words for a code when the server gave none (or its answer was not the API's). */
function defaultReason(code: LbErrorCode): string {
  switch (code) {
    case 'rules':
      return 'This version of the game does not match the world board.';
    case 'busy':
      return 'The world board is busy.';
    case 'rate':
      return 'Too many posts at once.';
    case 'invalid':
      return 'The world board could not verify this run.';
    case 'name':
      return 'That name is not allowed.';
    case 'ineligible':
      return 'This run cannot go on a world board.';
    case 'bad':
      return 'The world board did not understand the request.';
    case 'off':
      return 'World boards are not available.';
    case 'missing':
      return 'That ghost is not on the board any more.';
    case 'offline':
      return 'You are offline.';
    case 'timeout':
      return 'The world board did not answer in time.';
    case 'network':
      return 'Could not reach the world board.';
    default:
      return 'The world board had a problem.';
  }
}

export class WorldBoardClient {
  public readonly base: string | null;
  private fetchFn: typeof fetch | null;
  private player: () => string;
  private now: () => number;
  private online: () => boolean;
  private readMs: number;
  private submitMs: number;
  private cacheMs: number;
  private cache = new Map<string, { at: number; value: unknown }>();
  private inflight = new Map<string, Promise<unknown>>();

  constructor(deps: ClientDeps) {
    this.base = deps.base;
    this.fetchFn = deps.fetch ?? (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    this.player = deps.player ?? (() => '');
    this.now = deps.now ?? (() => Date.now());
    this.online = deps.online ?? (() => true);
    this.readMs = deps.timeouts?.read ?? 8000;
    // The server rebuilds the trail and re-runs the whole ride: give it time under load.
    this.submitMs = deps.timeouts?.submit ?? 30000;
    this.cacheMs = deps.cacheMs ?? 60_000;
  }

  /** False with no relay configured: the UI hides the feature. */
  public get enabled(): boolean {
    return !!this.base && !!this.fetchFn;
  }

  /** Forget cached reads (all, or one board's and the records of its level). */
  public invalidate(q?: BoardQuery): void {
    if (!q) {
      this.cache.clear();
      return;
    }
    for (const k of Array.from(this.cache.keys())) {
      if (!k.startsWith('board?')) continue;
      const p = new URLSearchParams(k.slice(6));
      if (p.get('zone') === q.zone && p.get('level') === q.level) this.cache.delete(k);
    }
    this.cache.delete(this.recordsKey(q.level));
    this.cache.delete('info');
  }

  /** A cached read younger than the cache time, or undefined. */
  public peek<T>(key: string): T | undefined {
    const c = this.cache.get(key);
    return c && this.now() - c.at < this.cacheMs ? (c.value as T) : undefined;
  }

  public recordsKey(level: BoardLevel): string {
    return `records?level=${level}`;
  }

  // ---------------------------------------------------------------- transport

  private async request(path: string, init: RequestInit, timeoutMs: number): Promise<{ ok: true; body: Record<string, unknown> } | LbError> {
    if (!this.base || !this.fetchFn) return err('off', defaultReason('off'));
    if (!this.online()) return err('offline', defaultReason('offline'));
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const fetchFn = this.fetchFn;
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // One clock for the request and its body; it also gives up on a fetch that ignores the abort.
    const expired = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        timedOut = true;
        ctrl?.abort();
        reject(new Error('timeout'));
      }, timeoutMs);
    });
    expired.catch(() => {});
    try {
      const { res, body } = await Promise.race([
        (async () => {
          const res = await fetchFn(this.base + path, { ...init, cache: 'no-store', credentials: 'omit', ...(ctrl ? { signal: ctrl.signal } : {}) });
          let body: unknown = null;
          try {
            body = await res.json();
          } catch {
            body = null;
          }
          return { res, body };
        })(),
        expired,
      ]);
      const b = body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
      if (res.ok && b && b.ok === true) return { ok: true, body: b };
      const said = b && b.ok === false && typeof b.reason === 'string' && b.reason.trim() ? b.reason.trim().slice(0, 200) : '';
      // A relay without boards answers 404 (whatever code it gives).
      if (res.status === 404) return err('off', said || defaultReason('off'), 404);
      if (b && b.ok === false && typeof b.code === 'string' && SERVER_CODES.has(b.code)) {
        const code = b.code as LbErrorCode;
        return err(code, said || defaultReason(code), res.status);
      }
      // Not the API's answer: map the status.
      const code: LbErrorCode =
        res.status === 409 ? 'rules' : res.status === 429 ? 'rate' : res.status === 503 ? 'busy' : res.status === 422 ? 'invalid' : res.status >= 500 || res.ok ? 'server' : 'bad';
      return err(code, defaultReason(code), res.status);
    } catch {
      if (timedOut) return err('timeout', defaultReason('timeout'));
      return this.online() ? err('network', defaultReason('network')) : err('offline', defaultReason('offline'));
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  /** GET with a one-minute cache and one request in flight per key. */
  private async cachedGet<T>(key: string, path: string, parse: (b: Record<string, unknown>) => T | null, cache = true): Promise<T | LbError> {
    if (cache) {
      const hit = this.peek<T>(key);
      if (hit !== undefined) return hit;
    }
    const running = this.inflight.get(key) as Promise<T | LbError> | undefined;
    if (running) return running;
    const p = (async (): Promise<T | LbError> => {
      const res = await this.request(path, { method: 'GET' }, this.readMs);
      if (!res.ok) return res;
      const v = parse(res.body);
      if (v === null) return err('server', defaultReason('server'));
      if (cache) this.cache.set(key, { at: this.now(), value: v });
      return v;
    })();
    this.inflight.set(key, p);
    try {
      return await p;
    } finally {
      this.inflight.delete(key);
    }
  }

  // ---------------------------------------------------------------- endpoints

  /** GET /api/lb/info: the server's rules hash and season. */
  public info(): Promise<LbInfo | LbError> {
    return this.cachedGet<LbInfo>('info', '/api/lb/info', (b) => {
      if (typeof b.rules !== 'string' || !b.rules) return null;
      return { ok: true, rules: b.rules.slice(0, 64), season: int(b.season, 0, 1e6) ?? 0, accepting: b.accepting !== false };
    });
  }

  /**
   * POST /api/lb/submit. Checks the server's rules hash first, so a proof the server would refuse
   * is never uploaded. `proofRules` is the RULES_HASH of the build that made the proof.
   */
  public async submit(bytes: Uint8Array, opts: { name: string; livery?: string; proofRules: string }): Promise<SubmitOk | LbError> {
    if (!this.enabled) return err('off', defaultReason('off'));
    const player = this.player();
    if (!PLAYER_RE.test(player)) return err('bad', 'No player id.');
    const name = sanitizeName(opts.name);
    if (!name) return err('name', 'A rider name is needed.');
    const info = await this.info();
    if (!info.ok) return info;
    if (!info.accepting) return err('busy', 'The world boards are not taking times right now.');
    if (info.rules !== opts.proofRules) return err('rules', defaultReason('rules'));
    const headers: Record<string, string> = {
      'content-type': 'application/octet-stream',
      'x-lb-player': player,
      'x-lb-name': encodeURIComponent(name),
    };
    if (opts.livery && /^[0-9a-f]{26}$/.test(opts.livery)) headers['x-lb-livery'] = opts.livery;
    // A fresh copy: some fetch implementations want a plain ArrayBuffer body.
    const body = bytes.slice().buffer as ArrayBuffer;
    const res = await this.request('/api/lb/submit', { method: 'POST', headers, body }, this.submitMs);
    if (!res.ok) {
      if (res.code === 'rules') this.cache.delete('info');
      return res;
    }
    const b = res.body;
    const timeCs = int(b.timeCs, 0, MAX_CS);
    const rank = int(b.rank, 1, 1e9);
    const total = int(b.total, 1, 1e9);
    if (timeCs === null || rank === null || total === null) return err('server', defaultReason('server'));
    const prev = int(b.previousCs, 0, MAX_CS);
    return {
      ok: true,
      board: typeof b.board === 'string' ? b.board.slice(0, 1400) : '',
      timeCs,
      rank,
      total: Math.max(total, rank),
      personalBest: b.personalBest === true,
      previousCs: prev,
      entryId: typeof b.entryId === 'string' && ID_RE.test(b.entryId) ? b.entryId : '',
    };
  }

  public boardKey(q: BoardQuery, n = 20): string {
    const p = new URLSearchParams({ zone: q.zone, sig: q.sig, cond: q.cond, level: q.level, n: String(n) });
    const player = this.player();
    if (PLAYER_RE.test(player)) p.set('player', player);
    return `board?${p.toString()}`;
  }

  /** GET /api/lb/board: the top `n` and the player's own place. `fresh` skips the cache. */
  public board(q: BoardQuery, n = 20, fresh = false): Promise<BoardOk | LbError> {
    const key = this.boardKey(q, n);
    if (fresh) this.cache.delete(key);
    return this.cachedGet<BoardOk>(key, `/api/lb/${key}`, (b) => (Array.isArray(b.entries) ? parseBoard(b) : null));
  }

  /** GET /api/lb/records: the best time on every board of the season at one level. */
  public records(level: BoardLevel): Promise<RecordsOk | LbError> {
    return this.cachedGet<RecordsOk>(this.recordsKey(level), `/api/lb/records?level=${encodeURIComponent(level)}`, (b) => {
      if (!Array.isArray(b.records)) return null;
      const records: RecordRow[] = [];
      for (const r of b.records.slice(0, 500)) {
        if (!r || typeof r !== 'object') continue;
        const o = r as Record<string, unknown>;
        const timeCs = int(o.timeCs, 0, MAX_CS);
        if (typeof o.zone !== 'string' || o.zone.length > 1100 || typeof o.sig !== 'string' || o.sig.length > 16 || typeof o.cond !== 'string' || o.cond.length > 8) continue;
        if (timeCs === null || typeof o.id !== 'string' || !ID_RE.test(o.id)) continue;
        records.push({ zone: o.zone, sig: o.sig, cond: o.cond, timeCs, name: sanitizeName(o.name) || 'Rider', id: o.id });
      }
      return { ok: true, records };
    });
  }

  /** GET /api/lb/ghost/<id>: a normal ghost-link code for the entry's run. */
  public async ghost(id: string): Promise<GhostOk | LbError> {
    if (!ID_RE.test(id)) return err('bad', 'Unknown entry.');
    const res = await this.cachedGet<GhostOk>(`ghost/${id}`, `/api/lb/ghost/${encodeURIComponent(id)}`, (b) =>
      typeof b.code === 'string' && CODE_RE.test(b.code) ? { ok: true, code: b.code } : null
    );
    // Here a 404 is about the entry (removed, or beaten and replaced), not the boards.
    return !res.ok && res.status === 404 ? err('missing', res.reason === defaultReason('off') ? defaultReason('missing') : res.reason, 404) : res;
  }
}

function cleanEntry(e: unknown): BoardEntry | null {
  if (!e || typeof e !== 'object') return null;
  const o = e as Record<string, unknown>;
  const rank = int(o.rank, 1, 1e9);
  const timeCs = int(o.timeCs, 0, MAX_CS);
  if (rank === null || timeCs === null || typeof o.id !== 'string' || !ID_RE.test(o.id)) return null;
  return {
    rank,
    id: o.id,
    name: sanitizeName(o.name) || 'Rider',
    timeCs,
    bikeId: typeof o.bikeId === 'string' ? o.bikeId.slice(0, 32) : '',
    day: typeof o.day === 'string' && DAY_RE.test(o.day) ? o.day : '',
  };
}

function parseBoard(b: Record<string, unknown>): BoardOk {
  const entries = (b.entries as unknown[]).slice(0, 200).map(cleanEntry).filter((x): x is BoardEntry => !!x);
  entries.sort((x, y) => x.rank - y.rank);
  const y = b.you && typeof b.you === 'object' ? (b.you as Record<string, unknown>) : null;
  const you =
    y && int(y.rank, 1, 1e9) !== null && int(y.timeCs, 0, MAX_CS) !== null && typeof y.id === 'string' && ID_RE.test(y.id)
      ? { rank: y.rank as number, id: y.id, timeCs: y.timeCs as number }
      : null;
  return { ok: true, board: typeof b.board === 'string' ? b.board.slice(0, 1400) : '', total: int(b.total, 0, 1e9) ?? entries.length, entries, you };
}

// ------------------------------------------------------------------ small helpers

/** m:ss.cc from centiseconds. */
export function fmtCs(cs: number): string {
  const v = Math.max(0, Math.round(cs));
  const m = Math.floor(v / 6000);
  const r = v - m * 6000;
  const s = Math.floor(r / 100);
  return `${m}:${s < 10 ? '0' : ''}${s}.${String(r % 100).padStart(2, '0')}`;
}

const PATTERNS = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
const HEX_COLOUR = /^#[0-9a-fA-F]{6}$/;

/**
 * x-lb-livery: 26 hex characters, the frame, accent, fork and rim colours (RGB) and the pattern
 * index, as the ghost codec packs them. undefined when a colour is not #rrggbb.
 */
export function liveryHex(l: { primaryColor: string; accentColor: string; forkColor: string; rimColor: string; pattern: string }): string | undefined {
  const cols = [l.primaryColor, l.accentColor, l.forkColor, l.rimColor];
  if (!cols.every((c) => typeof c === 'string' && HEX_COLOUR.test(c))) return undefined;
  const pat = Math.max(0, PATTERNS.indexOf(l.pattern));
  return cols.map((c) => c.slice(1).toLowerCase()).join('') + pat.toString(16).padStart(2, '0');
}

/** Standard base64 of bytes (pending proofs in localStorage). */
export function bytesToB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function b64ToBytes(b64: string): Uint8Array | null {
  try {
    const s = atob(b64);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

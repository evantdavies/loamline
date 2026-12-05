/**
 * World boards: proofs waiting to be posted.
 *
 * A finish that could not be posted because the server or the connection was down (busy, rate,
 * network, offline) is kept in localStorage and tried again at start-up, on the browser's `online`
 * event and after the next finish.
 * - At most `MAX_PENDING` proofs, one per board (the faster time wins); past that the oldest goes.
 * - `rules` (this build and the server's differ): kept only while it was made by this very build
 *   (the server is behind and catches up within minutes) and for at most an hour. Anything else is
 *   dropped: the update notice already tells the player to reload.
 * - `invalid`, `ineligible`, `name`, `bad`: dropped.
 * Proofs are stored as base64. Everything read back is checked (storage is untrusted), and a full
 * storage only ever costs pending proofs, never anything else.
 */
import { boardKey, isBoardLevel, type BoardLevel } from '../verify/rules';
import { b64ToBytes, bytesToB64, isRetryable, type KeyStore, type LbError, type SubmitOk, type WorldBoardClient } from './worldBoard';

export const PENDING_KEY = 'loamline_lb_pending_v1';
export const MAX_PENDING = 5;
/** How long a proof from this build waits for a server that is behind (rules mismatch). */
export const RULES_GRACE_MS = 60 * 60 * 1000;
/** Proofs larger than this are not kept (the API takes at most 2 MB). */
const MAX_B64 = 2_800_000;

export interface PendingItem {
  /** The proof, base64. */
  b64: string;
  board: string;
  zoneId: string;
  sig: string;
  cond: string;
  level: BoardLevel;
  bikeId: string;
  /** The time the game showed, centiseconds. */
  timeCs: number;
  /** RULES_HASH of the build that made the proof. */
  rules: string;
  /** When it was made (ms). */
  at: number;
  /** x-lb-livery: 26 hex characters (4 x RGB and the pattern byte, as in the ghost codec). */
  livery?: string;
}

/** What a finished run needs to become a pending item. */
export interface ProofRun {
  bytes: Uint8Array;
  zoneId: string;
  sig: string;
  cond: string;
  level: BoardLevel;
  bikeId: string;
  timeCs: number;
}

export function makeItem(run: ProofRun, rules: string, at: number, livery?: string): PendingItem {
  return {
    b64: bytesToB64(run.bytes),
    board: boardKey(run.zoneId, run.sig, run.cond, run.level),
    zoneId: run.zoneId,
    sig: run.sig,
    cond: run.cond,
    level: run.level,
    bikeId: run.bikeId,
    timeCs: run.timeCs,
    rules,
    at,
    ...(livery && /^[0-9a-f]{26}$/.test(livery) ? { livery } : {}),
  };
}

export type Outcome = 'posted' | 'keep' | 'drop';

/** True while a proof refused for its rules hash is still worth keeping. */
export function keepForRules(item: Pick<PendingItem, 'rules' | 'at'>, thisBuild: string, now: number): boolean {
  return item.rules === thisBuild && now - item.at >= 0 && now - item.at < RULES_GRACE_MS;
}

/** What to do with a proof after a submit attempt. */
export function outcomeOf(res: SubmitOk | LbError, item: Pick<PendingItem, 'rules' | 'at'>, thisBuild: string, now: number): Outcome {
  if (res.ok) return 'posted';
  if (res.code === 'rules') return keepForRules(item, thisBuild, now) ? 'keep' : 'drop';
  return isRetryable(res.code) ? 'keep' : 'drop';
}

function validItem(v: unknown): PendingItem | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const str = (x: unknown, max: number): x is string => typeof x === 'string' && x.length > 0 && x.length <= max;
  if (!str(o.b64, MAX_B64) || !/^[A-Za-z0-9+/]+=*$/.test(o.b64)) return null;
  if (!str(o.zoneId, 1100) || !/^[\x21-\x7e]+$/.test(o.zoneId)) return null;
  if (!str(o.sig, 16) || !str(o.cond, 8) || !isBoardLevel(o.level) || !str(o.rules, 64)) return null;
  if (typeof o.timeCs !== 'number' || !Number.isInteger(o.timeCs) || o.timeCs <= 0) return null;
  if (typeof o.at !== 'number' || !Number.isFinite(o.at)) return null;
  return {
    b64: o.b64,
    // Recomputed, not trusted: the key decides which proof is kept per board.
    board: boardKey(o.zoneId, o.sig, o.cond, o.level),
    zoneId: o.zoneId,
    sig: o.sig,
    cond: o.cond,
    level: o.level,
    bikeId: typeof o.bikeId === 'string' ? o.bikeId.slice(0, 32) : '',
    timeCs: o.timeCs,
    rules: o.rules,
    at: o.at,
    ...(typeof o.livery === 'string' && /^[0-9a-f]{26}$/.test(o.livery) ? { livery: o.livery } : {}),
  };
}

/** Add `item`, keeping the faster proof per board and at most `MAX_PENDING` (oldest dropped). */
export function withItem(list: PendingItem[], item: PendingItem): PendingItem[] {
  const same = list.find((x) => x.board === item.board);
  let out = list;
  if (same) {
    if (same.timeCs <= item.timeCs) return list.slice();
    out = list.filter((x) => x !== same);
  }
  out = [...out, item].sort((a, b) => b.at - a.at);
  return out.slice(0, MAX_PENDING);
}

export interface FlushResult {
  item: PendingItem;
  res: SubmitOk | LbError;
  outcome: Outcome;
}

export interface QueueDeps {
  client: WorldBoardClient;
  store: KeyStore | null;
  rules: string;
  now?: () => number;
  /** The rider name to post under, or null while the player has not set one. */
  identity: () => { name: string } | null;
  /** Posting switched off in Settings. */
  enabled?: () => boolean;
}

export class PendingQueue {
  private deps: QueueDeps;
  private now: () => number;
  /** Items that did not fit in storage stay for this visit. */
  private memory: PendingItem[] | null = null;
  private running: Promise<FlushResult[]> | null = null;
  private again = false;

  constructor(deps: QueueDeps) {
    this.deps = deps;
    this.now = deps.now ?? (() => Date.now());
  }

  public list(): PendingItem[] {
    if (this.memory) return this.memory.slice();
    let raw: unknown = null;
    try {
      raw = JSON.parse(this.deps.store?.getItem(PENDING_KEY) ?? 'null');
    } catch {
      raw = null;
    }
    if (!Array.isArray(raw)) return [];
    let out: PendingItem[] = [];
    for (const v of raw.slice(0, MAX_PENDING * 3)) {
      const it = validItem(v);
      if (it) out = withItem(out, it);
    }
    return out;
  }

  /** Save, dropping the oldest proofs until it fits; with no room at all they stay in memory. */
  private write(list: PendingItem[]): void {
    const work = list.slice().sort((a, b) => b.at - a.at);
    for (;;) {
      try {
        if (!this.deps.store) throw new Error('no storage');
        if (work.length) this.deps.store.setItem(PENDING_KEY, JSON.stringify(work));
        else this.deps.store.removeItem(PENDING_KEY);
        this.memory = work.length < list.length ? list.slice() : null;
        return;
      } catch {
        if (!work.length) break;
        work.pop();
      }
    }
    this.memory = list.slice();
  }

  public add(item: PendingItem): void {
    if (item.b64.length > MAX_B64) return;
    this.write(withItem(this.list(), item));
  }

  /** Submit one proof (not stored first). */
  public async submitOne(item: PendingItem, name: string): Promise<SubmitOk | LbError> {
    const bytes = b64ToBytes(item.b64);
    if (!bytes) return { ok: false, code: 'bad', reason: 'This run could not be read back.' };
    return this.deps.client.submit(bytes, { name, livery: item.livery, proofRules: item.rules });
  }

  /**
   * Try every stored proof once (in order, newest first), stopping at the first that the server or
   * the connection could not take. Calls made while one runs are folded into one more pass.
   */
  public flush(): Promise<FlushResult[]> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = (async () => {
      const all: FlushResult[] = [];
      try {
        do {
          this.again = false;
          all.push(...(await this.pass()));
        } while (this.again);
      } finally {
        this.running = null;
      }
      return all;
    })();
    return this.running;
  }

  private async pass(): Promise<FlushResult[]> {
    const out: FlushResult[] = [];
    if (!this.deps.client.enabled || this.deps.enabled?.() === false) return out;
    const id = this.deps.identity();
    if (!id) return out;
    for (const item of this.list()) {
      const res = await this.submitOne(item, id.name);
      const outcome = outcomeOf(res, item, this.deps.rules, this.now());
      out.push({ item, res, outcome });
      if (outcome !== 'keep') this.discard(item);
      // The server (or the line to it) is down: the rest would fail the same way.
      else if (!res.ok && res.code !== 'rules') break;
    }
    return out;
  }

  /** Remove this very proof, if stored (a faster one for the same board may have arrived meanwhile). */
  public discard(item: PendingItem): void {
    const list = this.list();
    const next = list.filter((x) => !(x.board === item.board && x.b64 === item.b64));
    if (next.length !== list.length) this.write(next);
  }
}

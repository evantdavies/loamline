// Shared helpers for the transports. Small on purpose: this file is bundled with whichever transport
// chunk is loaded, never into the main bundle.
import { PeerId, TransportEvents } from '../types';

/** App namespace: keeps our rooms apart from other apps on the same signalling / channel names. */
export const APP_NAMESPACE = 'loamline-v1';

const ID_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
export const PEER_ID_RE = /^[a-z0-9]{6,32}$/;

/** A random peer id: 12 characters from a 32-letter alphabet (60 bits). */
export function makePeerId(): PeerId {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += ID_ALPHABET[b & 31];
  return out;
}

/**
 * Wraps the caller's handlers so that (a) an exception in a handler never breaks the transport,
 * (b) nothing fires after `onClose`, and (c) `onClose` fires at most once.
 */
export class EventGate {
  private closed = false;
  constructor(private readonly ev: TransportEvents) {}

  get isClosed(): boolean {
    return this.closed;
  }

  open(): void {
    if (!this.closed) this.call(() => this.ev.onOpen());
  }
  join(p: PeerId): void {
    if (!this.closed) this.call(() => this.ev.onPeerJoin(p));
  }
  leave(p: PeerId): void {
    if (!this.closed) this.call(() => this.ev.onPeerLeave(p));
  }
  message(from: PeerId, data: unknown): void {
    if (!this.closed) this.call(() => this.ev.onMessage(from, data));
  }
  /** Returns true the first time only. */
  close(reason: string): boolean {
    if (this.closed) return false;
    this.closed = true;
    this.call(() => this.ev.onClose(reason));
    return true;
  }

  private call(fn: () => void): void {
    try {
      fn();
    } catch (err) {
      console.error('[net] transport event handler threw', err);
    }
  }
}

/**
 * The set of peers we currently consider present. Guarantees one `onPeerJoin` per arrival and one
 * `onPeerLeave` per departure, and (when `timeoutMs` > 0) drops peers that have gone silent.
 */
export class PeerSet {
  private readonly lastSeen = new Map<PeerId, number>();

  constructor(
    private readonly gate: EventGate,
    private readonly timeoutMs: number,
  ) {}

  has(id: PeerId): boolean {
    return this.lastSeen.has(id);
  }
  ids(): PeerId[] {
    return [...this.lastSeen.keys()];
  }
  get size(): number {
    return this.lastSeen.size;
  }

  /** Mark `id` alive; emits `onPeerJoin` if it was not present. Returns true if it just joined. */
  touch(id: PeerId): boolean {
    const isNew = !this.lastSeen.has(id);
    this.lastSeen.set(id, performance.now());
    if (isNew) this.gate.join(id);
    return isNew;
  }

  /** True if `id` is present and was last heard at or after `t` (performance.now() time). */
  seenSince(id: PeerId, t: number): boolean {
    const at = this.lastSeen.get(id);
    return at !== undefined && at >= t;
  }

  /** Emits `onPeerLeave` if `id` was present. */
  remove(id: PeerId): void {
    if (this.lastSeen.delete(id)) this.gate.leave(id);
  }

  /**
   * Remove every peer not seen within the timeout. Silence is only counted while our own page was
   * running: if this sweep comes late (main thread blocked building a trail or compiling shaders,
   * timers throttled), the others' messages are still queued behind us, so the stall is forgiven
   * instead of reporting everyone gone.
   */
  sweep(): void {
    if (this.timeoutMs <= 0) return;
    const now = performance.now();
    const stalled = this.lastSweepAt > 0 ? now - this.lastSweepAt - PeerSet.SWEEP_SLACK_MS : 0;
    this.lastSweepAt = now;
    if (stalled > 0) for (const [id, t] of this.lastSeen) this.lastSeen.set(id, t + stalled);
    const cutoff = now - this.timeoutMs;
    for (const [id, t] of [...this.lastSeen]) if (t < cutoff) this.remove(id);
  }

  /** A sweep this much later than the previous one (beyond the normal ~1 s cadence) means we stalled. */
  private static readonly SWEEP_SLACK_MS = 1500;
  private lastSweepAt = 0;

  /** Forget everyone, emitting `onPeerLeave` for each. */
  removeAll(): void {
    for (const id of [...this.lastSeen.keys()]) this.remove(id);
  }

  /** Forget everyone silently (used after the gate is closed). */
  clear(): void {
    this.lastSeen.clear();
  }
}

/** JSON round trip, matching what a real network does to the value. Returns undefined if it can't. */
export function encode(data: unknown): string | undefined {
  try {
    return JSON.stringify(data === undefined ? null : data);
  } catch (err) {
    console.error('[net] could not serialise message; dropped', err);
    return undefined;
  }
}

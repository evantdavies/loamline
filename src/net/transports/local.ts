// Local transport: BroadcastChannel between tabs/pages of one browser profile (same origin). No
// network at all. Used by the end-to-end tests and handy for trying multiplayer on one machine.
//
// Wire (one channel per room, every frame is a JSON string):
//   {t:'hi',  f}            I just joined; everyone answer with a heartbeat.
//   {t:'hb',  f}            I'm still here (every HEARTBEAT_MS).
//   {t:'m',   f, to?, d}    Application message, `d` already JSON-encoded as a string.
//   {t:'bye', f}            I'm leaving (leave() and pagehide).
import { PeerId, Transport, TransportEvents } from '../types';
import { APP_NAMESPACE, EventGate, PeerSet, encode, makePeerId } from './common';

const HEARTBEAT_MS = 1000;
/** A peer silent for this long is reported gone (tab crashed, killed, or frozen). Matches the session's host timeout. */
const PEER_TIMEOUT_MS = 8000;

type Frame =
  | { t: 'hi' | 'hb' | 'bye'; f: PeerId }
  | { t: 'm'; f: PeerId; to?: PeerId; d: string };

export class LocalTransport implements Transport {
  readonly selfId: PeerId = makePeerId();
  readonly kind = 'local' as const;

  private channel: BroadcastChannel | null = null;
  private gate: EventGate | null = null;
  private peers: PeerSet | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private connected = false;
  private left = false;

  connect(room: string, events: TransportEvents): void {
    if (this.connected) throw new Error('LocalTransport.connect called twice');
    this.connected = true;
    const gate = (this.gate = new EventGate(events));
    if (this.left) return;
    if (typeof BroadcastChannel === 'undefined') {
      queueMicrotask(() => gate.close('This browser does not support local multiplayer.'));
      return;
    }
    this.peers = new PeerSet(gate, PEER_TIMEOUT_MS);
    this.channel = new BroadcastChannel(`${APP_NAMESPACE}:${room}`);
    this.channel.onmessage = (e: MessageEvent) => this.receive(e.data);
    addEventListener('pagehide', this.onPageHide);
    this.timer = setInterval(() => {
      this.post({ t: 'hb', f: this.selfId });
      this.peers?.sweep();
    }, HEARTBEAT_MS);
    this.post({ t: 'hi', f: this.selfId });
    // Open asynchronously so the caller has returned from connect() and stored us.
    queueMicrotask(() => {
      if (!this.left) gate.open();
    });
  }

  send(data: unknown, to?: PeerId): void {
    // Before connect / after leave: dropped silently.
    if (!this.channel || this.left) return;
    if (to === this.selfId) return;
    const d = encode(data);
    if (d === undefined) return;
    this.post(to === undefined ? { t: 'm', f: this.selfId, d } : { t: 'm', f: this.selfId, to, d });
  }

  leave(): void {
    if (this.left) return;
    this.left = true;
    if (this.channel) this.post({ t: 'bye', f: this.selfId });
    this.teardown();
    this.gate?.close('You left the room.');
  }

  private teardown(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    removeEventListener('pagehide', this.onPageHide);
    if (this.channel) {
      this.channel.onmessage = null;
      this.channel.close();
    }
    this.channel = null;
    this.peers?.clear();
  }

  private readonly onPageHide = (): void => {
    // The page is going away (or into the back/forward cache): say goodbye now, because a frozen
    // page can't answer heartbeats. If it comes back from the cache it is a new session anyway.
    this.leave();
  };

  private post(frame: Frame): void {
    try {
      this.channel?.postMessage(JSON.stringify(frame));
    } catch (err) {
      console.error('[net] local transport post failed', err);
    }
  }

  private receive(raw: unknown): void {
    if (this.left || !this.peers || typeof raw !== 'string') return;
    let frame: Frame;
    try {
      frame = JSON.parse(raw) as Frame;
    } catch {
      return;
    }
    const from = frame?.f;
    if (typeof from !== 'string' || from === this.selfId) return;
    switch (frame.t) {
      case 'bye':
        this.peers.remove(from);
        return;
      case 'hi':
        this.peers.touch(from);
        // Answer straight away so the newcomer learns about us without waiting for a heartbeat.
        this.post({ t: 'hb', f: this.selfId });
        return;
      case 'hb':
        this.peers.touch(from);
        return;
      case 'm': {
        if (frame.to !== undefined && frame.to !== this.selfId) {
          this.peers.touch(from);
          return;
        }
        let data: unknown;
        try {
          data = JSON.parse(frame.d);
        } catch {
          return;
        }
        this.peers.touch(from);
        this.gate?.message(from, data);
        return;
      }
    }
  }
}

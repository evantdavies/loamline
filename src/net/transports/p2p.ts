// Peer-to-peer transport: a WebRTC data-channel mesh via Trystero, which finds peers through public
// Nostr relays (several at once, so no single free service is a point of failure). No account, no
// API key, no server of ours. This module is only ever loaded with a dynamic import.
//
// Trystero's own peer ids are assigned asynchronously, but `Transport.selfId` must exist up front,
// so each side introduces itself with our id as the first frame on every new connection.
// Frames (one Trystero action, so they share one ordered channel):
//   [0, selfId]   hello
//   [1, data]     application message
//   [2]           heartbeat (after HEARTBEAT_MS without sending anything to everyone, so an abrupt
//                 disappearance is noticed in 9-10 s; a stalled main thread
//                 shouldn't look like one)
//   [3]           goodbye (leave() / pagehide), so a closed tab is reported at once
import { joinRoom, getRelaySockets } from 'trystero';
import type { JsonValue, Room } from 'trystero';
import { PeerId, Transport, TransportEvents } from '../types';
import { APP_NAMESPACE, EventGate, PEER_ID_RE, PeerSet, makePeerId } from './common';

const HEARTBEAT_MS = 1000;
const PEER_TIMEOUT_MS = 9000;
const SIGNAL_CHECK_MS = 250;
const SIGNAL_GIVE_UP_MS = 20000;
/**
 * Largest frame we accept. Game messages are well under 8 KB (a full room snapshot ~2-5 KB); the
 * library default (hundreds of MB) would let one peer make us buffer and parse a huge payload.
 */
const MAX_FRAME_BYTES = 64 * 1024;

type Frame = [0, PeerId] | [1, unknown] | [2] | [3];

export class P2PTransport implements Transport {
  readonly selfId: PeerId = makePeerId();
  readonly kind = 'p2p' as const;

  private gate: EventGate | null = null;
  private peers: PeerSet | null = null;
  private room: Room | null = null;
  private sendFrame: ((f: Frame, target?: string) => void) | null = null;
  /** Trystero peer id -> our peer id, and back. */
  private toOurs = new Map<string, PeerId>();
  private toTheirs = new Map<PeerId, string>();
  private connected = false;
  private left = false;
  private opened = false;
  private lastBroadcastAt = 0;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private signalCheck: ReturnType<typeof setInterval> | null = null;
  private unsubs: Array<() => void> = [];

  connect(roomName: string, events: TransportEvents): void {
    if (this.connected) throw new Error('P2PTransport.connect called twice');
    this.connected = true;
    const gate = (this.gate = new EventGate(events));
    if (this.left) return;
    if (!globalThis.isSecureContext || !globalThis.crypto?.subtle) {
      // Trystero encrypts its signalling with WebCrypto, which browsers only offer on https pages.
      queueMicrotask(() =>
        this.fail('Online multiplayer needs the game to be opened over https (or from this computer).'),
      );
      return;
    }
    let room: Room;
    try {
      room = joinRoom({ appId: APP_NAMESPACE, identity: 'none' }, roomName);
    } catch (err) {
      console.error('[net] p2p join failed', err);
      queueMicrotask(() => this.fail('Could not start online multiplayer in this browser.'));
      return;
    }
    this.room = room;
    this.peers = new PeerSet(gate, PEER_TIMEOUT_MS);

    const action = room.makeAction<JsonValue>('l');
    // Refuse oversized transfers before they are assembled (the size is declared up front).
    this.unsubs.push(action.onReceive((ctx) => ctx.byteLength <= MAX_FRAME_BYTES));
    this.sendFrame = (f, target) => {
      if (target === undefined) this.lastBroadcastAt = performance.now();
      action.send(f as JsonValue, target === undefined ? undefined : { target }).catch(() => {
        /* peer went away mid-send; leave detection handles it */
      });
    };
    this.unsubs.push(
      action.onMessage((frame, ctx) => this.receive(ctx.peerId, frame as unknown as Frame)),
      room.onPeerJoin(({ peerId }) => {
        if (!this.left) this.sendFrame?.([0, this.selfId], peerId);
      }),
      room.onPeerLeave(({ peerId }) => {
        const ours = this.toOurs.get(peerId);
        this.toOurs.delete(peerId);
        if (ours === undefined) return;
        if (this.toTheirs.get(ours) === peerId) this.toTheirs.delete(ours);
        this.peers?.remove(ours);
      }),
      room.onError((err) => {
        if (err.code === 'relay-failed') this.failSignalling();
        else console.warn('[net] p2p:', err.code, err.message);
      }),
    );

    this.heartbeat = setInterval(() => {
      const idle = performance.now() - this.lastBroadcastAt >= HEARTBEAT_MS - 50;
      if (this.toOurs.size > 0 && idle) this.sendFrame?.([2]);
      this.peers?.sweep();
    }, HEARTBEAT_MS);

    // "Open" = at least one signalling relay is reachable, so others can find us.
    const started = performance.now();
    const check = (): void => {
      if (this.left) return;
      const sockets = Object.values(getRelaySockets());
      if (sockets.some((s) => s.readyState === WebSocket.OPEN)) {
        this.stopSignalCheck();
        this.opened = true;
        gate.open();
      } else if (performance.now() - started > SIGNAL_GIVE_UP_MS) {
        this.failSignalling();
      }
    };
    this.signalCheck = setInterval(check, SIGNAL_CHECK_MS);
    addEventListener('pagehide', this.onPageHide);
  }

  send(data: unknown, to?: PeerId): void {
    // Dropped (not queued) before open, after leave, or to a peer we don't know (yet).
    if (!this.sendFrame || this.left) return;
    if (to === undefined) {
      if (this.toOurs.size > 0) this.sendFrame([1, data ?? null]);
      return;
    }
    const theirs = this.toTheirs.get(to);
    if (theirs !== undefined) this.sendFrame([1, data ?? null], theirs);
  }

  leave(): void {
    if (this.left) return;
    if (this.toOurs.size > 0) this.sendFrame?.([3]);
    this.left = true;
    this.teardown();
    this.gate?.close('You left the room.');
  }

  // ---------------------------------------------------------------------------------------------

  private receive(theirs: string, frame: Frame): void {
    if (this.left || !this.peers || !Array.isArray(frame)) return;
    if (frame[0] === 0) {
      const ours = frame[1];
      if (typeof ours !== 'string' || !PEER_ID_RE.test(ours) || ours === this.selfId) return;
      // A connection keeps the id it introduced first: it can't switch to another rider's id.
      const had = this.toOurs.get(theirs);
      if (had !== undefined && had !== ours) return;
      // An id already held by another live connection can't be claimed (that would let any peer
      // impersonate the host). It frees up when that connection leaves or goes silent.
      const prevTheirs = this.toTheirs.get(ours);
      if (prevTheirs !== undefined && prevTheirs !== theirs) {
        if (this.peers.has(ours)) return;
        this.toOurs.delete(prevTheirs);
      }
      this.toOurs.set(theirs, ours);
      this.toTheirs.set(ours, theirs);
      this.peers.touch(ours);
      return;
    }
    const ours = this.toOurs.get(theirs);
    if (ours === undefined) return; // before their hello: can't attribute it
    if (frame[0] === 3) {
      this.peers.remove(ours);
      return;
    }
    this.peers.touch(ours);
    if (frame[0] === 1) this.gate?.message(ours, frame[1]);
  }

  private failSignalling(): void {
    if (this.opened && this.toOurs.size > 0) return; // already meshed; signalling no longer matters
    this.fail("Couldn't reach any of the online matchmaking servers. Check your internet connection and try again.");
  }

  private fail(reason: string): void {
    if (this.left) return;
    this.left = true;
    this.teardown();
    this.gate?.close(reason);
  }

  private readonly onPageHide = (): void => {
    this.leave();
  };

  private stopSignalCheck(): void {
    if (this.signalCheck !== null) clearInterval(this.signalCheck);
    this.signalCheck = null;
  }

  private teardown(): void {
    this.stopSignalCheck();
    if (this.heartbeat !== null) clearInterval(this.heartbeat);
    this.heartbeat = null;
    removeEventListener('pagehide', this.onPageHide);
    for (const u of this.unsubs) {
      try {
        u();
      } catch {
        /* ignore */
      }
    }
    this.unsubs = [];
    this.sendFrame = null;
    const room = this.room;
    this.room = null;
    if (room) room.leave().catch(() => {});
    this.toOurs.clear();
    this.toTheirs.clear();
    this.peers?.clear();
  }
}

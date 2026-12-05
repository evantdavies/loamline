// Relay transport: a WebSocket to a Loamline relay (relay/lan-host.mjs). The relay only forwards;
// it never interprets game messages.
//
// Wire (text frames):
//   client -> server   "ping"                                 keep-alive, answered with "pong"
//                      {"t":"msg","d":<data>,"to"?:<peerId>}  to everyone else, or to one peer
//   server -> client   "pong"
//                      {"t":"welcome","self":<id>,"peers":[<id>...]}   on every (re)connect
//                      {"t":"join","id":<id>}  {"t":"leave","id":<id>}
//                      {"t":"msg","from":<id>,"d":<data>}
//                      {"t":"error","reason":<text>,"code"?:<n>}       followed by a close for fatal ones
// Close codes 4000-4099 from the server are final (room full, bad request, sending too fast...):
// the close reason is shown to the player and we don't reconnect. Hosting proxies can strip the
// close code and reason, so an error frame carrying such a code counts as final too.
import { PeerId, Transport, TransportEvents } from '../types';
import { EventGate, PEER_ID_RE, PeerSet, makePeerId } from './common';

const PING_MS = 3000;
/** No frame at all from the server for this long: treat the socket as dead and reconnect. */
const DEAD_SOCKET_MS = 9000;
/** Never reached the relay within this long: give up. */
const FIRST_CONNECT_GIVE_UP_MS = 15000;
/** While disconnected this long, report every peer as gone (they come back on reconnect). */
const DROP_PEERS_AFTER_MS = 6000;
/** Disconnected this long after having been in the room: give up. */
const RECONNECT_GIVE_UP_MS = 60000;
const BACKOFF_MS = [250, 500, 1000, 2000, 4000, 6000];
/** A peer missing when we (re)enter the room is given this long to reconnect before it's reported gone. */
const WELCOME_GRACE_MS = 8000;
/** The relay drops bigger messages (relay/lan-host.mjs MAX_MESSAGE_BYTES). */
const MAX_FRAME_BYTES = 16 * 1024;

type ServerFrame =
  | { t: 'welcome'; self: PeerId; peers: PeerId[] }
  | { t: 'join' | 'leave'; id: PeerId }
  | { t: 'msg'; from: PeerId; d: unknown }
  | { t: 'error'; reason: string; code?: number };

export class RelayTransport implements Transport {
  readonly selfId: PeerId = makePeerId();
  readonly kind = 'relay' as const;
  /** Proves to the relay that a reconnect with our id is really us (never sent to other peers). */
  private readonly key: string = makePeerId() + makePeerId();

  private gate: EventGate | null = null;
  private peers: PeerSet | null = null;
  private ws: WebSocket | null = null;
  private room = '';
  private connected = false;
  private left = false;
  private inRoom = false; // welcome received on the current socket
  /** Set by an error frame announcing a final refusal; the close that follows is then final too. */
  private finalReason: string | null = null;
  private everOpened = false;
  private attempt = 0;
  private downSince = 0; // performance.now() when we last lost (or started without) the room
  private lastFrameAt = 0;
  private lastTickAt = 0;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private dropPeersTimer: ReturnType<typeof setTimeout> | null = null;

  /** `baseUrl` like `ws://192.168.1.20:8787` or `wss://relay.example.com` (no trailing path). */
  constructor(private readonly baseUrl: string) {}

  connect(room: string, events: TransportEvents): void {
    if (this.connected) throw new Error('RelayTransport.connect called twice');
    this.connected = true;
    this.gate = new EventGate(events);
    if (this.left) return;
    this.peers = new PeerSet(this.gate, 0);
    this.room = room;
    this.downSince = performance.now();
    addEventListener('pagehide', this.onPageHide);
    this.pingTimer = setInterval(this.onPingTick, PING_MS);
    this.openSocket();
  }

  send(data: unknown, to?: PeerId): void {
    // Dropped (not queued) while not in the room: before the first `onOpen` and while reconnecting.
    // Poses are worthless late; anything important should be re-sent from `onOpen`.
    const ws = this.ws;
    if (!ws || !this.inRoom || this.left || ws.readyState !== WebSocket.OPEN) return;
    if (to === this.selfId) return;
    let frame: string;
    try {
      frame = JSON.stringify(to === undefined ? { t: 'msg', d: data ?? null } : { t: 'msg', to, d: data ?? null });
    } catch (err) {
      console.error('[net] could not serialise message; dropped', err);
      return;
    }
    if (frame.length > MAX_FRAME_BYTES) {
      console.warn(`[net] message of ${frame.length} bytes is over the relay limit; dropped`);
      return;
    }
    ws.send(frame);
  }

  leave(): void {
    if (this.left) return;
    this.left = true;
    this.teardown();
    this.gate?.close('You left the room.');
  }

  // ---------------------------------------------------------------------------------------------

  private openSocket(): void {
    if (this.left) return;
    const url = `${this.baseUrl}/room/${encodeURIComponent(this.room)}?id=${this.selfId}&k=${this.key}`;
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      // Bad URL (or ws:// from an https page). Not going to get better by retrying.
      this.fail(`The multiplayer server address isn't usable (${this.baseUrl}).`);
      return;
    }
    this.ws = ws;
    this.inRoom = false;
    this.finalReason = null;
    this.lastFrameAt = performance.now();
    ws.onopen = () => {
      this.lastFrameAt = performance.now();
    };
    ws.onmessage = (e: MessageEvent) => {
      if (ws !== this.ws) return;
      this.lastFrameAt = performance.now();
      if (typeof e.data === 'string') this.onFrame(e.data);
    };
    ws.onclose = (e: CloseEvent) => {
      if (ws !== this.ws) return;
      this.onSocketGone(e.code, e.reason);
    };
    ws.onerror = () => {
      /* onclose follows */
    };
  }

  private onFrame(raw: string): void {
    if (raw === 'pong') return;
    let f: ServerFrame;
    try {
      f = JSON.parse(raw) as ServerFrame;
    } catch {
      return;
    }
    if (!f || typeof f !== 'object') return;
    const peers = this.peers;
    const gate = this.gate;
    if (!peers || !gate || this.left) return;
    switch (f.t) {
      case 'welcome': {
        this.inRoom = true;
        this.everOpened = true;
        this.attempt = 0;
        this.clearDropPeersTimer();
        const present = new Set(Array.isArray(f.peers) ? f.peers.filter((p) => isId(p) && p !== this.selfId) : []);
        // After a relay restart everyone reconnects at slightly different moments: a peer missing
        // from our welcome is probably a second behind us. Give it a grace period (the server sends
        // `join` when it arrives) rather than reporting it gone and back.
        const absent = peers.ids().filter((id) => !present.has(id));
        if (absent.length) {
          const since = performance.now();
          this.dropPeersTimer = setTimeout(() => {
            this.dropPeersTimer = null;
            for (const id of absent) if (!this.peers?.seenSince(id, since)) this.peers?.remove(id);
          }, WELCOME_GRACE_MS);
        }
        gate.open();
        for (const id of present) peers.touch(id);
        return;
      }
      case 'join':
        if (isId(f.id) && f.id !== this.selfId) peers.touch(f.id);
        return;
      case 'leave':
        if (isId(f.id)) peers.remove(f.id);
        return;
      case 'msg':
        if (!isId(f.from) || f.from === this.selfId) return;
        peers.touch(f.from);
        gate.message(f.from, f.d);
        return;
      case 'error':
        console.warn('[net] relay:', f.reason);
        if (isFinalCode(f.code)) this.finalReason = typeof f.reason === 'string' && f.reason ? f.reason : '';
        return;
    }
  }

  private onSocketGone(code: number, reason: string): void {
    const s = this.ws;
    if (s) {
      s.onopen = s.onmessage = s.onclose = s.onerror = null;
    }
    this.ws = null;
    if (this.left) return;
    if (isFinalCode(code) || this.finalReason !== null) {
      this.fail(reason || this.finalReason || 'The multiplayer server closed the connection.');
      return;
    }
    if (this.inRoom) {
      // Just lost a working room connection: start the clocks.
      this.inRoom = false;
      this.downSince = performance.now();
      this.clearDropPeersTimer();
      this.dropPeersTimer = setTimeout(() => {
        this.dropPeersTimer = null;
        this.peers?.removeAll();
      }, DROP_PEERS_AFTER_MS);
    }
    const down = performance.now() - this.downSince;
    if (!this.everOpened && down > FIRST_CONNECT_GIVE_UP_MS) {
      this.fail(
        this.baseUrl.startsWith('wss://')
          ? "Couldn't reach the multiplayer server. Check your internet connection and try again."
          : `Couldn't reach the multiplayer server (${hostOf(this.baseUrl)}). Check that it's running and that you're on the same network.`,
      );
      return;
    }
    if (this.everOpened && down > RECONNECT_GIVE_UP_MS) {
      this.fail('Lost the connection to the multiplayer server and could not get it back.');
      return;
    }
    const base = BACKOFF_MS[Math.min(this.attempt, BACKOFF_MS.length - 1)];
    this.attempt++;
    const delay = base * (0.75 + Math.random() * 0.5);
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.openSocket();
    }, delay);
  }

  private readonly onPingTick = (): void => {
    const now = performance.now();
    // This tick came late (our main thread was blocked or throttled): the server's frames are still
    // queued behind it, so don't count that time as server silence.
    const late = this.lastTickAt > 0 ? now - this.lastTickAt - PING_MS : 0;
    this.lastTickAt = now;
    if (late > 1500) this.lastFrameAt += late;
    const ws = this.ws;
    if (!ws) {
      // Between attempts: still enforce the give-up deadline even if a retry is far off.
      return;
    }
    if (ws.readyState === WebSocket.OPEN) {
      ws.send('ping');
      if (now - this.lastFrameAt > DEAD_SOCKET_MS) {
        // Half-open socket (Wi-Fi dropped, laptop slept): force the reconnect path.
        this.onSocketGone(1006, 'timeout');
        try {
          ws.close();
        } catch {
          /* ignore */
        }
      }
    } else if (ws.readyState === WebSocket.CONNECTING && now - this.lastFrameAt > DEAD_SOCKET_MS) {
      // A connect that hangs (packets silently dropped) never fires onclose quickly by itself.
      this.onSocketGone(1006, 'connect timeout');
      try {
        ws.close();
      } catch {
        /* ignore */
      }
    }
  };

  private readonly onPageHide = (): void => {
    this.leave();
  };

  private fail(reason: string): void {
    if (this.left) return;
    this.left = true;
    this.teardown();
    this.gate?.close(reason);
  }

  private clearDropPeersTimer(): void {
    if (this.dropPeersTimer !== null) clearTimeout(this.dropPeersTimer);
    this.dropPeersTimer = null;
  }

  private teardown(): void {
    if (this.pingTimer !== null) clearInterval(this.pingTimer);
    this.pingTimer = null;
    if (this.retryTimer !== null) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.clearDropPeersTimer();
    removeEventListener('pagehide', this.onPageHide);
    const ws = this.ws;
    this.ws = null;
    this.inRoom = false;
    if (ws) {
      ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
      try {
        ws.close(1000, 'leave');
      } catch {
        /* ignore */
      }
    }
    this.peers?.clear();
  }
}

function isFinalCode(code: unknown): boolean {
  return typeof code === 'number' && code >= 4000 && code < 4100;
}

function isId(v: unknown): v is PeerId {
  return typeof v === 'string' && PEER_ID_RE.test(v);
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

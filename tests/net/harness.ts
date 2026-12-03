/**
 * Deterministic test rig for the room session: a virtual clock, an in-memory Transport hub with
 * per-link latency/jitter (FIFO per sender->receiver pair, like the real transports), partitions,
 * abrupt disconnects, and a World that steps every client's `update()` frame by frame.
 */
import { NetSession } from '../../src/net/NetSession';
import {
  PeerId,
  RiderIdentity,
  SessionEvent,
  SessionState,
  Transport,
  TransportEvents,
  TransportFactory,
} from '../../src/net/types';

// ---------------------------------------------------------------------------------------------
// Virtual time
// ---------------------------------------------------------------------------------------------

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Task {
  at: number;
  seq: number;
  fn: () => void;
}

export class Sim {
  public t = 0;
  private q: Task[] = [];
  private seq = 0;

  public schedule(delay: number, fn: () => void): void {
    this.q.push({ at: this.t + Math.max(0, delay), seq: this.seq++, fn });
  }
  public scheduleAt(at: number, fn: () => void): void {
    this.q.push({ at: Math.max(this.t, at), seq: this.seq++, fn });
  }
  /**
   * Run every task due at or before `target` in time order (ties: scheduling order), with the clock
   * set to each task's own time - a browser reads now() when the message actually arrives - and
   * leave the clock at `target`.
   */
  public advanceTo(target: number): void {
    for (;;) {
      let best = -1;
      for (let i = 0; i < this.q.length; i++) {
        const k = this.q[i];
        if (k.at > target) continue;
        if (best < 0 || k.at < this.q[best].at || (k.at === this.q[best].at && k.seq < this.q[best].seq)) best = i;
      }
      if (best < 0) break;
      const [task] = this.q.splice(best, 1);
      this.t = Math.max(this.t, task.at);
      task.fn();
    }
    this.t = Math.max(this.t, target);
  }
}

// ---------------------------------------------------------------------------------------------
// In-memory transport hub
// ---------------------------------------------------------------------------------------------

export interface HubOptions {
  /** One-way latency, ms. */
  latency?: number;
  /** Uniform jitter added to each message, +/- ms. */
  jitter?: number;
  connectDelay?: number;
  seed?: number;
}

export interface TransportBehaviour {
  /** Fire onClose before onOpen. */
  failConnect?: string;
  /** The factory promise rejects. */
  rejectFactory?: string;
  id?: PeerId;
  /** Transport kind to report (default 'local'); the session tunes some waits by kind. */
  kind?: 'p2p' | 'relay' | 'local';
}

export class MemoryTransport implements Transport {
  public get kind(): 'p2p' | 'relay' | 'local' {
    return this.behaviour.kind ?? 'local';
  }
  public events: TransportEvents | null = null;
  public room: string | null = null;
  public open = false;
  public dead = false;
  /** While frozen, inbound messages are held and delivered in order on thaw (a suspended tab). */
  public frozen = false;
  public held: (() => void)[] = [];
  public sent: { to?: PeerId; data: unknown }[] = [];
  constructor(
    private readonly hub: Hub,
    public readonly selfId: PeerId,
    private readonly behaviour: TransportBehaviour,
  ) {}

  public connect(room: string, events: TransportEvents): void {
    this.events = events;
    this.room = room;
    this.hub.sim.schedule(this.hub.connectDelay, () => {
      if (this.dead) return;
      if (this.behaviour.failConnect) {
        this.dead = true;
        events.onClose(this.behaviour.failConnect);
        return;
      }
      this.hub.attach(this);
    });
  }

  public send(data: unknown, to?: PeerId): void {
    if (!this.open || this.dead) return;
    this.sent.push({ to, data });
    this.hub.route(this, JSON.stringify(data), to);
  }

  public leave(): void {
    if (this.dead) return;
    this.dead = true;
    const events = this.events;
    this.hub.detach(this);
    if (events) this.hub.sim.schedule(0, () => events.onClose('left'));
  }
}

export class Hub {
  public readonly latency: number;
  public readonly jitter: number;
  public readonly connectDelay: number;
  public readonly rand: () => number;
  private readonly rooms = new Map<string, Set<MemoryTransport>>();
  private readonly cuts = new Set<string>();
  private readonly lastArrival = new Map<string, number>();
  private nextId = 1;
  /** Bytes and counts sent per message type. */
  public readonly traffic = new Map<string, { count: number; bytes: number }>();

  constructor(
    public readonly sim: Sim,
    opts: HubOptions = {},
  ) {
    this.latency = opts.latency ?? 20;
    this.jitter = opts.jitter ?? 0;
    this.connectDelay = opts.connectDelay ?? 50;
    this.rand = mulberry32(opts.seed ?? 1);
  }

  public factory(behaviour: TransportBehaviour = {}): TransportFactory {
    return () => {
      if (behaviour.rejectFactory) return Promise.reject(new Error(behaviour.rejectFactory));
      const id = behaviour.id ?? `p${String(this.nextId++).padStart(2, '0')}`;
      return Promise.resolve(new MemoryTransport(this, id, behaviour));
    };
  }

  /** Create a raw transport the test drives directly (a hostile or foreign peer). */
  public raw(id: PeerId, room: string, onMessage?: (from: PeerId, data: unknown) => void): MemoryTransport {
    const t = new MemoryTransport(this, id, {});
    t.connect(room, {
      onOpen() {},
      onPeerJoin() {},
      onPeerLeave() {},
      onMessage: (from, data) => onMessage?.(from, data),
      onClose() {},
    });
    return t;
  }

  private delay(): number {
    return Math.max(1, this.latency + (this.rand() * 2 - 1) * this.jitter);
  }
  private linked(a: MemoryTransport, b: MemoryTransport): boolean {
    return !this.cuts.has(a.selfId + '>' + b.selfId);
  }
  private members(room: string): Set<MemoryTransport> {
    let s = this.rooms.get(room);
    if (!s) this.rooms.set(room, (s = new Set()));
    return s;
  }

  public attach(t: MemoryTransport): void {
    const peers = this.members(t.room!);
    t.open = true;
    t.events!.onOpen();
    for (const o of peers) this.introduce(t, o);
    peers.add(t);
  }

  private introduce(a: MemoryTransport, b: MemoryTransport): void {
    if (!this.linked(a, b)) return;
    this.sim.schedule(this.latency, () => {
      if (a.dead || b.dead || !this.linked(a, b)) return;
      a.events!.onPeerJoin(b.selfId);
      b.events!.onPeerJoin(a.selfId);
    });
  }

  public detach(t: MemoryTransport): void {
    const peers = this.members(t.room!);
    if (!peers.delete(t)) return;
    t.open = false;
    for (const o of peers) {
      if (!this.linked(t, o)) continue;
      this.sim.schedule(this.latency, () => {
        if (!o.dead) o.events!.onPeerLeave(t.selfId);
      });
    }
  }

  public route(from: MemoryTransport, json: string, to?: PeerId): void {
    const type = (JSON.parse(json) as { t?: string })?.t ?? '?';
    const stat = this.traffic.get(type) ?? { count: 0, bytes: 0 };
    stat.count++;
    stat.bytes += json.length;
    this.traffic.set(type, stat);
    for (const o of this.members(from.room!)) {
      if (o === from || (to !== undefined && o.selfId !== to) || !this.linked(from, o)) continue;
      const key = from.selfId + '>' + o.selfId;
      const at = Math.max(this.sim.t + this.delay(), this.lastArrival.get(key) ?? 0);
      this.lastArrival.set(key, at);
      this.sim.scheduleAt(at, () => {
        if (o.dead || !o.open || !this.linked(from, o) || !this.members(from.room!).has(o)) return;
        const deliver = () => {
          if (!o.dead) o.events!.onMessage(from.selfId, JSON.parse(json));
        };
        if (o.frozen) o.held.push(deliver);
        else deliver();
      });
    }
  }

  /** Abrupt death (tab closed, power cut): the peer hears nothing, others see it leave. */
  public kill(id: PeerId): void {
    for (const peers of this.rooms.values()) {
      for (const t of peers) {
        if (t.selfId !== id) continue;
        t.dead = true;
        this.detach(t);
      }
    }
  }

  /** Connection lost: the peer gets onClose(reason), others see it leave. */
  public lose(id: PeerId, reason: string): void {
    for (const peers of this.rooms.values()) {
      for (const t of [...peers]) {
        if (t.selfId !== id) continue;
        this.detach(t);
        t.dead = true;
        const ev = t.events!;
        this.sim.schedule(0, () => ev.onClose(reason));
      }
    }
  }

  public freeze(id: PeerId): void {
    const t = this.find(id);
    if (t) t.frozen = true;
  }
  public thaw(id: PeerId): void {
    const t = this.find(id);
    if (!t) return;
    t.frozen = false;
    const held = t.held.splice(0);
    for (const fn of held) fn();
  }

  /** Cut every link between group A and group B (both directions). */
  public partition(a: PeerId[], b: PeerId[]): void {
    for (const x of a) {
      for (const y of b) {
        this.cuts.add(x + '>' + y);
        this.cuts.add(y + '>' + x);
        const tx = this.find(x);
        const ty = this.find(y);
        if (tx && !tx.dead) this.sim.schedule(this.latency, () => tx.events!.onPeerLeave(y));
        if (ty && !ty.dead) this.sim.schedule(this.latency, () => ty.events!.onPeerLeave(x));
      }
    }
  }

  public heal(): void {
    const pairs = [...this.cuts].map((k) => k.split('>'));
    this.cuts.clear();
    for (const [x, y] of pairs) {
      if (x > y) continue;
      const tx = this.find(x);
      const ty = this.find(y);
      if (tx && ty && tx.open && ty.open) this.introduce(tx, ty);
    }
  }

  public find(id: PeerId): MemoryTransport | undefined {
    for (const peers of this.rooms.values()) for (const t of peers) if (t.selfId === id) return t;
    return undefined;
  }
}

// ---------------------------------------------------------------------------------------------
// Clients and world
// ---------------------------------------------------------------------------------------------

export function ident(name: string, bikeId = 'camber_ht'): RiderIdentity {
  return {
    name,
    bikeId,
    upgrades: { fork: 1, shock: 2, tires: 3, brakes: 1 },
    livery: { primaryColor: '#e9e4d6', accentColor: '#e8552d', forkColor: '#1b1d21', rimColor: '#2a2d33', pattern: 'solid' },
  };
}

export interface ClientOptions {
  /** This device's clock = true time + offset. */
  clockOffset?: number;
  behaviour?: TransportBehaviour;
  random?: () => number;
}

export class Client {
  public readonly session: NetSession;
  public readonly events: SessionEvent[] = [];
  public readonly poses: { peer: PeerId; pose: number[] }[] = [];
  public notifications = 0;
  public paused = false;
  public readonly clockOffset: number;
  private unsubs: (() => void)[] = [];

  constructor(
    public readonly world: World,
    public readonly name: string,
    opts: ClientOptions = {},
  ) {
    this.clockOffset = opts.clockOffset ?? 0;
    this.session = new NetSession({
      transportFactory: world.hub.factory(opts.behaviour),
      now: () => world.sim.t + this.clockOffset,
      random: opts.random ?? mulberry32(world.seedFor(name)),
    });
    this.unsubs.push(this.session.onEvent((e) => this.events.push(e)));
    this.unsubs.push(this.session.onPose((peer, pose) => this.poses.push({ peer, pose })));
    this.unsubs.push(this.session.subscribe(() => this.notifications++));
  }

  public get state(): SessionState {
    return this.session.state;
  }
  public get id(): PeerId {
    return this.session.state.selfId ?? '';
  }
  public eventTypes(): string[] {
    return this.events.map((e) => e.type);
  }
  public count(type: SessionEvent['type']): number {
    return this.events.filter((e) => e.type === type).length;
  }
  public host(): PeerId | undefined {
    return this.state.players.find((p) => p.host)?.id;
  }
  public player(id: PeerId) {
    return this.state.players.find((p) => p.id === id);
  }
  public me() {
    return this.state.players.find((p) => p.self);
  }
}

export const FRAME_MS = 16;

export class World {
  public readonly sim = new Sim();
  public readonly hub: Hub;
  public readonly clients: Client[] = [];
  /** Called every frame after updates (e.g. to drive poses). */
  public onFrame: ((w: World) => void) | null = null;

  constructor(opts: HubOptions = {}) {
    this.hub = new Hub(this.sim, opts);
  }

  public seedFor(name: string): number {
    let h = 2166136261;
    for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  }

  public add(name: string, opts: ClientOptions = {}): Client {
    const c = new Client(this, name, opts);
    this.clients.push(c);
    return c;
  }

  /** Advance virtual time by `ms`, frame by frame. */
  public async run(ms: number): Promise<void> {
    const end = this.sim.t + ms;
    while (this.sim.t < end) {
      const target = Math.min(end, this.sim.t + FRAME_MS);
      this.sim.advanceTo(target);
      await flushMicrotasks();
      this.sim.advanceTo(target);
      for (const c of this.clients) if (!c.paused) c.session.update(FRAME_MS / 1000);
      this.onFrame?.(this);
      await flushMicrotasks();
    }
  }

  /** Run until `pred` holds (checked each frame); throws after `maxMs`. */
  public async until(pred: () => boolean, maxMs: number, what = 'condition'): Promise<number> {
    const start = this.sim.t;
    while (!pred()) {
      if (this.sim.t - start > maxMs) throw new Error(`timed out after ${maxMs} ms waiting for ${what}`);
      await this.run(FRAME_MS);
    }
    return this.sim.t - start;
  }

  /** Each racer in a race sends a pose every frame (the session throttles), with progress `speed` m/s. */
  public autoRide(speed = 10): void {
    this.onFrame = (w) => {
      for (const c of w.clients) {
        if (c.paused) continue;
        const rc = c.session.raceClock();
        if (!Number.isFinite(rc)) continue;
        const me = c.me();
        if (!me?.inRace || me.finished) continue;
        const progress = Math.max(0, rc) * speed * (1 + (c.clockOffset % 7) / 100);
        c.session.sendPose([1.5, 2.25, -3.125, 0.5, 0, 0, 1], progress);
      }
    };
  }
}

export async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 4; i++) await Promise.resolve();
}

/** Create a room with `host` and join the others, running until everyone is in. */
export async function setupRoom(w: World, names: string[], zone: 'honey_run' | 'red_mesa' = 'honey_run'): Promise<Client[]> {
  const clients = names.map((n, i) => w.add(n, { clockOffset: [0, 12_345, -5_000, 777, 3_210, -9_999, 42, 100_000, 5][i % 9] }));
  const code = clients[0].session.createRoom(ident(names[0]), zone);
  await w.until(() => clients[0].state.status === 'in_room', 2000, 'host in room');
  for (const c of clients.slice(1)) c.session.joinRoom(code, ident(c.name));
  await w.until(
    () => clients.every((c) => c.state.status === 'in_room' && c.state.players.filter((p) => !p.left).length === clients.length),
    10_000,
    'everyone in room',
  );
  await w.run(1500); // let clock sync settle
  return clients;
}

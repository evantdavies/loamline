/**
 * The room session: who is in the room, who hosts it, the shared race clock and the race lifecycle.
 *
 * Authority split:
 *   - The host owns room-level facts: trail, phase, race id/key, GO time, close time, player order,
 *     start slots, who has left. It broadcasts them as a full snapshot (`room` message) whenever they
 *     change, to every newly connected peer, and every ANNOUNCE_MS as a safety net.
 *   - Every peer owns its own rider facts: identity, ready flag, progress, finish time/score,
 *     retirement. It sends them to the host (`me`) and broadcasts race facts to everyone (`p`, `fin`,
 *     `ret`) so standings update without waiting for the host. If a host snapshot disagrees with what
 *     a peer knows about itself (e.g. after a host change), the peer re-sends.
 *   - Host election is in election.ts (the rule is written down there).
 *
 * Time: everything uses the injected `now()` (local, monotonic ms). Race times live on the *room
 * clock* = local now + ClockSync.offset. The host's offset is frozen, and a successor freezes its own
 * estimate when it takes over, so the room clock - and with it GO and the close time - survives host
 * changes.
 *
 * Callbacks: on any change the session rebuilds `state`, then emits events (in a fixed order), then
 * calls subscribers. Progress, ping and raceEndsIn changes are batched to every STATE_BATCH_MS.
 *
 * Game modes (host's choice, carried in the snapshot): race, Trick Jam (ranked by score) and
 * elimination (a series of rounds; the host knocks riders out when each round closes and calls the
 * next round itself after an intermission - all on the wire, so a successor host carries on).
 * Load wait: riders that say they report it (`expectLoadReports`) send `ld` once their trail is
 * built; the host holds GO (go = null, `lw` = deadline) until every racer has loaded or the cap
 * runs out, then sets GO a short 3-2-1 ahead.
 */
import { ZoneId } from '../types';
import { isConditionCode, STANDARD_CODE } from '../world/Conditions';
import { cleanDifficulty, isDifficulty, type Difficulty } from '../physics/Difficulty';
import { ClockSync } from './clock';
import { Claim, claimBeats } from './election';
import { compareStanding, eliminate } from './series';
import {
  defaultIdentity,
  DenyReason,
  identityToWire,
  isPeerId,
  MAX_EPOCH,
  isZoneId,
  MAX_PROGRESS,
  MODE_TO_WIRE,
  REACTIONS,
  WIRE_TO_MODE,
  MAX_RACE_SECONDS,
  MAX_SCORE,
  ParsedMe,
  ParsedRoom,
  parseMessage,
  PoseMsg,
  RoomMsg,
  sameIdentity,
  sanitizeIdentity,
  WirePhase,
} from './protocol';
import {
  createInitialSessionState,
  GAME_MODES,
  GameMode,
  isValidRoomCode,
  MAX_RIDERS,
  NET_PROTOCOL,
  NetSessionApi,
  normaliseRoomCode,
  PeerId,
  POSE_HZ,
  ReactionKind,
  RiderIdentity,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  RoomPhase,
  RoomPlayer,
  SeriesState,
  SessionEvent,
  SessionState,
  SessionStatus,
  Transport,
  TransportFactory,
} from './types';

// ---------------------------------------------------------------------------------------------
// Tunables
// ---------------------------------------------------------------------------------------------

/** A race is called this far ahead of GO, so a slow device can build the trail. */
export const COUNTDOWN_SECONDS = 6;
/** The race closes this long after the first finisher. */
export const RACE_CLOSE_AFTER_FIRST_SECONDS = 60;
/** A finish reported this long before GO on our race clock is refused (allows for clock error). */
export const FIN_SLACK_SECONDS = 2;
/** A joiner that hears no host within this long hosts the room itself. */
export const JOIN_WAIT_MS = 2500;
/** Same over peer-to-peer, where a WebRTC link to the host often takes several seconds to come up. */
export const JOIN_WAIT_P2P_MS = 10_000;
/** Give up if the transport hasn't opened within this long. */
export const CONNECT_TIMEOUT_MS = 20_000;
/** A host that hasn't admitted us within this long is blacklisted. */
export const ADMIT_TIMEOUT_MS = 8000;
/** Re-send a join request this often while waiting to be admitted. */
export const JOIN_RETRY_MS = 1000;
/** Heartbeat + clock ping period. */
export const PING_INTERVAL_MS = 1000;
/** Extra pings to a new host to get a good clock sample quickly. */
export const SYNC_BURST_PINGS = 6;
export const SYNC_BURST_SPACING_MS = 120;
/** A connected peer silent this long is shown as `away`. */
export const AWAY_MS = 3000;
/**
 * A host silent this long is replaced; also the liveness window for election candidates. Longer
 * than the main-thread stall a slow device can have building a trail and compiling its shaders at
 * the start of a race (a host replaced then costs everyone a host change mid-countdown). A host
 * that really leaves is noticed at once through the transport, not through this.
 */
export const HOST_TIMEOUT_MS = 8000;
/** The host treats a peer silent this long as gone. */
export const DROP_MS = 20_000;
/** The host re-broadcasts the room snapshot at least this often. */
export const ANNOUNCE_MS = 2000;
/** For this long after an election, rival claims with the same epoch are still resolved. */
export const ELECTION_SETTLE_MS = 10_000;
/** An `update()` gap at least this long means others may have replaced us as host. */
export const GAP_SUSPECT_MS = HOST_TIMEOUT_MS - PING_INTERVAL_MS;
/** After such a gap, listen this long before electing anyone (and, as host, before announcing). */
export const RESUME_LISTEN_MS = 2000;
/** Subscribers hear about progress/ping-only changes at most this often. */
export const STATE_BATCH_MS = 200;
/** Minimum spacing of corrections sent to a host that has a stale view of us. */
export const RESEND_MS = 1000;
/** Pose-derived progress is preferred over the host's relayed value for this long. */
export const POSE_FRESH_MS = 1000;
export const BLACKLIST_MS = 120_000;
/** Disconnected peers outside the room are forgotten after this long. */
export const PEER_FORGET_MS = 60_000;
/** Per-peer inbound message budget (token bucket). Poses are POSE_HZ; heartbeats ~1/s. */
export const RATE_PER_SECOND = 60;
export const RATE_BURST = 120;
/**
 * Host: a rider's identity (name, bike, paint) changes are budgeted - a burst of IDENTITY_BURST, then
 * one per IDENTITY_MIN_MS; extra changes wait (the rider re-sends them).
 */
export const IDENTITY_MIN_MS = 2000;
export const IDENTITY_BURST = 3;
/** Host: room snapshots are coalesced to at most one per this long (identity/ready spam can't storm). */
export const ANNOUNCE_MIN_MS = 100;
/** Host: a re-sent join gets the snapshot back at most this often. */
export const RESNAP_MIN_MS = 500;
/** Load wait: once every racer has loaded, GO is set this far ahead (the 3-2-1 and a beat). */
export const GO_LEAD_SECONDS = 3.5;
/** Load wait: the host stops waiting for slow loaders this long after calling the race. */
export const LOAD_WAIT_MAX_SECONDS = 10;
/** Elimination: the pause between a round's results and the next round being called. */
export const INTERMISSION_SECONDS = 8;
/** Sender: the bell can be rung at most this often. */
export const BELL_MIN_MS = 1200;
/** Sender: emotes, a burst of EMOTE_BURST then one per EMOTE_MIN_MS. */
export const EMOTE_MIN_MS = 2000;
export const EMOTE_BURST = 3;
/** Receiver: reactions per peer, a burst of REACT_BURST then REACT_PER_SECOND (extra ones are dropped). */
export const REACT_PER_SECOND = 1;
export const REACT_BURST = 4;
/**
 * A rider who drops out of the roster while our connection to them is still up (typically around a
 * host change: a host that stalled building the trail is replaced, then comes back) gets no "left"
 * notice unless they are still missing after this long, and no "joined" notice when they return
 * within it. A rider whose connection closes, or who says goodbye, is announced at once.
 */
export const LEFT_NOTICE_GRACE_MS = 10_000;

const PROVISIONAL_ID = 'local';
const RACE_KEY_LENGTH = 8;

// ---------------------------------------------------------------------------------------------
// Internal model
// ---------------------------------------------------------------------------------------------

type Phase = 'lobby' | 'race' | 'results';

interface Rec {
  id: PeerId;
  identity: RiderIdentity;
  ready: boolean;
  slot: number;
  progress: number;
  /** Local time progress last came from a pose (-Infinity if never). */
  progressAt: number;
  finishTime: number | null;
  score: number;
  retired: boolean;
  left: boolean;
  pingMs: number;
  /** Will report when its trail has loaded. */
  reportsLoad: boolean;
  /** Current race: 0 waiting for this rider's trail to load, 1 loaded, 2 not waited for. */
  loadState: 0 | 1 | 2;
  /** Elimination: round knocked out in (>= 1), 0 still in, -1 joined mid-series. */
  outRound: number;
}

interface Room {
  epoch: number;
  zoneId: ZoneId;
  /** Riding condition code (src/world/Conditions.ts). */
  cond: string;
  /** Rider level (src/physics/Difficulty.ts). */
  level: Difficulty;
  phase: Phase;
  raceId: number;
  rk: string | null;
  /** GO, room clock ms. */
  goAt: number | null;
  /** Race close, room clock ms; set when the first rider finishes. */
  closeAt: number | null;
  players: Rec[];
  /** Opened by a joiner that heard no host (not created): yields to a created room while alone. */
  provisional?: boolean;
  mode: GameMode;
  /** While a called race holds GO for loads (goAt null): when the host stops waiting, room clock ms. */
  loadDeadline: number | null;
  /** Elimination series round (0: no series). */
  seriesRound: number;
  /** Elimination intermission: the next round is called at this room-clock time. */
  nextAt: number | null;
  seriesDone: boolean;
}

interface PeerInfo {
  connected: boolean;
  /** The transport said this peer left (or it said bye); late in-flight messages don't revive it. */
  gone: boolean;
  heardAt: number;
  claim: ParsedRoom | null;
  claimAt: number;
  /** The claimant was not an active member of our room (or had been silent) when it claimed. */
  outsider: boolean;
  /** The host this peer's latest heartbeat says has admitted it (itself when hosting). */
  follows: PeerId | null;
  tokens: number;
  tokensAt: number;
  /** Host: identity-change budget (token bucket) for this peer. */
  idTokens: number;
  idTokensAt: number;
  /** Host: when we last sent this peer a snapshot in answer to a re-sent join. */
  resnapAt: number;
  /** Reaction budget (token bucket) for this peer. */
  rxTokens: number;
  rxAt: number;
}

interface Mine {
  rk: string | null;
  progress: number;
  finishTime: number | null;
  score: number;
  retired: boolean;
  /** The trail for this race has loaded here. */
  loaded: boolean;
}

interface Seen {
  inRoom: boolean;
  hostId: PeerId | null;
  active: Map<PeerId, RoomPlayer>;
  phase: RoomPhase | null;
  countdownRk: string | null;
  goRk: string | null;
  resultsRk: string | null;
  finished: Set<string>;
  /** Riders gone from the roster whose "left" notice is held (see LEFT_NOTICE_GRACE_MS). */
  pendingLeft: Map<PeerId, { player: RoomPlayer; until: number }>;
}

export interface NetSessionOptions {
  transportFactory: TransportFactory;
  /** Milliseconds, monotonic. Defaults to performance.now(). Injected by tests. */
  now?: () => number;
  /** [0, 1). Defaults to Math.random. Injected by tests (room codes, race keys). */
  random?: () => number;
}

function freshMine(rk: string | null): Mine {
  return { rk, progress: 0, finishTime: null, score: 0, retired: false, loaded: false };
}
function freshSeen(): Seen {
  return {
    inRoom: false,
    hostId: null,
    active: new Map(),
    phase: null,
    countdownRk: null,
    goRk: null,
    resultsRk: null,
    finished: new Set(),
    pendingLeft: new Map(),
  };
}
function newRec(id: PeerId, identity: RiderIdentity): Rec {
  return {
    id,
    identity,
    ready: false,
    slot: -1,
    progress: 0,
    progressAt: -Infinity,
    finishTime: null,
    score: 0,
    retired: false,
    left: false,
    pingMs: 0,
    reportsLoad: false,
    loadState: 2,
    outRound: 0,
  };
}
function newRoom(epoch: number, zoneId: ZoneId, mode: GameMode, players: Rec[], cond: string = STANDARD_CODE, level: Difficulty = 'easy'): Room {
  return {
    epoch,
    zoneId,
    cond,
    level,
    phase: 'lobby',
    raceId: 0,
    rk: null,
    goAt: null,
    closeAt: null,
    players,
    mode,
    loadDeadline: null,
    seriesRound: 0,
    nextAt: null,
    seriesDone: false,
  };
}
function resetRace(p: Rec): void {
  p.slot = -1;
  p.progress = 0;
  p.progressAt = -Infinity;
  p.finishTime = null;
  p.score = 0;
  p.retired = false;
  p.loadState = 2;
}
function cloneRoom(r: Room): Room {
  return { ...r, players: r.players.map((p) => ({ ...p })) };
}
function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
function errorText(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return msg.slice(0, 200) || 'unknown error';
}

const PHASE_TO_WIRE: Record<Phase, WirePhase> = { lobby: 'l', race: 'r', results: 'x' };
const WIRE_TO_PHASE: Record<WirePhase, Phase> = { l: 'lobby', r: 'race', x: 'results' };

export class NetSession implements NetSessionApi {
  public state: SessionState = createInitialSessionState();

  private readonly factory: TransportFactory;
  private readonly now: () => number;
  private readonly random: () => number;

  private readonly stateSubs = new Set<(s: SessionState) => void>();
  private readonly eventSubs = new Set<(e: SessionEvent) => void>();
  private readonly poseSubs = new Set<(peer: PeerId, pose: number[]) => void>();

  // connection
  private gen = 0;
  private transport: Transport | null = null;
  private opened = false;
  private mode: 'create' | 'join' = 'join';
  private status: SessionStatus = 'idle';
  private error: string | null = null;
  private code: string | null = null;
  private selfId: PeerId = PROVISIONAL_ID;
  private connectStartedAt = 0;
  private joinWaitUntil = 0;
  private foreignVersionSeen = false;
  private leftReason: string | null = null;

  // local rider
  private identity: RiderIdentity = defaultIdentity();
  private myReady = false;
  private mine: Mine = freshMine(null);
  private zonePref: ZoneId = 'honey_run';
  private condPref: string = STANDARD_CODE;
  private levelPref: Difficulty = 'easy';
  private modePref: GameMode = 'race';
  private reportsLoad = false;
  private lastBellAt = -Infinity;
  private emoteTokens = EMOTE_BURST;
  private emoteAt = 0;

  // room
  private room: Room | null = null;
  /** Highest race id seen in any room lineage this session (race ids never repeat for a peer). */
  private maxRaceId = 0;
  private hostId: PeerId | null = null;
  private admitted = false;
  private hostSince = 0;
  private peers = new Map<PeerId, PeerInfo>();
  private blacklist = new Map<PeerId, number>();
  private fallback: { room: Room; wasHost: boolean; hostId: PeerId | null } | null = null;
  private readonly clock = new ClockSync();

  // timers (local ms)
  private lastUpdateAt: number | null = null;
  private nextPingAt = 0;
  private burstLeft = 0;
  private nextBurstAt = 0;
  private lastAnnounceAt = -Infinity;
  private announceDirty = false;
  private hostLostAt: number | null = null;
  private settleUntil = 0;
  private suspectUntil = 0;
  private listenUntil = 0;
  /** When we started asking the followed host to admit us (null when admitted or not asking yet). */
  private joinAskSince: number | null = null;
  private lastMeSentAt = -Infinity;
  private lastResendAt = -Infinity;
  private nextPoseAt = -Infinity;

  // publishing
  private seen: Seen = freshSeen();
  private lastSig = '';
  private lastChurnSig = '';
  private lastNotifyAt = -Infinity;
  private inCommit = false;
  private pendingCommit = false;

  /** Inbound messages dropped as malformed, unauthorised or over budget. For tests and debugging. */
  public droppedMessages = 0;
  /** Reactions dropped for being over a peer's budget (also counted in droppedMessages). */
  public droppedReactions = 0;

  constructor(options: NetSessionOptions) {
    this.factory = options.transportFactory;
    this.now = options.now ?? (() => performance.now());
    this.random = options.random ?? Math.random;
  }

  // =============================================================================================
  // Subscriptions
  // =============================================================================================

  public subscribe(cb: (state: SessionState) => void): () => void {
    this.stateSubs.add(cb);
    return () => this.stateSubs.delete(cb);
  }
  public onEvent(cb: (event: SessionEvent) => void): () => void {
    this.eventSubs.add(cb);
    return () => this.eventSubs.delete(cb);
  }
  public onPose(cb: (peer: PeerId, pose: number[]) => void): () => void {
    this.poseSubs.add(cb);
    return () => this.poseSubs.delete(cb);
  }

  // =============================================================================================
  // Room membership
  // =============================================================================================

  public createRoom(identity: RiderIdentity, zoneId: ZoneId): string {
    this.resetConnection('You left the room.');
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += ROOM_CODE_ALPHABET[Math.floor(this.random() * ROOM_CODE_ALPHABET.length) % ROOM_CODE_ALPHABET.length];
    }
    this.identity = sanitizeIdentity(identity);
    if (isZoneId(zoneId)) this.zonePref = zoneId;
    this.mode = 'create';
    this.code = code;
    this.status = 'connecting';
    this.error = null;
    this.room = newRoom(1, this.zonePref, this.modePref, [this.ownRec()], this.condPref, this.levelPref);
    this.hostId = this.selfId;
    this.admitted = true;
    this.hostSince = this.now();
    this.clock.reset(0);
    this.openTransport(code);
    this.commit();
    return code;
  }

  public joinRoom(code: string, identity: RiderIdentity): void {
    this.resetConnection('You left the room.');
    this.identity = sanitizeIdentity(identity);
    const c = normaliseRoomCode(typeof code === 'string' ? code : '');
    if (!isValidRoomCode(c)) {
      this.status = 'error';
      this.error = `That isn't a room code. Codes are ${ROOM_CODE_LENGTH} letters and numbers, like K7QPM.`;
      this.commit();
      return;
    }
    this.mode = 'join';
    this.code = c;
    this.status = 'connecting';
    this.error = null;
    this.clock.reset(0);
    this.openTransport(c);
    this.commit();
  }

  public leave(): void {
    if (this.status === 'idle') return;
    this.leftReason = 'You left the room.';
    this.closeTransport(true);
    this.clearRoom();
    this.status = 'idle';
    this.error = null;
    this.code = null;
    this.commit();
  }

  public setIdentity(identity: RiderIdentity): void {
    this.identity = sanitizeIdentity(identity);
    if (this.isHost()) this.announceDirty = true;
    else this.sendMeToHost();
    this.commit();
  }

  public expectLoadReports(on: boolean): void {
    this.reportsLoad = !!on;
    if (this.status === 'idle' || this.status === 'error') return;
    if (this.isHost()) this.announceDirty = true;
    else this.sendMeToHost();
    this.commit();
  }

  public setReady(ready: boolean): void {
    if (!this.room || this.room.phase !== 'lobby' || !this.admitted) return;
    this.myReady = !!ready;
    if (this.isHost()) this.announceDirty = true;
    else this.sendMeToHost();
    this.commit();
  }

  // =============================================================================================
  // Host controls
  // =============================================================================================

  public setZone(zoneId: ZoneId): void {
    if (!this.isHost() || !this.room || this.room.phase === 'race' || !isZoneId(zoneId)) return;
    this.room.zoneId = zoneId;
    this.zonePref = zoneId;
    this.announceDirty = true;
    this.commit();
  }

  public setCondition(code: string): void {
    if (!this.isHost() || !this.room || this.room.phase === 'race' || !isConditionCode(code)) return;
    this.room.cond = code;
    this.condPref = code;
    this.announceDirty = true;
    this.commit();
  }

  public setDifficulty(level: Difficulty): void {
    if (!this.isHost() || !this.room || this.room.phase === 'race' || !isDifficulty(level)) return;
    this.room.level = level;
    this.levelPref = level;
    this.announceDirty = true;
    this.commit();
  }

  public setMode(mode: GameMode): void {
    const room = this.room;
    if (!this.isHost() || !room || room.phase !== 'lobby' || !GAME_MODES.includes(mode)) return;
    room.mode = mode;
    this.modePref = mode;
    this.announceDirty = true;
    this.commit();
  }

  public startRace(): void {
    const room = this.room;
    if (!this.isHost() || !room || room.phase === 'race' || this.status !== 'in_room') return;
    this.syncSelf();
    room.players = room.players.filter((p) => !p.left);
    let racers: Rec[] = room.players;
    if (room.mode === 'elim') {
      const continuing = room.phase === 'results' && room.seriesRound > 0 && !room.seriesDone;
      if (!continuing) {
        room.seriesRound = 0;
        room.seriesDone = false;
        for (const p of room.players) p.outRound = 0;
      }
      racers = room.players.filter((p) => p.outRound === 0);
      if (continuing && racers.length <= 1) {
        // Everyone else left during the intermission: the series is over.
        room.seriesDone = true;
        room.nextAt = null;
        this.announceDirty = true;
        this.commit();
        return;
      }
      room.seriesRound++;
    } else {
      room.seriesRound = 0;
      room.seriesDone = false;
      for (const p of room.players) p.outRound = 0;
    }
    room.nextAt = null;
    for (const p of room.players) resetRace(p);
    let slot = 0;
    for (const p of racers) {
      p.slot = slot < MAX_RIDERS ? slot++ : -1;
      if (p.slot >= 0) p.loadState = p.reportsLoad ? 0 : 2;
    }
    room.raceId = Math.max(room.raceId, this.maxRaceId) + 1;
    this.maxRaceId = room.raceId;
    room.rk = this.randomKey();
    const now = this.roomNow();
    if (racers.some((p) => p.slot >= 0 && p.loadState === 0)) {
      // Hold GO until everyone has built the trail (hostCheckRace sets it).
      room.goAt = null;
      room.loadDeadline = now + LOAD_WAIT_MAX_SECONDS * 1000;
    } else {
      room.goAt = now + COUNTDOWN_SECONDS * 1000;
      room.loadDeadline = null;
    }
    room.closeAt = null;
    room.phase = 'race';
    this.mine = freshMine(room.rk);
    this.announceDirty = true;
    this.commit();
  }

  public endRace(): void {
    if (!this.isHost() || !this.room || this.room.phase !== 'race') return;
    this.closeRace();
    this.commit();
  }

  public returnToLobby(): void {
    const room = this.room;
    if (!this.isHost() || !room || room.phase === 'lobby') return;
    room.players = room.players.filter((p) => !p.left);
    for (const p of room.players) {
      resetRace(p);
      p.ready = false;
      p.outRound = 0;
    }
    room.phase = 'lobby';
    room.goAt = null;
    room.closeAt = null;
    room.loadDeadline = null;
    room.seriesRound = 0;
    room.nextAt = null;
    room.seriesDone = false;
    this.myReady = false;
    this.announceDirty = true;
    this.commit();
  }

  // =============================================================================================
  // Racing
  // =============================================================================================

  public raceClock(): number {
    const room = this.room;
    if (!room || room.phase === 'lobby' || room.goAt === null || this.status !== 'in_room') return NaN;
    return (this.roomNow() - room.goAt) / 1000;
  }

  public sendPose(pose: number[], progress: number, score?: number): void {
    const room = this.room;
    if (this.status !== 'in_room' || !room || room.phase === 'lobby' || !this.admitted || !this.transport) return;
    const me = this.selfRec();
    if (!me || me.slot < 0 || !Array.isArray(pose)) return;
    this.ensureMine();
    const g = Number.isFinite(progress) ? clamp(progress, 0, MAX_PROGRESS) : this.mine.progress;
    const live = room.phase === 'race' && this.mine.finishTime === null;
    if (live) this.mine.progress = g;
    const withScore = typeof score === 'number' && Number.isFinite(score);
    if (live && withScore) this.mine.score = Math.round(clamp(score, -MAX_SCORE, MAX_SCORE));
    const now = this.now();
    if (now < this.nextPoseAt) return;
    const interval = 1000 / POSE_HZ;
    this.nextPoseAt = now - this.nextPoseAt > interval ? now + interval : this.nextPoseAt + interval;
    const msg: PoseMsg = { t: 'p', r: room.raceId, q: pose, g: Math.round(this.mine.progress * 10) / 10 };
    if (withScore) msg.c = this.mine.score;
    this.send(msg);
  }

  public reportLoaded(): void {
    const room = this.room;
    if (!room || room.phase !== 'race' || !this.racingInRoom()) return;
    this.ensureMine();
    if (this.mine.loaded) return;
    this.mine.loaded = true;
    if (this.isHost()) {
      this.syncSelf();
      this.announceDirty = true;
    } else if (this.hostId) {
      this.send({ t: 'ld', r: room.raceId }, this.hostId);
    }
    this.commit();
  }

  public react(kind: ReactionKind): boolean {
    const room = this.room;
    if (!REACTIONS.has(kind) || this.status !== 'in_room' || !room || !this.admitted) return false;
    const me = this.selfRec();
    if (!me || me.left) return false;
    const now = this.now();
    if (kind === 'bell') {
      if (room.phase !== 'race' || me.slot < 0 || now - this.lastBellAt < BELL_MIN_MS) return false;
      this.lastBellAt = now;
    } else {
      if (room.phase === 'race') return false;
      this.emoteTokens = Math.min(EMOTE_BURST, this.emoteTokens + (now - this.emoteAt) / EMOTE_MIN_MS);
      this.emoteAt = now;
      if (this.emoteTokens < 1) return false;
      this.emoteTokens -= 1;
    }
    this.send({ t: 'rx', k: kind });
    const self = this.state.players.find((p) => p.self);
    if (self) this.emit({ type: 'reaction', player: self, kind });
    return true;
  }

  public reportFinish(time: number, score: number): void {
    const room = this.room;
    if (!room || room.phase !== 'race' || !this.racingInRoom()) return;
    this.ensureMine();
    if (this.mine.finishTime !== null || this.mine.retired || !(this.raceClock() >= 0)) return;
    if (!Number.isFinite(time) || time < 0 || time > MAX_RACE_SECONDS) return;
    const f = Math.round(time * 1000) / 1000;
    const c = Number.isFinite(score) ? clamp(score, -MAX_SCORE, MAX_SCORE) : 0;
    this.mine.finishTime = f;
    this.mine.score = c;
    this.send({ t: 'fin', r: room.raceId, f, c });
    if (this.isHost()) {
      this.syncSelf();
      this.noteFinish();
      this.announceDirty = true;
    }
    this.commit();
  }

  public retire(): void {
    const room = this.room;
    if (!room || room.phase !== 'race' || !this.racingInRoom()) return;
    this.ensureMine();
    if (this.mine.finishTime !== null || this.mine.retired) return;
    this.mine.retired = true;
    this.send({ t: 'ret', r: room.raceId });
    if (this.isHost()) this.announceDirty = true;
    this.commit();
  }

  /**
   * The local rider has a slot in the room's current race. Also true while we're being re-admitted
   * after a host change (our row is still listed, maybe marked left): a finish or retirement in that
   * moment is kept in `mine` and re-sent once the host admits us, instead of being lost.
   */
  private racingInRoom(): boolean {
    const me = this.selfRec();
    if (!me || me.slot < 0) return false;
    return this.admitted || (this.status === 'in_room' && this.mine.rk === this.room?.rk);
  }

  // =============================================================================================
  // Frame tick
  // =============================================================================================

  public update(_dt: number): void {
    const now = this.now();
    const gap = this.lastUpdateAt === null ? 0 : now - this.lastUpdateAt;
    this.lastUpdateAt = now;
    if (this.status === 'idle' || this.status === 'error') return;
    try {
      if (!this.opened) {
        if (now - this.connectStartedAt > CONNECT_TIMEOUT_MS) {
          this.fail(`Connecting to room ${this.code} timed out. Check your internet connection and try again.`);
        }
        return;
      }
      if (gap >= GAP_SUSPECT_MS) {
        // Asleep long enough that others may have replaced the host. Listen before acting.
        this.listenUntil = now + RESUME_LISTEN_MS;
        this.joinAskSince = null; // the admission clock restarts once we're awake
        if (this.isHost()) this.suspectUntil = now + RESUME_LISTEN_MS;
      }
      for (const [id, until] of this.blacklist) if (now >= until) this.blacklist.delete(id);
      if (this.peers.size > MAX_RIDERS * 4) this.prunePeers(now);

      if (now >= this.nextPingAt) {
        this.nextPingAt = now + PING_INTERVAL_MS;
        this.sendPing();
      }
      if (this.burstLeft > 0 && this.hostId && !this.isHost() && now >= this.nextBurstAt) {
        this.burstLeft--;
        this.nextBurstAt = now + SYNC_BURST_SPACING_MS;
        this.sendPing(this.hostId);
      }

      this.electHost();
      if (this.status !== 'in_room' && this.status !== 'connecting') return;
      this.memberTick(now);
      this.hostTick(now);
    } catch (e) {
      console.error('[net] update failed', e);
    }
    this.commit();
  }

  // =============================================================================================
  // Transport plumbing
  // =============================================================================================

  private openTransport(code: string): void {
    const gen = ++this.gen;
    this.connectStartedAt = this.now();
    this.opened = false;
    let pending: Promise<Transport>;
    try {
      pending = Promise.resolve(this.factory());
    } catch (e) {
      this.fail(`Couldn't start multiplayer (${errorText(e)}). Check your internet connection and try again.`);
      return;
    }
    pending.then(
      (t) => {
        if (gen !== this.gen) {
          try {
            t.leave();
          } catch {
            /* ignore */
          }
          return;
        }
        this.transport = t;
        this.renameSelf(t.selfId);
        const guard =
          <A extends unknown[]>(fn: (...args: A) => void) =>
          (...args: A): void => {
            if (gen !== this.gen) return;
            try {
              fn(...args);
            } catch (e) {
              console.error('[net] session handler failed', e);
            }
          };
        try {
          t.connect(code, {
            onOpen: guard(() => this.onOpen()),
            onPeerJoin: guard((p: PeerId) => this.onPeerJoin(p)),
            onPeerLeave: guard((p: PeerId) => this.onPeerLeave(p)),
            onMessage: guard((from: PeerId, data: unknown) => this.onMessage(from, data)),
            onClose: guard((reason: string) => this.onClose(reason)),
          });
        } catch (e) {
          if (gen === this.gen) {
            this.fail(`Couldn't connect to room ${code} (${errorText(e)}). Check your internet connection and try again.`);
          }
          return;
        }
        if (gen === this.gen) this.commit();
      },
      (e) => {
        if (gen !== this.gen) return;
        this.fail(`Couldn't start multiplayer (${errorText(e)}). Check your internet connection and try again.`);
      },
    );
  }

  private renameSelf(id: PeerId): void {
    const old = this.selfId;
    this.selfId = id;
    if (this.hostId === old) this.hostId = id;
    const rec = this.room?.players.find((p) => p.id === old);
    if (rec) rec.id = id;
  }

  private onOpen(): void {
    const now = this.now();
    if (this.opened) {
      // Reconnected: re-introduce ourselves.
      this.sendPing();
      if (this.isHost()) this.announceDirty = true;
      else if (!this.admitted) this.send(this.meMsg());
      this.commit();
      return;
    }
    this.opened = true;
    this.nextPingAt = now + PING_INTERVAL_MS;
    this.sendPing();
    if (this.mode === 'create') {
      this.status = 'in_room';
      this.announceDirty = true;
    } else {
      this.joinWaitUntil = now + (this.transport?.kind === 'p2p' ? JOIN_WAIT_P2P_MS : JOIN_WAIT_MS);
      this.send(this.meMsg());
      this.lastMeSentAt = now;
    }
    this.commit();
  }

  private onPeerJoin(peer: PeerId): void {
    if (!isPeerId(peer) || peer === this.selfId) return;
    const info = this.peerInfo(peer);
    info.connected = true;
    info.gone = false;
    const now = this.now();
    this.sendPing(peer);
    if (this.isHost() && this.opened && now >= this.suspectUntil && this.room) {
      this.send(this.snapshot(), peer);
    } else if (!this.admitted && this.opened) {
      this.send(this.meMsg(), peer);
    }
    this.commit();
  }

  private onPeerLeave(peer: PeerId): void {
    const info = this.peers.get(peer);
    if (info) {
      info.connected = false;
      info.gone = true;
    }
    this.handleDeparture(peer);
    this.commit();
  }

  private handleDeparture(peer: PeerId): void {
    if (this.isHost()) {
      this.dropPlayer(peer);
    } else if (peer === this.hostId) {
      this.electHost();
    }
  }

  private onClose(reason: string): void {
    const why = typeof reason === 'string' && reason ? reason.slice(0, 200) : 'connection closed';
    if (!this.opened) {
      this.fail(`Couldn't connect to room ${this.code} (${why}). Check your internet connection and try again.`);
      return;
    }
    this.leftReason = `Lost connection to the room (${why}).`;
    this.closeTransport(false);
    this.clearRoom();
    this.status = 'idle';
    this.code = null;
    this.commit();
  }

  private onMessage(from: PeerId, data: unknown): void {
    if (!isPeerId(from) || from === this.selfId) return;
    const now = this.now();
    const info = this.peerInfo(from);
    // Token bucket per peer: a flood can't starve the frame loop.
    info.tokens = Math.min(RATE_BURST, info.tokens + ((now - info.tokensAt) / 1000) * RATE_PER_SECOND);
    info.tokensAt = now;
    if (info.tokens < 1) {
      this.droppedMessages++;
      return;
    }
    info.tokens -= 1;
    const msg = parseMessage(data);
    if (!msg) {
      this.droppedMessages++;
      return;
    }
    const prevHeard = info.heardAt;
    // Liveness counts only heartbeats the sender's frame loop produces (pings and poses), not
    // replies its message handlers make: a backgrounded tab that still answers pings is silent.
    if (msg.t === 'pi' || msg.t === 'p') info.heardAt = now;
    if (!info.gone) info.connected = true;

    switch (msg.t) {
      case 'p':
        this.onPoseMsg(from, msg);
        return; // churn only; published by update()
      case 'pi':
        info.follows = msg.h || null;
        if (msg.h !== from && info.claim) {
          info.claim = null; // it no longer hosts: its last claim is withdrawn
          this.electHost();
          this.commit();
        }
        if (this.isHost()) {
          this.send({ t: 'po', s: msg.s, h: this.roomNow() }, from);
          const rec = this.findRec(from);
          if (rec && msg.p >= 0) rec.pingMs = Math.round(msg.p);
        }
        return;
      case 'po':
        if (from !== this.hostId || this.isHost()) return this.drop();
        this.clock.add(msg.s, msg.h, now);
        return;
      case 'room':
        this.onRoomMsg(from, msg, prevHeard, now);
        break;
      case 'me':
        if (!this.isHost()) return; // only the host admits; harmless otherwise
        this.onMeMsg(from, msg);
        break;
      case 'deny':
        if (from !== this.hostId || this.isHost() || this.admitted) return this.drop();
        this.onDeny(msg.why);
        return;
      case 'fin':
        this.onFinMsg(from, msg.r, msg.f, msg.c);
        break;
      case 'ret':
        this.onRetMsg(from, msg.r);
        break;
      case 'bye':
        info.connected = false;
        info.gone = true;
        this.handleDeparture(from);
        break;
      case 'ld':
        this.onLoadedMsg(from, msg.r);
        break;
      case 'rx':
        this.onReactMsg(from, msg.k, now);
        return; // nothing in the room changes
    }
    this.commit();
  }

  private drop(): void {
    this.droppedMessages++;
  }

  // =============================================================================================
  // Inbound handlers
  // =============================================================================================

  private onRoomMsg(from: PeerId, msg: ParsedRoom, prevHeard: number, now: number): void {
    const info = this.peerInfo(from);
    if (msg.v !== NET_PROTOCOL) {
      this.foreignVersionSeen = true;
      info.claim = null;
      return;
    }
    // A claimant must list itself as an active player.
    if (!msg.ps.some((p) => p.i === from && !p.lf)) return this.drop();
    if (this.isBlacklisted(from, now)) return;
    info.claim = msg;
    info.claimAt = now;
    info.outsider = !this.isActiveMember(from) || prevHeard < now - HOST_TIMEOUT_MS;
    if (from === this.hostId && !this.isHost()) this.applySnapshot(msg);
    this.electHost();
  }

  private onMeMsg(from: PeerId, msg: ParsedMe): void {
    const room = this.room;
    if (!room) return;
    if (msg.v !== NET_PROTOCOL) {
      this.sendDeny(from, 'version');
      return;
    }
    this.maxRaceId = Math.max(this.maxRaceId, msg.ri);
    if (room.phase === 'lobby' && this.maxRaceId > room.raceId) {
      // A peer from a merged lineage has seen later races: keep race ids increasing for everyone.
      room.raceId = this.maxRaceId;
      this.announceDirty = true;
    }
    const rec = this.findRec(from);
    const info = this.peerInfo(from);
    const now = this.now();
    const lr = msg.lr === 1;
    if (rec && rec.reportsLoad !== lr) {
      rec.reportsLoad = lr;
      if (!lr && rec.loadState === 0) rec.loadState = 2;
      this.announceDirty = true;
    }
    if (rec && !rec.left) {
      let changed = false;
      if (!sameIdentity(rec.identity, msg.identity)) {
        // Throttled: every change rebuilds this rider's bike on every screen. A change that has to
        // wait is not lost - the rider re-sends while our snapshot still shows the old one.
        info.idTokens = Math.min(IDENTITY_BURST, info.idTokens + (now - info.idTokensAt) / IDENTITY_MIN_MS);
        info.idTokensAt = now;
        if (info.idTokens >= 1) {
          info.idTokens -= 1;
          rec.identity = msg.identity;
          changed = true;
        }
      }
      if (room.phase === 'lobby' && rec.ready !== !!msg.rd) {
        rec.ready = !!msg.rd;
        changed = true;
      }
      if (changed) this.announceDirty = true;
      else if (now - info.resnapAt >= RESNAP_MIN_MS) {
        info.resnapAt = now;
        this.send(this.snapshot(), from); // a re-sent join: they may have missed our snapshot
      }
      return;
    }
    const active = room.players.filter((p) => !p.left).length;
    if (active >= MAX_RIDERS) {
      this.sendDeny(from, 'full');
      return;
    }
    if (rec) {
      rec.left = false; // a racer coming back to the same race keeps their slot and result
      rec.identity = msg.identity;
    } else {
      const r = newRec(from, msg.identity);
      r.ready = room.phase === 'lobby' && !!msg.rd;
      r.reportsLoad = lr;
      // Joining mid-series: watch the rest of it, ride the next one.
      if (room.mode === 'elim' && room.seriesRound > 0 && !room.seriesDone) r.outRound = -1;
      room.players.push(r);
    }
    this.announceDirty = true;
  }

  private onDeny(why: DenyReason): void {
    const code = this.code ?? '';
    if (why === 'full') {
      this.fail(`Room ${code} is full (${MAX_RIDERS} riders). Try another room code, or create your own room.`);
    } else {
      this.fail(
        `Room ${code} is running a different version of Loamline. Everyone needs to reload the page to get the latest version.`,
      );
    }
  }

  private onPoseMsg(from: PeerId, msg: PoseMsg): void {
    const room = this.room;
    if (!room || room.phase === 'lobby' || msg.r !== room.raceId) return this.drop();
    const rec = this.findRec(from);
    if (!rec || rec.slot < 0) return this.drop();
    if (room.phase === 'race' && rec.finishTime === null) {
      rec.progress = msg.g;
      rec.progressAt = this.now();
      if (msg.c !== undefined) rec.score = msg.c;
    }
    for (const cb of this.poseSubs) {
      try {
        cb(from, msg.q);
      } catch (e) {
        console.error('[net] pose listener failed', e);
      }
    }
  }

  private onFinMsg(from: PeerId, raceId: number, f: number, c: number): void {
    const room = this.room;
    if (!room || room.phase !== 'race' || raceId !== room.raceId) return this.drop();
    const rec = this.findRec(from);
    if (!rec || rec.slot < 0 || rec.finishTime !== null || rec.retired) return;
    // Nobody can finish before GO (allowing for clock error between peers): a finish that arrives
    // during the countdown would start the race-close timer for everyone.
    if (room.goAt === null) return this.drop();
    const rc = this.raceClock();
    if (Number.isFinite(rc) && rc < -FIN_SLACK_SECONDS) return this.drop();
    rec.finishTime = f;
    rec.score = c;
    if (this.isHost()) {
      this.noteFinish();
      this.announceDirty = true;
    }
  }

  private onRetMsg(from: PeerId, raceId: number): void {
    const room = this.room;
    if (!room || room.phase !== 'race' || raceId !== room.raceId) return this.drop();
    const rec = this.findRec(from);
    if (!rec || rec.slot < 0 || rec.finishTime !== null || rec.retired) return;
    rec.retired = true;
    if (this.isHost()) this.announceDirty = true;
  }

  private onLoadedMsg(from: PeerId, raceId: number): void {
    const room = this.room;
    if (!this.isHost() || !room || room.phase !== 'race' || raceId !== room.raceId) return this.drop();
    const rec = this.findRec(from);
    if (!rec || rec.slot < 0 || rec.loadState !== 0) return;
    rec.loadState = 1;
    this.announceDirty = true;
  }

  private onReactMsg(from: PeerId, kind: ReactionKind, now: number): void {
    const room = this.room;
    const rec = this.findRec(from);
    if (!room || !rec || rec.left || this.status !== 'in_room') return this.drop();
    // A bell comes from a racer during a race; emotes belong to the lobby and the results.
    if (kind === 'bell' ? room.phase !== 'race' || rec.slot < 0 : room.phase === 'race') return this.drop();
    const info = this.peerInfo(from);
    info.rxTokens = Math.min(REACT_BURST, info.rxTokens + ((now - info.rxAt) / 1000) * REACT_PER_SECOND);
    info.rxAt = now;
    if (info.rxTokens < 1) {
      this.droppedReactions++;
      return this.drop();
    }
    info.rxTokens -= 1;
    const player = this.state.players.find((p) => p.id === from && !p.self);
    if (player) this.emit({ type: 'reaction', player, kind });
  }

  /** Apply a snapshot from the host we follow. */
  private applySnapshot(snap: ParsedRoom): void {
    const prev = this.room;
    const now = this.now();
    const phase = WIRE_TO_PHASE[snap.ph];
    const sameRace = !!prev && prev.rk === snap.rk && phase === 'race';
    const old = new Map(prev?.players.map((p) => [p.id, p]) ?? []);
    const players: Rec[] = snap.ps.map((w) => {
      const rec: Rec = {
        id: w.i,
        identity: w.identity,
        ready: !!w.rd,
        slot: w.s,
        progress: w.g,
        progressAt: -Infinity,
        finishTime: w.f,
        score: w.c,
        retired: !!w.rt,
        left: !!w.lf,
        pingMs: w.pg,
        reportsLoad: w.ld !== 2,
        loadState: phase === 'race' && w.s >= 0 ? (w.ld ?? 2) : 2,
        outRound: w.x ?? 0,
      };
      const o = old.get(w.i);
      if (o && sameRace && rec.slot >= 0) {
        // Keep facts we heard directly from the rider that the host hasn't relayed yet.
        if (rec.finishTime === null && o.finishTime !== null) {
          rec.finishTime = o.finishTime;
          rec.score = o.score;
        }
        if (o.retired && rec.finishTime === null) rec.retired = true;
        if (now - o.progressAt < POSE_FRESH_MS) {
          rec.progress = o.progress;
          rec.progressAt = o.progressAt;
          if (rec.finishTime === null) rec.score = o.score;
        }
      }
      return rec;
    });
    if (prev && phase === 'lobby' && (prev.phase !== 'lobby' || prev.rk !== snap.rk)) this.myReady = false;
    this.maxRaceId = Math.max(this.maxRaceId, snap.ri);
    this.room = {
      epoch: snap.e,
      zoneId: snap.z,
      cond: snap.cd ?? STANDARD_CODE,
      level: cleanDifficulty(snap.dl),
      phase,
      raceId: snap.ri,
      rk: snap.rk,
      goAt: snap.go,
      closeAt: snap.ce,
      players,
      mode: WIRE_TO_MODE[snap.md ?? 'r'],
      loadDeadline: phase === 'race' && snap.go === null ? (snap.lw ?? null) : null,
      seriesRound: snap.sr ?? 0,
      nextAt: snap.nx ?? null,
      seriesDone: snap.sd === 1,
    };
    const view = snap.ps.find((p) => p.i === this.selfId);
    this.admitted = !!view && !view.lf;
    // Not admitted: memberTick() asks to join from the frame loop, so a tab whose frames have
    // stopped doesn't keep re-joining from its message handlers.
    if (!this.admitted) return;
    if (this.joinAskSince !== null || this.fallback) this.sendPing(); // just admitted: say so now
    this.joinAskSince = null;
    this.fallback = null;
    if (this.status === 'connecting') this.status = 'in_room';
    // Correct the host if its view of us is stale (e.g. it just took over).
    this.ensureMine();
    const raceIsMine = phase === 'race' && this.mine.rk === snap.rk && view!.s >= 0;
    const needMe =
      !sameIdentity(view!.identity, this.identity) ||
      (view!.ld !== 2) !== this.reportsLoad ||
      (phase === 'lobby' && (!!view!.rd !== this.myReady || this.maxRaceId > snap.ri));
    const needFin = raceIsMine && this.mine.finishTime !== null && view!.f === null;
    const needRet = raceIsMine && this.mine.retired && !view!.rt && view!.f === null;
    const needLd = raceIsMine && this.mine.loaded && view!.ld === 0;
    if ((needMe || needFin || needRet || needLd) && now - this.lastResendAt >= RESEND_MS) {
      this.lastResendAt = now;
      if (needMe) this.sendMeToHost();
      if (needLd) this.send({ t: 'ld', r: snap.ri }, this.hostId!);
      if (needFin) this.send({ t: 'fin', r: snap.ri, f: this.mine.finishTime!, c: this.mine.score }, this.hostId!);
      if (needRet) this.send({ t: 'ret', r: snap.ri }, this.hostId!);
    }
  }

  // =============================================================================================
  // Election
  // =============================================================================================

  private electHost(): void {
    if (!this.opened || !this.transport) return;
    if (this.status !== 'in_room' && this.status !== 'connecting') return;
    const now = this.now();
    const selfIsHost = this.isHost();
    const cur = this.hostId;
    // A followed host is live while we hear its heartbeats and it hasn't withdrawn its claim.
    const curLive =
      cur !== null &&
      (selfIsHost || (this.isLive(cur, now) && !!this.peers.get(cur)?.claim && !this.isBlacklisted(cur, now)));
    const curClaim = cur === null ? null : selfIsHost ? this.ownClaim() : this.claimOf(cur);

    let best: Claim | null = null;
    for (const [id, info] of this.peers) {
      if (id === cur || id === this.selfId || !info.claim) continue;
      if (!this.isLive(id, now) || now - info.claimAt > HOST_TIMEOUT_MS || this.isBlacklisted(id, now)) continue;
      const c = this.claimOf(id)!;
      if (curLive && curClaim) {
        const suspect = selfIsHost && now < this.suspectUntil;
        const rival = c.epoch === curClaim.epoch && now < this.settleUntil;
        // Its own heartbeats say it hosts, so it no longer follows our host: it split off (e.g. only
        // its side saw a relay reconnect as us leaving). Without this, neither side ever yields.
        const splitOff = info.follows === id && id !== cur;
        if (!suspect && !((info.outsider || rival || splitOff) && claimBeats(c, curClaim))) continue;
        // Waking up suspicious still doesn't mean giving up a running race for a room that isn't
        // racing (rule 2a): a successor that missed the race being called would cancel it for all.
        if (suspect && curClaim.active && !c.active && c.rk !== curClaim.rk) continue;
      }
      if (!best || claimBeats(c, best)) best = c;
    }
    if (best) {
      this.follow(best.id);
      return;
    }
    if (curLive) {
      this.hostLostAt = null;
      return;
    }
    if (this.hostLostAt === null) this.hostLostAt = now;
    if (now < this.listenUntil) return;

    if (!this.room) {
      if (now < this.joinWaitUntil) return;
      if (this.foreignVersionSeen) {
        this.onDeny('version');
        return;
      }
      this.becomeHost();
      return;
    }
    // Succession: first live, non-left player in join order, skipping one per HOST_TIMEOUT_MS of
    // nobody claiming.
    const candidates: PeerId[] = [];
    for (const p of this.room.players) {
      if (p.left || p.id === cur) continue;
      if (p.id === this.selfId || this.isLive(p.id, now)) candidates.push(p.id);
    }
    if (!candidates.includes(this.selfId)) candidates.push(this.selfId);
    const step = Math.floor((now - this.hostLostAt) / HOST_TIMEOUT_MS);
    if (candidates[Math.min(step, candidates.length - 1)] === this.selfId) this.becomeHost();
  }

  private follow(id: PeerId): void {
    const info = this.peers.get(id);
    if (!info?.claim) return;
    const now = this.now();
    if (this.room && !this.fallback && (this.admitted || this.isHost())) {
      this.fallback = { room: cloneRoom(this.room), wasHost: this.isHost(), hostId: this.hostId };
    }
    this.hostId = id;
    this.admitted = false;
    this.hostLostAt = null;
    this.settleUntil = now + ELECTION_SETTLE_MS;
    this.suspectUntil = 0;
    this.announceDirty = false;
    this.joinAskSince = null;
    this.lastMeSentAt = -Infinity;
    this.clock.reset(); // keep the offset: a successor continues the same room clock
    this.burstLeft = SYNC_BURST_PINGS;
    this.nextBurstAt = now;
    this.applySnapshot(info.claim);
    this.sendPing(); // withdraws our own claim if we were hosting, and says who we follow now
  }

  private becomeHost(): void {
    const now = this.now();
    const prevHost = this.hostId;
    let maxEpoch = this.room?.epoch ?? 0;
    for (const [id, info] of this.peers) {
      if (info.claim && !this.isBlacklisted(id, now)) maxEpoch = Math.max(maxEpoch, info.claim.e);
    }
    maxEpoch = Math.min(maxEpoch, MAX_EPOCH - 1);
    if (!this.room) {
      this.room = newRoom(0, this.zonePref, this.modePref, [], this.condPref, this.levelPref);
      this.room.provisional = true;
    }
    const room = this.room;
    room.epoch = maxEpoch + 1;
    this.hostId = this.selfId;
    this.admitted = true;
    this.fallback = null;
    this.hostLostAt = null;
    this.settleUntil = now + ELECTION_SETTLE_MS;
    this.suspectUntil = 0;
    this.hostSince = now;
    this.burstLeft = 0;
    this.clock.reset(); // freeze our estimate of the room clock: we are now its reference
    const me = this.selfRec();
    if (me) me.left = false;
    else room.players.push(this.ownRec());
    for (const p of [...room.players]) {
      if (p.id === this.selfId) continue;
      if (p.id === prevHost || !this.peers.get(p.id)?.connected || this.isBlacklisted(p.id, now)) this.dropPlayer(p.id);
    }
    if (this.status === 'connecting') this.status = 'in_room';
    this.announceDirty = true;
    this.flushAnnounce();
    this.sendPing();
  }

  private ownClaim(): Claim | null {
    const room = this.room;
    if (!room) return null;
    return {
      id: this.selfId,
      epoch: room.epoch,
      active: room.phase === 'race',
      rk: room.rk,
      count: room.players.filter((p) => !p.left).length,
      provisional: this.isProvisional(room),
    };
  }

  /** A joiner's self-opened room counts as provisional while nobody else is in it. */
  private isProvisional(room: Room): boolean {
    return !!room.provisional && room.players.filter((p) => !p.left).length <= 1;
  }

  private claimOf(id: PeerId): Claim | null {
    const snap = this.peers.get(id)?.claim;
    if (!snap) return null;
    return {
      id,
      epoch: snap.e,
      active: snap.ph === 'r',
      rk: snap.rk,
      count: snap.ps.filter((p) => !p.lf).length,
      provisional: snap.pv === 1,
    };
  }

  // =============================================================================================
  // Periodic duties
  // =============================================================================================

  private memberTick(now: number): void {
    if (this.isHost() || !this.hostId || this.admitted) return;
    if (this.joinAskSince === null) this.joinAskSince = now;
    if (now - this.lastMeSentAt >= JOIN_RETRY_MS) this.sendMeToHost();
    if (now - this.joinAskSince <= ADMIT_TIMEOUT_MS) return;
    if (this.followedByMajority(this.hostId, now)) {
      // Everyone else follows it, so it is the room: keep asking rather than split off.
      this.joinAskSince = now;
      return;
    }
    // The host we follow won't admit us: stop trusting it and restore what we had.
    this.blacklist.set(this.hostId, now + BLACKLIST_MS);
    const fb = this.fallback;
    this.fallback = null;
    if (fb) {
      this.room = fb.room;
      if (fb.wasHost) {
        this.becomeHost();
      } else {
        this.hostId = fb.hostId;
        this.admitted = true;
        this.joinAskSince = null;
      }
    } else {
      this.hostId = null;
      this.hostLostAt = now;
    }
    this.electHost();
  }

  /** Forget peers that are long gone and not in the room (bounds memory against id churn). */
  private prunePeers(now: number): void {
    for (const [id, info] of this.peers) {
      if (info.connected || id === this.hostId || this.findRec(id)) continue;
      if (now - Math.max(info.heardAt, info.claimAt) > PEER_FORGET_MS) this.peers.delete(id);
    }
  }

  private hostTick(now: number): void {
    const room = this.room;
    if (!this.isHost() || !room) return;
    if (now >= this.listenUntil) {
      for (const p of [...room.players]) {
        if (p.id === this.selfId || p.left) continue;
        const heard = this.peers.get(p.id)?.heardAt ?? this.hostSince;
        if (now - Math.max(heard, this.hostSince) > DROP_MS) this.dropPlayer(p.id);
      }
    }
    if (now - this.lastAnnounceAt >= ANNOUNCE_MS) this.announceDirty = true;
    // Elimination: call the next round when the intermission is over.
    if (room.phase === 'results' && room.mode === 'elim' && room.seriesRound > 0 && !room.seriesDone) {
      if (room.nextAt !== null && this.roomNow() >= room.nextAt && this.status === 'in_room') this.startRace();
    }
  }

  private hostCheckRace(): void {
    const room = this.room;
    if (!this.isHost() || !room || room.phase !== 'race') return;
    this.syncSelf();
    const racers = room.players.filter((p) => p.slot >= 0);
    if (room.goAt === null) {
      // Holding GO for loads: release it once every racer still here has loaded, or at the cap.
      const now = this.roomNow();
      const waiting = racers.some((p) => p.loadState === 0 && !p.left && !p.retired);
      if (!waiting || room.loadDeadline === null || now >= room.loadDeadline) {
        const calledAt = (room.loadDeadline ?? now) - LOAD_WAIT_MAX_SECONDS * 1000;
        room.goAt = Math.max(now + GO_LEAD_SECONDS * 1000, calledAt + COUNTDOWN_SECONDS * 1000);
        room.loadDeadline = null;
        this.announceDirty = true;
      }
      return;
    }
    const allDone = racers.every((p) => p.finishTime !== null || p.retired || p.left);
    if (allDone || (room.closeAt !== null && this.roomNow() >= room.closeAt)) this.closeRace();
  }

  private closeRace(): void {
    const room = this.room;
    if (!room || room.phase !== 'race') return;
    this.syncSelf();
    room.phase = 'results';
    room.loadDeadline = null;
    if (room.goAt === null) room.goAt = this.roomNow(); // ended while holding for loads
    if (room.mode === 'elim' && room.seriesRound > 0) this.scoreRound(room);
    this.announceDirty = true;
  }

  /** Elimination: knock out this round's slowest / non-finishers and schedule the next round. */
  private scoreRound(room: Room): void {
    const racers = room.players.filter((p) => p.slot >= 0 && p.outRound === 0);
    const out = new Set(eliminate(racers.map((p) => ({ id: p.id, finishTime: p.finishTime, gone: p.left }))));
    for (const p of racers) if (out.has(p.id)) p.outRound = room.seriesRound;
    const alive = room.players.filter((p) => p.outRound === 0 && !p.left);
    if (alive.length <= 1) {
      room.seriesDone = true;
      room.nextAt = null;
    } else {
      room.nextAt = this.roomNow() + INTERMISSION_SECONDS * 1000;
    }
  }

  private noteFinish(): void {
    const room = this.room;
    if (room && room.closeAt === null) room.closeAt = this.roomNow() + RACE_CLOSE_AFTER_FIRST_SECONDS * 1000;
  }

  /** Host: a peer left. Racers stay listed (left) until the next lobby; everyone else is removed. */
  private dropPlayer(id: PeerId): void {
    const room = this.room;
    if (!room || id === this.selfId) return;
    const i = room.players.findIndex((p) => p.id === id);
    if (i < 0) return;
    const p = room.players[i];
    if (room.phase !== 'lobby' && p.slot >= 0) {
      if (p.left) return;
      p.left = true;
      p.ready = false;
    } else {
      room.players.splice(i, 1);
    }
    this.announceDirty = true;
  }

  // =============================================================================================
  // Sending
  // =============================================================================================

  private send(msg: unknown, to?: PeerId): void {
    const t = this.transport;
    if (!t || !this.opened) return;
    try {
      t.send(msg, to);
    } catch (e) {
      console.error('[net] send failed', e);
    }
  }

  /**
   * Heartbeat + clock ping. Also names the host that has admitted us (or ourselves when hosting;
   * '' while unadmitted): that withdraws any older claim of ours, and lets peers see which host the
   * room really follows - a host that won't admit anyone never gets named.
   */
  private sendPing(to?: PeerId): void {
    const host = this.hostId && this.room && (this.admitted || this.isHost()) ? this.hostId : '';
    this.send({ t: 'pi', s: this.now(), p: this.isHost() ? 0 : Math.round(this.clock.rtt), h: host === PROVISIONAL_ID ? '' : host }, to);
  }

  private meMsg(): ReturnType<typeof identityToWire> & { t: 'me'; v: number; rd: 0 | 1; ri: number; lr: 0 | 1 } {
    return { t: 'me', v: NET_PROTOCOL, rd: this.myReady ? 1 : 0, ri: this.maxRaceId, lr: this.reportsLoad ? 1 : 0, ...identityToWire(this.identity) };
  }

  private sendMeToHost(): void {
    if (!this.hostId || this.isHost() || !this.opened) return;
    this.lastMeSentAt = this.now();
    this.send(this.meMsg(), this.hostId);
  }

  private sendDeny(to: PeerId, why: DenyReason): void {
    this.send({ t: 'deny', v: NET_PROTOCOL, why }, to);
  }

  private snapshot(): RoomMsg {
    this.syncSelf();
    const room = this.room!;
    const racing = room.phase === 'race';
    return {
      t: 'room',
      v: NET_PROTOCOL,
      e: room.epoch,
      z: room.zoneId,
      cd: room.cond,
      // Rider level: only when it is not Easy, so an Easy room's snapshot is exactly what it was before levels.
      ...(room.level !== 'easy' ? { dl: room.level } : {}),
      ph: PHASE_TO_WIRE[room.phase],
      ri: room.raceId,
      rk: room.rk,
      go: room.goAt,
      ce: room.closeAt,
      ...(this.isProvisional(room) ? { pv: 1 as const } : {}),
      md: MODE_TO_WIRE[room.mode],
      lw: racing && room.goAt === null ? room.loadDeadline : null,
      sr: room.seriesRound,
      nx: room.nextAt,
      sd: room.seriesDone ? 1 : 0,
      ps: room.players.map((p) => ({
        i: p.id,
        ...identityToWire(p.identity),
        rd: p.ready ? 1 : 0,
        s: p.slot,
        g: Math.round(p.progress * 10) / 10,
        f: p.finishTime,
        c: p.score,
        rt: p.retired ? 1 : 0,
        lf: p.left ? 1 : 0,
        pg: Math.round(p.pingMs),
        // In a race: the racer's load state. Otherwise: whether they report loads at all.
        ld: racing && p.slot >= 0 ? p.loadState : p.reportsLoad ? 1 : 2,
        x: p.outRound,
      })),
    };
  }

  private flushAnnounce(): void {
    if (!this.announceDirty || !this.isHost() || !this.opened || !this.room) return;
    const now = this.now();
    if (now < this.suspectUntil) return;
    // Coalesce: a burst of changes goes out as one snapshot (the next commit sends what's left).
    if (now - this.lastAnnounceAt < ANNOUNCE_MIN_MS) return;
    this.announceDirty = false;
    this.lastAnnounceAt = now;
    this.send(this.snapshot());
  }

  // =============================================================================================
  // Helpers
  // =============================================================================================

  private isHost(): boolean {
    return this.hostId !== null && this.hostId === this.selfId && this.room !== null;
  }
  private roomNow(): number {
    return this.now() + this.clock.offset;
  }
  private selfRec(): Rec | undefined {
    return this.room?.players.find((p) => p.id === this.selfId);
  }
  private ownRec(): Rec {
    const r = newRec(this.selfId, this.identity);
    r.reportsLoad = this.reportsLoad;
    return r;
  }
  private findRec(id: PeerId): Rec | undefined {
    return this.room?.players.find((p) => p.id === id);
  }
  private isActiveMember(id: PeerId): boolean {
    return !!this.room?.players.some((p) => p.id === id && !p.left);
  }
  /**
   * Our connection to `id` is still up and it never said goodbye: it hasn't gone anywhere, even if
   * it was dropped from the roster for a moment (a stall that cost it the host role, a re-admission).
   */
  private stillHere(id: PeerId, _now: number): boolean {
    const info = this.peers.get(id);
    return !!info && info.connected && !info.gone;
  }
  /** A held "left" notice is due (its grace ran out, or the rider really went). */
  private leftNoticesDue(now: number): boolean {
    for (const [id, pend] of this.seen.pendingLeft) if (now >= pend.until || !this.stillHere(id, now)) return true;
    return false;
  }
  private isLive(id: PeerId, now: number): boolean {
    const info = this.peers.get(id);
    return !!info && info.connected && now - info.heardAt <= HOST_TIMEOUT_MS;
  }
  private isBlacklisted(id: PeerId, now: number): boolean {
    const until = this.blacklist.get(id);
    return until !== undefined && now < until && !this.followedByMajority(id, now);
  }

  /**
   * Most of the live peers we hear say (in their own heartbeats) that `id` has admitted them. A host
   * the room really follows is never blacklisted; an outsider that admits nobody can't fake this.
   */
  private followedByMajority(id: PeerId, now: number): boolean {
    let live = 0;
    let following = 0;
    for (const [pid, info] of this.peers) {
      if (pid === id || !this.isLive(pid, now)) continue;
      live++;
      if (info.follows === id) following++;
    }
    return following > 0 && following * 2 > live;
  }
  private peerInfo(id: PeerId): PeerInfo {
    let info = this.peers.get(id);
    if (!info) {
      const now = this.now();
      info = {
        connected: false,
        gone: false,
        heardAt: -Infinity,
        claim: null,
        claimAt: -Infinity,
        outsider: true,
        follows: null,
        tokens: RATE_BURST,
        tokensAt: now,
        idTokens: IDENTITY_BURST,
        idTokensAt: now,
        resnapAt: -Infinity,
        rxTokens: REACT_BURST,
        rxAt: now,
      };
      this.peers.set(id, info);
    }
    return info;
  }
  private randomKey(): string {
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let k = '';
    for (let i = 0; i < RACE_KEY_LENGTH; i++) k += abc[Math.floor(this.random() * abc.length) % abc.length];
    return k;
  }

  /** Start a new race's local record when the room's race key changes. */
  private ensureMine(): void {
    const room = this.room;
    if (room && room.phase !== 'lobby' && room.rk && this.mine.rk !== room.rk) this.mine = freshMine(room.rk);
  }

  /** Write the local rider's own facts into its room record. */
  private syncSelf(): void {
    const room = this.room;
    const rec = this.selfRec();
    if (!room || !rec) return;
    this.ensureMine();
    rec.identity = this.identity;
    rec.ready = room.phase === 'lobby' ? this.myReady : rec.ready;
    rec.reportsLoad = this.reportsLoad;
    if (room.phase !== 'lobby' && rec.slot >= 0 && this.mine.rk === room.rk) {
      if (room.phase === 'race') rec.progress = this.mine.progress;
      if (this.mine.finishTime !== null) {
        rec.finishTime = this.mine.finishTime;
        rec.score = this.mine.score;
      } else if (room.phase === 'race') {
        rec.score = this.mine.score;
      }
      if (this.mine.retired && rec.finishTime === null) rec.retired = true;
      if (room.phase === 'race' && this.mine.loaded && rec.loadState === 0) rec.loadState = 1;
    }
    rec.pingMs = this.isHost() ? 0 : Math.max(0, Math.round(this.clock.rtt));
  }

  private resetConnection(reason: string): void {
    if (this.status === 'in_room' || this.status === 'connecting') {
      this.leftReason = reason;
      this.closeTransport(true);
      this.clearRoom();
      this.status = 'idle';
      this.commit();
    }
    this.closeTransport(false);
    this.clearRoom();
    this.error = null;
    this.leftReason = null;
  }

  private closeTransport(sayBye: boolean): void {
    this.gen++;
    const t = this.transport;
    this.transport = null;
    if (t) {
      if (sayBye && this.opened) {
        try {
          t.send({ t: 'bye' });
        } catch {
          /* ignore */
        }
      }
      try {
        t.leave();
      } catch {
        /* ignore */
      }
    }
    this.opened = false;
  }

  private clearRoom(): void {
    this.room = null;
    this.maxRaceId = 0;
    this.hostId = null;
    this.admitted = false;
    this.peers.clear();
    this.blacklist.clear();
    this.fallback = null;
    this.myReady = false;
    this.mine = freshMine(null);
    this.lastBellAt = -Infinity;
    this.selfId = PROVISIONAL_ID;
    this.foreignVersionSeen = false;
    this.hostLostAt = null;
    this.listenUntil = 0;
    this.suspectUntil = 0;
    this.joinWaitUntil = 0;
    this.burstLeft = 0;
    this.announceDirty = false;
    this.lastAnnounceAt = -Infinity;
    this.lastMeSentAt = -Infinity;
    this.joinAskSince = null;
    this.lastResendAt = -Infinity;
    this.nextPoseAt = -Infinity;
    this.clock.reset(0);
  }

  private fail(message: string): void {
    const wasInRoom = this.seen.inRoom;
    this.closeTransport(this.opened);
    this.clearRoom();
    this.status = 'error';
    this.error = message;
    this.leftReason = wasInRoom ? message : null;
    this.commit();
  }

  // =============================================================================================
  // Publishing state and events
  // =============================================================================================

  private commit(): void {
    if (this.inCommit) {
      this.pendingCommit = true;
      return;
    }
    this.inCommit = true;
    try {
      let loops = 0;
      do {
        this.pendingCommit = false;
        this.hostCheckRace();
        this.flushAnnounce();
        const next = this.buildState();
        const { sig, churn } = signatures(next);
        const now = this.now();
        const structural = sig !== this.lastSig;
        const noticesDue = this.leftNoticesDue(now);
        if (structural || noticesDue || (churn !== this.lastChurnSig && now - this.lastNotifyAt >= STATE_BATCH_MS)) {
          this.state = next;
          this.lastSig = sig;
          this.lastChurnSig = churn;
          this.lastNotifyAt = now;
          if (structural || noticesDue) for (const e of this.detectEvents(next)) this.emit(e);
          for (const cb of this.stateSubs) {
            try {
              cb(this.state);
            } catch (e) {
              console.error('[net] state listener failed', e);
            }
          }
        }
      } while (this.pendingCommit && ++loops < 10);
    } finally {
      this.inCommit = false;
    }
  }

  private emit(e: SessionEvent): void {
    for (const cb of this.eventSubs) {
      try {
        cb(e);
      } catch (err) {
        console.error('[net] event listener failed', err);
      }
    }
  }

  private buildState(): SessionState {
    const s = createInitialSessionState();
    s.status = this.status;
    s.error = this.error;
    s.roomCode = this.code;
    s.selfId = this.transport ? this.selfId : null;
    s.transport = this.transport ? this.transport.kind : null;
    s.zoneId = this.room?.zoneId ?? this.zonePref;
    s.cond = this.room?.cond ?? this.condPref;
    s.level = this.room?.level ?? this.levelPref;
    s.mode = this.room?.mode ?? this.modePref;
    const room = this.room;
    const showRoom = !!room && (this.status === 'in_room' || (this.status === 'connecting' && this.mode === 'create'));
    if (!room || !showRoom) return s;

    this.syncSelf();
    const now = this.now();
    const roomNow = this.roomNow();
    const phase: RoomPhase =
      room.phase === 'lobby'
        ? 'lobby'
        : room.phase === 'results'
          ? 'results'
          : room.goAt === null || roomNow < room.goAt
            ? 'countdown'
            : 'racing';
    s.isHost = this.isHost();
    s.phase = phase;
    s.raceId = room.raceId;
    const players: RoomPlayer[] = room.players.map((p) => {
      const self = p.id === this.selfId;
      const inRace = phase !== 'lobby' && p.slot >= 0;
      const heard = this.peers.get(p.id)?.heardAt ?? -Infinity;
      return {
        id: p.id,
        self,
        host: p.id === this.hostId,
        identity: p.identity,
        ready: p.ready,
        inRace,
        slot: inRace ? p.slot : -1,
        progress: inRace ? p.progress : 0,
        finished: inRace && p.finishTime !== null,
        finishTime: inRace ? p.finishTime : null,
        score: inRace ? p.score : 0,
        left: p.left,
        retired: inRace && p.retired,
        away: !self && !p.left && now - heard > AWAY_MS,
        place: 0,
        pingMs: self ? (s.isHost ? 0 : Math.max(0, Math.round(this.clock.rtt))) : p.pingMs,
        outRound: room.mode === 'elim' && room.seriesRound > 0 ? p.outRound : 0,
        loaded: inRace && p.loadState !== 0,
      };
    });
    if (!players.some((p) => p.self)) {
      // Not (yet) admitted by the host we follow: show ourselves so the UI always has a self row.
      players.push({
        id: this.selfId,
        self: true,
        host: false,
        identity: this.identity,
        ready: false,
        inRace: false,
        slot: -1,
        progress: 0,
        finished: false,
        finishTime: null,
        score: 0,
        left: false,
        retired: false,
        away: false,
        place: 0,
        pingMs: Math.max(0, Math.round(this.clock.rtt)),
        outRound: 0,
        loaded: false,
      });
    }
    assignPlaces(players, room.mode, phase === 'results');
    s.players = players;
    if (room.mode === 'elim' && room.seriesRound > 0) {
      const alive = room.players.filter((p) => p.outRound === 0 && !p.left);
      const series: SeriesState = {
        round: room.seriesRound,
        nextIn: room.phase === 'results' && room.nextAt !== null && !room.seriesDone ? Math.max(0, Math.round((room.nextAt - roomNow) / 100) / 10) : null,
        done: room.seriesDone,
        winnerId: room.seriesDone && alive.length === 1 ? alive[0].id : null,
        lastOut: room.phase === 'results' ? room.players.filter((p) => p.outRound === room.seriesRound).map((p) => p.id) : [],
      };
      s.series = series;
    }
    if (room.phase === 'race' && room.goAt === null) {
      const racers = room.players.filter((p) => p.slot >= 0 && !p.left);
      s.loading = {
        loaded: racers.filter((p) => p.loadState !== 0 || p.retired).length,
        total: racers.length,
        endsIn: room.loadDeadline === null ? 0 : Math.max(0, Math.ceil((room.loadDeadline - roomNow) / 1000)),
      };
    }
    s.spectating = phase !== 'lobby' && !players.some((p) => p.self && p.inRace);
    s.raceEndsIn =
      room.phase === 'race' && room.closeAt !== null ? Math.max(0, Math.round((room.closeAt - roomNow) / 100) / 10) : null;
    return s;
  }

  private detectEvents(next: SessionState): SessionEvent[] {
    const ev: SessionEvent[] = [];
    const seen = this.seen;
    if (next.status !== 'in_room') {
      if (seen.inRoom) ev.push({ type: 'left_room', reason: this.leftReason ?? 'Disconnected.' });
      this.seen = freshSeen();
      this.leftReason = null;
      return ev;
    }
    const room = this.room!;
    const rk = room.rk;
    const others = new Map<PeerId, RoomPlayer>();
    for (const p of next.players) if (!p.self && !p.left) others.set(p.id, p);
    const raceKey = (p: RoomPlayer): string => `${rk}|${p.id}`;

    if (!seen.inRoom) {
      ev.push({ type: 'joined_room' });
      seen.inRoom = true;
      seen.hostId = this.hostId;
      seen.active = others;
      seen.phase = next.phase;
      if (next.phase === 'results') seen.resultsRk = rk;
      for (const p of next.players) if (p.inRace && p.finished) seen.finished.add(raceKey(p));
    } else {
      if (this.hostId !== seen.hostId) {
        seen.hostId = this.hostId;
        const hp = next.players.find((p) => p.host);
        if (hp) ev.push({ type: 'host_changed', player: hp });
      }
      const now = this.now();
      for (const [id, p] of seen.active) {
        if (others.has(id)) continue;
        const cur = next.players.find((q) => q.id === id);
        const player = { ...(cur ?? p), left: true };
        // Still talking to us directly (a host change, a re-admission): hold the notice a moment.
        if (this.stillHere(id, now)) seen.pendingLeft.set(id, { player, until: now + LEFT_NOTICE_GRACE_MS });
        else ev.push({ type: 'player_left', player });
      }
      for (const [id, p] of others) {
        if (seen.active.has(id)) continue;
        // Back before the notice was due: they never really went away, so neither notice.
        if (seen.pendingLeft.delete(id)) continue;
        ev.push({ type: 'player_joined', player: p });
      }
      for (const [id, pend] of seen.pendingLeft) {
        if (now < pend.until && this.stillHere(id, now)) continue;
        seen.pendingLeft.delete(id);
        ev.push({ type: 'player_left', player: pend.player });
      }
      seen.active = others;
    }

    const me = next.players.find((p) => p.self);
    const racing = next.phase === 'countdown' || next.phase === 'racing';
    if (racing && me?.inRace && rk && seen.countdownRk !== rk) {
      seen.countdownRk = rk;
      ev.push({ type: 'countdown', zoneId: room.zoneId, raceId: room.raceId, slot: me.slot, cond: room.cond, ...(room.level !== 'easy' ? { level: room.level } : {}) });
    }
    if (next.phase === 'racing' && me?.inRace && rk && seen.countdownRk === rk && seen.goRk !== rk) {
      seen.goRk = rk;
      ev.push({ type: 'go', raceId: room.raceId });
    }
    if (next.phase !== 'lobby') {
      for (const p of next.players) {
        if (!p.inRace || !p.finished || seen.finished.has(raceKey(p))) continue;
        seen.finished.add(raceKey(p));
        ev.push({ type: 'player_finished', player: p, place: p.place });
      }
    }
    if (next.phase === 'results' && seen.resultsRk !== rk) {
      seen.resultsRk = rk;
      ev.push({ type: 'results', raceId: room.raceId });
    }
    if (next.phase === 'lobby' && seen.phase !== null && seen.phase !== 'lobby') ev.push({ type: 'lobby' });
    seen.phase = next.phase;
    return ev;
  }
}

/** Live / final standings for the room's mode (rules in series.ts). */
function assignPlaces(players: RoomPlayer[], mode: GameMode, final: boolean): void {
  const racers = players.filter((p) => p.inRace);
  const entry = (p: RoomPlayer) => ({ finishTime: p.finishTime, score: p.score, progress: p.progress, out: p.retired || p.left, slot: p.slot });
  racers.sort((a, b) => compareStanding(mode, final, entry(a), entry(b)));
  racers.forEach((p, i) => (p.place = i + 1));
}

function signatures(s: SessionState): { sig: string; churn: string } {
  const se = s.series;
  const ld = s.loading;
  let sig = `${s.status}|${s.error}|${s.roomCode}|${s.selfId}|${s.isHost}|${s.phase}|${s.zoneId}|${s.cond}|${s.level}|${s.raceId}|${s.spectating}|${s.transport}|${s.raceEndsIn === null}|${s.mode}`;
  sig += `|${se ? `${se.round}/${se.done}/${se.winnerId}/${se.lastOut.join(',')}/${se.nextIn === null}` : '-'}|${ld ? `${ld.loaded}/${ld.total}` : '-'}`;
  let churn = `${s.raceEndsIn}|${se?.nextIn}|${ld?.endsIn}`;
  for (const p of s.players) {
    const id = p.identity;
    sig += `#${p.id}|${p.self}|${p.host}|${id.name}|${id.bikeId}|${id.upgrades.fork}${id.upgrades.shock}${id.upgrades.tires}${id.upgrades.brakes}|${id.livery.primaryColor}${id.livery.accentColor}${id.livery.forkColor}${id.livery.rimColor}${id.livery.pattern}|${p.ready}|${p.inRace}|${p.slot}|${p.finishTime}|${p.finished ? p.score : ''}|${p.left}|${p.retired}|${p.away}|${p.outRound}|${p.loaded}`;
    churn += `#${Math.round(p.progress * 10)}|${p.place}|${p.pingMs}|${p.score}`;
  }
  return { sig, churn };
}

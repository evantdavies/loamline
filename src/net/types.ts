/**
 * Multiplayer contracts. This file is the agreed boundary between the transport layer, the room
 * session, the engine and the UI. Change it only by agreement: every other net module depends on it.
 *
 * Model: every rider simulates their own bike and broadcasts its pose. Nobody's physics depends on
 * anyone else's, so there is no server simulation and no lag compensation. One peer is the "host"
 * and owns the room state (trail, phase, start time); everything else is each peer's own report.
 */
import { BikeUpgrades, LiveryConfig, ZoneId } from '../types';
import { STANDARD_CODE } from '../world/Conditions';
import type { Difficulty } from '../physics/Difficulty';

/**
 * Wire protocol version. Peers on different versions refuse each other politely ("everyone needs to
 * reload"). 2: game modes, elimination series, load-wait before the countdown, reactions, live scores.
 * 3: riding conditions (wet, wind, light, fog) in the room state: everyone races the host's condition.
 * 4: the realism overhaul (gravity 9.81, hill-driven speed, every trail rebuilt, generated trails
 *    `gen:2`): an older page would build and race different trails, so it cannot join.
 * 5: the singletrack rebuild (Slate Works, Mossback, Whiteout and First Light narrowed, with rocks and
 *    roots on the line, and new rock and root physics): same reason.
 */
export const NET_PROTOCOL = 5;
export const MAX_RIDERS = 8;
/** Pose broadcasts per second while racing. */
export const POSE_HZ = 15;

export type PeerId = string;

/** race: first to the finish. jam: highest trick score. elim: rounds, slowest rider out each round. */
export type GameMode = 'race' | 'jam' | 'elim';
export const GAME_MODES: readonly GameMode[] = ['race', 'jam', 'elim'];

/** bell: rung while riding (heard nearby, positional). The rest are quick emotes for the lobby and results. */
export type ReactionKind = 'bell' | 'hi' | 'gg' | 'go';
export const EMOTES: readonly ReactionKind[] = ['hi', 'gg', 'go'];

// =====================================================================================
// Transport: moves JSON values between the peers in a room. Knows nothing about the game.
// =====================================================================================

export interface TransportEvents {
  /** Connected to the room and able to send. May fire again after a reconnect. */
  onOpen(): void;
  /** Another peer is reachable. Fires once per peer (again if they drop and come back). */
  onPeerJoin(peer: PeerId): void;
  onPeerLeave(peer: PeerId): void;
  /** `data` is the value the sender passed to `send`, after a JSON round trip. */
  onMessage(from: PeerId, data: unknown): void;
  /** The connection is gone for good (failed to connect, lost and not recoverable, or `leave()`). */
  onClose(reason: string): void;
}

export interface Transport {
  /** Stable for the life of this transport, unique within the room. */
  readonly selfId: PeerId;
  readonly kind: 'p2p' | 'relay' | 'local';
  /** Join `room`. Call once. Events may start firing before this returns. */
  connect(room: string, events: TransportEvents): void;
  /** Send to one peer, or to everyone else in the room when `to` is omitted. Never echoes to self. */
  send(data: unknown, to?: PeerId): void;
  /** Leave the room and release everything. Safe to call twice. */
  leave(): void;
}

export type TransportFactory = () => Promise<Transport>;

// =====================================================================================
// Session: the room as the game sees it.
// =====================================================================================

/** What other riders need in order to draw you. */
export interface RiderIdentity {
  name: string;
  bikeId: string;
  upgrades: BikeUpgrades;
  livery: LiveryConfig;
}

export type SessionStatus = 'idle' | 'connecting' | 'in_room' | 'error';

/**
 * lobby     — picking a trail, readying up.
 * countdown — a race has been called: everyone loads the trail and lines up. `raceClock()` < 0.
 * racing    — `raceClock()` >= 0.
 * results   — the race is closed; standings are final until the host calls a rematch or the lobby.
 */
export type RoomPhase = 'lobby' | 'countdown' | 'racing' | 'results';

export interface RoomPlayer {
  id: PeerId;
  self: boolean;
  host: boolean;
  identity: RiderIdentity;
  ready: boolean;
  /** Took the start of the current (or just finished) race. False for someone who joined mid-race. */
  inRace: boolean;
  /** Start-grid slot for the current race, 0..MAX_RIDERS-1, unique among racers. -1 if not racing. */
  slot: number;
  /** Metres along the trail, latest known. */
  progress: number;
  finished: boolean;
  /** Seconds from GO to the finish line on the shared clock; null until finished. */
  finishTime: number | null;
  score: number;
  /** Left or lost connection during the race. Kept in the list until the next lobby so results can show them. */
  left: boolean;
  /** Quit the race but stayed in the room. */
  retired: boolean;
  /** Connected but silent for a few seconds (tab asleep, bad connection). */
  away: boolean;
  /** Live standing among racers, 1 = leading. 0 when not racing. Finishers rank by time, the rest by progress. */
  place: number;
  pingMs: number;
  /** Elimination: the round this rider was knocked out in (>= 1), 0 while still in, -1 not in this series. */
  outRound: number;
  /** In the current race: the trail has finished loading on this rider's device (or they don't report it). */
  loaded: boolean;
}

/** An elimination series (game mode 'elim'). */
export interface SeriesState {
  /** Current (or just finished) round, from 1. */
  round: number;
  /** Seconds until the next round is called (intermission after a round), else null. */
  nextIn: number | null;
  /** One rider left (or nobody): the series is over. */
  done: boolean;
  winnerId: PeerId | null;
  /** Riders knocked out at the end of the round that just closed. */
  lastOut: PeerId[];
}

export interface SessionState {
  status: SessionStatus;
  /** Human-readable, set when status is 'error' (and cleared on the next create/join). */
  error: string | null;
  roomCode: string | null;
  selfId: PeerId | null;
  isHost: boolean;
  phase: RoomPhase;
  zoneId: ZoneId;
  /** Riding condition code the host picked with the trail (src/world/Conditions.ts); standard by default. */
  cond: string;
  /**
   * Rider level the host picked (src/physics/Difficulty.ts); Easy by default. Carried as an optional
   * field (`dl`) that pages from before levels ignore; a missing or unreadable level is Easy.
   */
  level: Difficulty;
  /** Increments for every race called in this room. */
  raceId: number;
  /** In join order. Includes self. */
  players: RoomPlayer[];
  /** True when the local player is in the room but not in the current race (joined mid-race). */
  spectating: boolean;
  /** Seconds until the race is closed, once somebody has finished; otherwise null. */
  raceEndsIn: number | null;
  transport: 'p2p' | 'relay' | 'local' | null;
  /** Game mode the host picked (applies to the next race; the running race keeps its own). */
  mode: GameMode;
  /** Elimination series in progress or just finished; null otherwise. */
  series: SeriesState | null;
  /**
   * A race has been called and the countdown is held until every racer's trail has loaded (or a cap
   * runs out). Null once GO is set, and outside a race.
   */
  loading: { loaded: number; total: number; endsIn: number } | null;
}

export type SessionEvent =
  | { type: 'joined_room' }
  | { type: 'left_room'; reason: string }
  | { type: 'player_joined'; player: RoomPlayer }
  | { type: 'player_left'; player: RoomPlayer }
  | { type: 'host_changed'; player: RoomPlayer }
  /** A race was called and the local player is in it: load `zoneId`, line up on `slot`, hold until GO. */
  | { type: 'countdown'; zoneId: ZoneId; raceId: number; slot: number; cond?: string; level?: Difficulty }
  /** `raceClock()` just crossed zero. */
  | { type: 'go'; raceId: number }
  | { type: 'player_finished'; player: RoomPlayer; place: number }
  /** The race is closed. `state.players` holds the final standings. */
  | { type: 'results'; raceId: number }
  /** The host sent everyone back to the lobby. */
  | { type: 'lobby' }
  /** A bell or emote from a rider (including the local one). Validated and rate-limited. */
  | { type: 'reaction'; player: RoomPlayer; kind: ReactionKind };

export interface NetSessionApi {
  /** Current state. Treat as read-only. A new object is not guaranteed on change: use `subscribe`. */
  readonly state: SessionState;
  /** Called after any state change. Progress-only changes are batched to at most ~5 per second. */
  subscribe(cb: (state: SessionState) => void): () => void;
  onEvent(cb: (event: SessionEvent) => void): () => void;
  /** Poses from other racers, as passed to their `sendPose`. Fires at up to POSE_HZ per rider. */
  onPose(cb: (peer: PeerId, pose: number[]) => void): () => void;

  /** Open a new room on `zoneId` and return its code straight away. Status goes connecting -> in_room. */
  createRoom(identity: RiderIdentity, zoneId: ZoneId): string;
  joinRoom(code: string, identity: RiderIdentity): void;
  /** Leave the room (no-op when idle). Status returns to 'idle'. */
  leave(): void;
  /** Tell the room the local rider's name / bike changed. */
  setIdentity(identity: RiderIdentity): void;
  setReady(ready: boolean): void;
  /**
   * This client will call `reportLoaded()` once the trail is built after each `countdown` event, so
   * the host may hold the 3-2-1 for it. Clients that never load a trail (tests, tools) leave it off.
   */
  expectLoadReports(on: boolean): void;
  /** Ring the bell / send an emote. Returns false when not allowed right now or rate-limited. */
  react(kind: ReactionKind): boolean;

  // ---- host only; ignored for everyone else ----
  setZone(zoneId: ZoneId): void;
  /** Riding condition for the next race (lobby or results). Invalid codes are ignored. */
  setCondition?(code: string): void;
  /** Rider level for the next race (lobby or results). Anything but a known level is ignored. */
  setDifficulty?(level: Difficulty): void;
  /** Lobby (or results) only. */
  setMode(mode: GameMode): void;
  /**
   * Call a race on the current trail with everyone in the room. In elimination mode: starts a new
   * series from the lobby (or after one has ended), or calls the next round straight away.
   */
  startRace(): void;
  /** Close the running race now and show results. */
  endRace(): void;
  returnToLobby(): void;

  // ---- during a race ----
  /** Seconds since GO on the shared clock. Negative during the countdown. NaN when there is no race. */
  raceClock(): number;
  /**
   * Broadcast the local rider's pose. Call as often as you like: it is throttled to POSE_HZ.
   * `score` is the live run score (shown in Trick Jam standings).
   */
  sendPose(pose: number[], progress: number, score?: number): void;
  /** The trail for the current race has loaded on this device (see `expectLoadReports`). */
  reportLoaded(): void;
  reportFinish(time: number, score: number): void;
  /** The local player gives up on this race but stays in the room. */
  retire(): void;

  /** Call once per frame, in every engine mode: runs pings, timeouts and phase changes. */
  update(dt: number): void;
}

/** Room codes: five characters from an alphabet with no look-alikes. */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 5;

export function normaliseRoomCode(raw: string): string {
  let out = '';
  for (const ch of raw.toUpperCase()) {
    if (ROOM_CODE_ALPHABET.includes(ch)) out += ch;
    if (out.length === ROOM_CODE_LENGTH) break;
  }
  return out;
}

export function isValidRoomCode(code: string): boolean {
  if (code.length !== ROOM_CODE_LENGTH) return false;
  for (const ch of code) if (!ROOM_CODE_ALPHABET.includes(ch)) return false;
  return true;
}

export function createInitialSessionState(): SessionState {
  return {
    status: 'idle',
    error: null,
    roomCode: null,
    selfId: null,
    isHost: false,
    phase: 'lobby',
    zoneId: 'honey_run',
    cond: STANDARD_CODE,
    level: 'easy',
    raceId: 0,
    players: [],
    spectating: false,
    raceEndsIn: null,
    transport: null,
    mode: 'race',
    series: null,
    loading: null,
  };
}

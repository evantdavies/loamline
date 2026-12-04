/**
 * Wire format for the room session, and the validators for everything that arrives from other peers.
 *
 * Every inbound value is untrusted: another player's browser can send anything. Each `parse*`
 * function returns a fully checked, normalised value or `null`; callers drop `null` silently.
 *
 * Messages (short keys on purpose; poses are ~95% of the traffic):
 *   room  host -> all/one   Host claim + full room snapshot (on change, every ANNOUNCE_MS, to new peers).
 *   me    peer -> host      Join request / identity + ready update (+ highest race id seen). Also re-sent
 *                           to correct the host's view.
 *   deny  host -> joiner    Join refused: room full, or different NET_PROTOCOL.
 *   pi    peer -> all       Heartbeat + clock ping; carries the sender's RTT to the host and the id of
 *                           the host that admitted it ('' if none), which withdraws any older claim of its own.
 *   po    host -> pinger    Ping reply with the host's room clock.
 *   p     racer -> all      Pose (opaque number array) + progress (+ live score) for standings.
 *   ld    racer -> host     The trail for this race has loaded on my device (the host holds the 3-2-1 for it).
 *   rx    peer -> all       Reaction: bell (racers, while racing) or emote (lobby / results). Rate-limited.
 *   fin   racer -> all      Finished: time + score.
 *   ret   racer -> all      Retired from the race.
 *   bye   peer -> all       Leaving on purpose (lets the room react before the transport notices).
 */
import { BIKES } from '../data/bikes';
import { isZoneId as isKnownZoneId } from '../data/zones';
import { BikeUpgrades, LiveryConfig, LiveryPattern, ZoneId } from '../types';
import { MAX_GEN_ID_LENGTH } from '../world/TrailGen';
import { isConditionCode } from '../world/Conditions';
import { cleanDifficulty } from '../physics/Difficulty';
import { GameMode, MAX_RIDERS, NET_PROTOCOL, PeerId, ReactionKind, RiderIdentity } from './types';

export const MAX_NAME_LENGTH = 16;
/** Longest pose array forwarded to the engine. */
export const MAX_POSE_LENGTH = 64;
/** Largest plausible progress along a trail, metres. */
export const MAX_PROGRESS = 100_000;
/** Longest plausible race time, seconds. */
export const MAX_RACE_SECONDS = 6 * 3600;
export const MAX_SCORE = 1e9;
export const MAX_PEER_ID_LENGTH = 64;
export const MAX_EPOCH = 1e9;
/** Longest trail id accepted on the wire (a generated trail's id carries its whole recipe). */
export const MAX_ZONE_ID_LENGTH = MAX_GEN_ID_LENGTH;
/** Most elimination rounds a series can plausibly run. */
export const MAX_SERIES_ROUND = 1000;

const BIKE_IDS = new Set<string>(BIKES.map((b) => b.id));
const PATTERNS = new Set<string>(['solid', 'stripes', 'splatter', 'camo', 'racing']);
const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const RACE_KEY_RE = /^[A-Za-z0-9]{1,12}$/;
// C0/C1 controls, angle brackets, zero-width and bidi-override characters.
const NAME_STRIP_RE = /[\u0000-\u001f\u007f-\u009f<>\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;

// ---------------------------------------------------------------------------------------------
// Shapes on the wire
// ---------------------------------------------------------------------------------------------

/** Rider identity on the wire. */
export interface WireIdentity {
  n: string;
  b: string;
  /** fork, shock, tires, brakes */
  u: [number, number, number, number];
  /** primary, accent, fork, rim, pattern */
  l: [string, string, string, string, string];
}

/** Room phase on the wire: lobby, race (countdown + racing), results. */
export type WirePhase = 'l' | 'r' | 'x';

export interface WirePlayer extends WireIdentity {
  i: PeerId;
  /** ready 0/1 */
  rd: 0 | 1;
  /** start slot, -1 when not in the race */
  s: number;
  /** progress, metres */
  g: number;
  /** finish time, seconds, or null */
  f: number | null;
  /** score */
  c: number;
  /** retired 0/1 */
  rt: 0 | 1;
  /** left 0/1 */
  lf: 0 | 1;
  /** ping to host, ms */
  pg: number;
  /** trail loaded for the current race: 0 not yet, 1 loaded, 2 doesn't report (never waited for). Default 2. */
  ld?: 0 | 1 | 2;
  /** elimination: round knocked out in (>= 1), 0 still in, -1 not in the series. Default 0. */
  x?: number;
}

/** Game mode on the wire. */
export type WireMode = 'r' | 'j' | 'e';
export const MODE_TO_WIRE: Record<GameMode, WireMode> = { race: 'r', jam: 'j', elim: 'e' };
export const WIRE_TO_MODE: Record<WireMode, GameMode> = { r: 'race', j: 'jam', e: 'elim' };

export interface RoomMsg {
  t: 'room';
  v: number;
  /** election epoch */
  e: number;
  z: ZoneId;
  ph: WirePhase;
  /** race id */
  ri: number;
  /** race key: random per race, identifies a race across host changes */
  rk: string | null;
  /** GO on the room clock, ms */
  go: number | null;
  /** race close time on the room clock, ms (set once somebody finishes) */
  ce: number | null;
  ps: WirePlayer[];
  /** 1 = a joiner's provisional room (see election.ts rule 2a2). Optional on the wire. */
  pv?: 0 | 1;
  /** game mode (default race) */
  md?: WireMode;
  /** load-wait deadline on the room clock, ms: set while a called race holds GO (go null) for loads */
  lw?: number | null;
  /** elimination series round (0 or absent: no series) */
  sr?: number;
  /** elimination: next round is called at this room-clock time, ms (intermission) */
  nx?: number | null;
  /** elimination: the series is over */
  sd?: 0 | 1;
  /** riding condition code (default standard, see src/world/Conditions.ts) */
  cd?: string;
  /** rider level, 'normal' or 'expert' (absent or unreadable = easy, see src/physics/Difficulty.ts). Not checked: older pages ignore it. */
  dl?: string;
}

export interface MeMsg extends WireIdentity {
  t: 'me';
  v: number;
  rd: 0 | 1;
  /** highest race id the sender has seen (keeps race ids increasing when rooms merge) */
  ri: number;
  /** 1 = this rider reports when its trail has loaded (see NetSessionApi.expectLoadReports) */
  lr?: 0 | 1;
}
export type DenyReason = 'full' | 'version';
export interface DenyMsg {
  t: 'deny';
  v: number;
  why: DenyReason;
}
export interface PingMsg {
  t: 'pi';
  /** sender's local send time, echoed back */
  s: number;
  /** sender's RTT to the host, ms (-1 unknown) */
  p: number;
  /** the host that has admitted the sender (itself when hosting; '' if none) */
  h: string;
}
export interface PongMsg {
  t: 'po';
  s: number;
  /** host room clock at reply, ms */
  h: number;
}
export interface PoseMsg {
  t: 'p';
  r: number;
  q: number[];
  g: number;
  /** live run score (optional) */
  c?: number;
}
export interface LoadedMsg {
  t: 'ld';
  r: number;
}
export interface ReactMsg {
  t: 'rx';
  k: ReactionKind;
}
export const REACTIONS: ReadonlySet<string> = new Set<ReactionKind>(['bell', 'hi', 'gg', 'go']);
export interface FinMsg {
  t: 'fin';
  r: number;
  f: number;
  c: number;
}
export interface RetMsg {
  t: 'ret';
  r: number;
}
export interface ByeMsg {
  t: 'bye';
}

export type NetMsg = RoomMsg | MeMsg | DenyMsg | PingMsg | PongMsg | PoseMsg | FinMsg | RetMsg | ByeMsg | LoadedMsg | ReactMsg;

// ---------------------------------------------------------------------------------------------
// Sanitisers (also applied to the local player's own identity)
// ---------------------------------------------------------------------------------------------

export function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Rider';
  const stripped = raw.slice(0, 256).replace(NAME_STRIP_RE, '').trim();
  const capped = Array.from(stripped).slice(0, MAX_NAME_LENGTH).join('').trim();
  return capped || 'Rider';
}

export function isZoneId(v: unknown): v is ZoneId {
  // Length first: a generated id is parsed to be checked, and a peer could send megabytes.
  // The skills park is a solo tutorial: its lessons move the bike around, so it is never a race trail.
  return typeof v === 'string' && v.length > 0 && v.length <= MAX_ZONE_ID_LENGTH && v !== 'skills_park' && isKnownZoneId(v);
}

export function isBikeId(v: unknown): v is string {
  return typeof v === 'string' && BIKE_IDS.has(v);
}

function clampUpgrade(v: unknown): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  return Math.min(3, Math.max(1, Math.round(v)));
}

function isColor(v: unknown): v is string {
  return typeof v === 'string' && COLOR_RE.test(v);
}

export function defaultIdentity(): RiderIdentity {
  const spec = BIKES[0];
  return {
    name: 'Rider',
    bikeId: spec.id,
    upgrades: { fork: 1, shock: 1, tires: 1, brakes: 1 },
    livery: { ...spec.defaultLivery },
  };
}

/** Normalise a local identity so it never carries anything a peer would refuse. Never throws. */
export function sanitizeIdentity(id: RiderIdentity): RiderIdentity {
  try {
    const parsed = parseWireIdentity(identityToWire({ ...id, name: sanitizeName(id.name) }) as unknown as Record<string, unknown>);
    if (parsed) return parsed;
  } catch {
    // fall through to a safe default
  }
  const base = defaultIdentity();
  if (id && isBikeId(id.bikeId)) {
    base.bikeId = id.bikeId;
    base.livery = { ...(BIKES.find((b) => b.id === id.bikeId) ?? BIKES[0]).defaultLivery };
  }
  base.name = sanitizeName(id?.name);
  return base;
}

export function identityToWire(id: RiderIdentity): WireIdentity {
  const u = id.upgrades;
  const l = id.livery;
  return {
    n: id.name,
    b: id.bikeId,
    u: [u.fork, u.shock, u.tires, u.brakes],
    l: [l.primaryColor, l.accentColor, l.forkColor, l.rimColor, l.pattern],
  };
}

export function parseWireIdentity(o: Record<string, unknown>): RiderIdentity | null {
  if (typeof o.n !== 'string' || !isBikeId(o.b)) return null;
  const u = o.u;
  const l = o.l;
  if (!Array.isArray(u) || u.length !== 4 || !Array.isArray(l) || l.length !== 5) return null;
  const ups = u.map(clampUpgrade);
  if (ups.some((x) => x === null)) return null;
  if (!isColor(l[0]) || !isColor(l[1]) || !isColor(l[2]) || !isColor(l[3])) return null;
  if (typeof l[4] !== 'string' || !PATTERNS.has(l[4])) return null;
  const upgrades: BikeUpgrades = { fork: ups[0]!, shock: ups[1]!, tires: ups[2]!, brakes: ups[3]! };
  const livery: LiveryConfig = {
    primaryColor: l[0],
    accentColor: l[1],
    forkColor: l[2],
    rimColor: l[3],
    pattern: l[4] as LiveryPattern,
  };
  return { name: sanitizeName(o.n), bikeId: o.b, upgrades, livery };
}

export function sameIdentity(a: RiderIdentity, b: RiderIdentity): boolean {
  return JSON.stringify(identityToWire(a)) === JSON.stringify(identityToWire(b));
}

// ---------------------------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------------------------

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}
function isInt(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
}
function isFlag(v: unknown): v is 0 | 1 {
  return v === 0 || v === 1;
}
export function isPeerId(v: unknown): v is PeerId {
  return typeof v === 'string' && v.length > 0 && v.length <= MAX_PEER_ID_LENGTH;
}

function parsePlayer(o: unknown): (WirePlayer & { identity: RiderIdentity }) | null {
  if (!isObj(o) || !isPeerId(o.i)) return null;
  const identity = parseWireIdentity(o);
  if (!identity) return null;
  if (!isFlag(o.rd) || !isFlag(o.rt) || !isFlag(o.lf)) return null;
  if (!isInt(o.s, -1, MAX_RIDERS - 1)) return null;
  if (!isFiniteNum(o.g) || !isFiniteNum(o.c) || !isFiniteNum(o.pg)) return null;
  if (o.f !== null && !(isFiniteNum(o.f) && o.f >= 0 && o.f <= MAX_RACE_SECONDS)) return null;
  if (o.ld !== undefined && o.ld !== 0 && o.ld !== 1 && o.ld !== 2) return null;
  if (o.x !== undefined && !isInt(o.x, -1, MAX_SERIES_ROUND)) return null;
  return {
    i: o.i,
    n: identity.name,
    b: identity.bikeId,
    u: o.u as WireIdentity['u'],
    l: o.l as WireIdentity['l'],
    identity,
    rd: o.rd,
    s: o.s,
    g: Math.min(MAX_PROGRESS, Math.max(0, o.g)),
    f: o.f as number | null,
    c: Math.min(MAX_SCORE, Math.max(-MAX_SCORE, o.c)),
    rt: o.rt,
    lf: o.lf,
    pg: Math.min(99_999, Math.max(0, Math.round(o.pg))),
    ld: (o.ld ?? 2) as 0 | 1 | 2,
    x: (o.x ?? 0) as number,
  };
}

export type ParsedPlayer = NonNullable<ReturnType<typeof parsePlayer>>;
export interface ParsedRoom extends Omit<RoomMsg, 'ps'> {
  ps: ParsedPlayer[];
}

/**
 * A room snapshot. `v` is checked by the caller (a snapshot on another protocol is still a useful
 * signal: it tells a joiner why nobody answers). Returns null for anything malformed.
 */
export function parseRoom(o: Record<string, unknown>): ParsedRoom | null {
  if (!isInt(o.v, 0, 1e6) || !isInt(o.e, 1, MAX_EPOCH)) return null;
  if (o.v !== NET_PROTOCOL) {
    // Only the version and epoch matter for a foreign snapshot; skip the rest of the checks.
    return { t: 'room', v: o.v, e: o.e, z: 'honey_run', ph: 'l', ri: 0, rk: null, go: null, ce: null, ps: [], pv: 0, md: 'r', lw: null, sr: 0, nx: null, sd: 0, cd: '100000' };
  }
  if (!isZoneId(o.z)) return null;
  if (o.ph !== 'l' && o.ph !== 'r' && o.ph !== 'x') return null;
  if (!isInt(o.ri, 0, 1e9)) return null;
  if (o.rk !== null && !(typeof o.rk === 'string' && RACE_KEY_RE.test(o.rk))) return null;
  if (o.go !== null && !isFiniteNum(o.go)) return null;
  if (o.ce !== null && !isFiniteNum(o.ce)) return null;
  if (o.md !== undefined && o.md !== 'r' && o.md !== 'j' && o.md !== 'e') return null;
  const lw = o.lw ?? null;
  if (lw !== null && !isFiniteNum(lw)) return null;
  // A called race either has GO set, or is holding GO for loads until a deadline.
  if (o.ph !== 'l' && (o.rk === null || (o.go === null && (o.ph !== 'r' || lw === null)))) return null;
  const sr = o.sr ?? 0;
  if (!isInt(sr, 0, MAX_SERIES_ROUND)) return null;
  const nx = o.nx ?? null;
  if (nx !== null && !isFiniteNum(nx)) return null;
  if (o.sd !== undefined && !isFlag(o.sd)) return null;
  if (o.cd !== undefined && !isConditionCode(o.cd)) return null;
  if (!Array.isArray(o.ps) || o.ps.length < 1 || o.ps.length > MAX_RIDERS * 2) return null;
  const ps: ParsedPlayer[] = [];
  const ids = new Set<string>();
  const slots = new Set<number>();
  let active = 0;
  for (const raw of o.ps) {
    const p = parsePlayer(raw);
    if (!p || ids.has(p.i)) return null;
    ids.add(p.i);
    if (p.s >= 0) {
      if (slots.has(p.s)) return null;
      slots.add(p.s);
    }
    if (!p.lf) active++;
    ps.push(p);
  }
  if (active > MAX_RIDERS) return null;
  return {
    t: 'room',
    v: o.v,
    e: o.e,
    z: o.z,
    ph: o.ph,
    ri: o.ri,
    rk: o.rk as string | null,
    go: o.go as number | null,
    ce: o.ce as number | null,
    ps,
    pv: o.pv === 1 ? 1 : 0,
    md: (o.md ?? 'r') as WireMode,
    lw: lw as number | null,
    sr: sr as number,
    nx: nx as number | null,
    sd: o.sd === 1 ? 1 : 0,
    cd: (o.cd ?? '100000') as string,
    dl: cleanDifficulty(o.dl),
  };
}

export type ParsedMe = { t: 'me'; v: number; rd: 0 | 1; ri: number; lr: 0 | 1; identity: RiderIdentity };

/** Parses any inbound message. Returns null for anything that doesn't match a known shape. */
export function parseMessage(
  data: unknown,
):
  | ParsedRoom
  | ParsedMe
  | DenyMsg
  | PingMsg
  | PongMsg
  | PoseMsg
  | FinMsg
  | RetMsg
  | ByeMsg
  | LoadedMsg
  | ReactMsg
  | null {
  if (!isObj(data) || typeof data.t !== 'string') return null;
  switch (data.t) {
    case 'p': {
      if (!isInt(data.r, 0, 1e9) || !isFiniteNum(data.g)) return null;
      const q = data.q;
      if (!Array.isArray(q) || q.length < 1 || q.length > MAX_POSE_LENGTH) return null;
      for (let k = 0; k < q.length; k++) if (!isFiniteNum(q[k])) return null;
      const out: PoseMsg = { t: 'p', r: data.r, q: q as number[], g: Math.min(MAX_PROGRESS, Math.max(0, data.g)) };
      if (data.c !== undefined) {
        if (!isFiniteNum(data.c)) return null;
        out.c = Math.min(MAX_SCORE, Math.max(-MAX_SCORE, data.c));
      }
      return out;
    }
    case 'ld':
      if (!isInt(data.r, 0, 1e9)) return null;
      return { t: 'ld', r: data.r };
    case 'rx':
      if (typeof data.k !== 'string' || !REACTIONS.has(data.k)) return null;
      return { t: 'rx', k: data.k as ReactionKind };
    case 'pi':
      if (!isFiniteNum(data.s) || !isFiniteNum(data.p)) return null;
      if (data.h !== '' && !isPeerId(data.h)) return null;
      return { t: 'pi', s: data.s, p: data.p >= 0 && data.p < 100_000 ? data.p : -1, h: data.h as string };
    case 'po':
      if (!isFiniteNum(data.s) || !isFiniteNum(data.h)) return null;
      return { t: 'po', s: data.s, h: data.h };
    case 'room':
      return parseRoom(data);
    case 'me': {
      if (!isInt(data.v, 0, 1e6)) return null;
      // A different protocol can't be trusted to have the same identity shape; only `v` matters.
      if (data.v !== NET_PROTOCOL) return { t: 'me', v: data.v, rd: 0, ri: 0, lr: 0, identity: defaultIdentity() };
      if (!isFlag(data.rd) || !isInt(data.ri, 0, 1e9)) return null;
      const identity = parseWireIdentity(data);
      if (!identity) return null;
      if (data.lr !== undefined && !isFlag(data.lr)) return null;
      return { t: 'me', v: data.v, rd: data.rd, ri: data.ri, lr: data.lr === 1 ? 1 : 0, identity };
    }
    case 'deny':
      if (!isInt(data.v, 0, 1e6) || (data.why !== 'full' && data.why !== 'version')) return null;
      return { t: 'deny', v: data.v, why: data.why };
    case 'fin':
      if (!isInt(data.r, 0, 1e9) || !isFiniteNum(data.f) || !isFiniteNum(data.c)) return null;
      if (data.f < 0 || data.f > MAX_RACE_SECONDS) return null;
      return { t: 'fin', r: data.r, f: data.f, c: Math.min(MAX_SCORE, Math.max(-MAX_SCORE, data.c)) };
    case 'ret':
      if (!isInt(data.r, 0, 1e9)) return null;
      return { t: 'ret', r: data.r };
    case 'bye':
      return { t: 'bye' };
    default:
      return null;
  }
}

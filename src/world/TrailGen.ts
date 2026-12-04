/**
 * Generated trails: seeded "endless" trails, the trail of the day, and trails made in the builder.
 *
 * A generated trail is identified by a `gen:` id that carries everything needed to rebuild it, so
 * the same id builds the same trail on every device. Keep this module pure (no three.js, no DOM,
 * no localStorage): the multiplayer tests load it in Node.
 *
 * Id format: see `gen/codec.ts`. Two versions are read: `gen:1` (made before the realism overhaul:
 * generator `gen/generator.ts`, compiler `compileTrail` in `gen/pieces.ts`, medal times `gen/pace.ts`)
 * builds exactly what it always did; `gen:2` (everything made now: generator `gen/generator2.ts`,
 * compiler `gen/compile2.ts`, built on a hillside with the speed-designed trail kit, medal times from
 * the compiler's rolling-speed estimate). The piece language is shared (`gen/pieces.ts`).
 */
import type { ChallengeDef, GeneratedZoneId, ZoneMeta } from '../types';
import type { Trail } from './Trail';
import type { ZoneDesign } from './Zones';
import {
  codeFromSeed,
  DEFAULT_OPTIONS,
  formatCustomId,
  formatDailyId,
  formatSeededId,
  GenOptions,
  GenVersion,
  parseGenId,
  ParsedGenId,
  seedCodeFor,
} from './gen/codec';
import { generatePlan, Plan } from './gen/generator';
import { generatePlan2 } from './gen/generator2';
import { compileTrail2, estimateDrop2, type Gen2Estimate } from './gen/compile2';
import { trailName } from './gen/names';
import { paceRun } from './gen/pace';
import { checkLayout, compileTrail, CompiledTrail, estimateDrop, Piece, THEME_ACCENTS, THEME_IDS, THEME_LABELS } from './gen/pieces';
import { hashString, mix32 } from './gen/rng';

export const GEN_PREFIX = 'gen:';
/** Longest id accepted from a link or from another player. */
export const MAX_GEN_ID_LENGTH = 900;

/** Layout re-rolls before falling back to a gentle layout. */
const MAX_ATTEMPTS = 24;
/** Centreline clearance between parts of the trail that are far apart along it (metres). */
export const LAYOUT_CLEARANCE = 30;

// Medal times relative to the pace model (fitted against autopilot rides; see tests/trailgen).
const GOLD_CAP = 13;
const SILVER_CAP = 11;
const GOLD_K = 1.02;
const SILVER_K = 1.03;
const BRONZE_K = 1.2;
// Version 2: medal times relative to the compiler's coasting-rider estimate. Measured over 120
// generated trails (tests/trailgen/gen2-ride.ts): the clean rider takes 1.04x the estimate (1.02-1.06),
// the careful one 1.12x (1.07-1.19). Gold is the clean rider, silver 9 % slower, bronze the careful one.
const GEN2_GOLD_K = 1.04;
const GEN2_BRONZE_K = 1.22;

const parseCache = new Map<string, ParsedGenId | null>();
function parseCached(id: string): ParsedGenId | null {
  if (typeof id !== 'string' || id.length > MAX_GEN_ID_LENGTH) return null;
  if (parseCache.has(id)) return parseCache.get(id) ?? null;
  const p = parseGenId(id);
  if (parseCache.size > 200) parseCache.clear();
  parseCache.set(id, p);
  return p;
}

/** True when `id` is a well-formed generated-trail id that this build can turn into a trail. */
export function isGenZoneId(id: string): id is GeneratedZoneId {
  try {
    return parseCached(id) !== null;
  } catch {
    return false;
  }
}

export interface GenTrailInfo {
  id: GeneratedZoneId;
  parsed: ParsedGenId;
  plan: Plan;
  /** Layout attempt that was used (0 = first try; -1 = custom; >= MAX_ATTEMPTS = gentle fallback). */
  attempt: number;
  startY: number;
  seed: number;
  /** Id version: 1 = made before the realism overhaul (old physics), 2 = now. */
  version: GenVersion;
}

const planCache = new Map<string, GenTrailInfo>();

function planFor(id: GeneratedZoneId): GenTrailInfo | null {
  const hit = planCache.get(id);
  if (hit) return hit;
  const parsed = parseCached(id);
  if (!parsed) return null;
  let plan: Plan;
  let attempt = -1;
  let seed: number;
  const v = parsed.version;
  if (parsed.kind === 'custom') {
    plan = { header: parsed.header, pieces: parsed.pieces };
    seed = hashString(id);
  } else {
    seed = parsed.seed;
    const gen = v === 1 ? generatePlan : generatePlan2;
    plan = gen(seed, parsed.options, 0);
    attempt = 0;
    let ok = layoutOk(plan, v);
    for (let a = 1; !ok && a < MAX_ATTEMPTS + 8; a++) {
      plan = a < MAX_ATTEMPTS ? gen(seed, parsed.options, a) : gen(seed, parsed.options, a, true);
      attempt = a;
      ok = layoutOk(plan, v);
    }
  }
  const drop = v === 1 ? estimateDrop(plan.pieces) : estimateDrop2(plan.pieces);
  const info: GenTrailInfo = { id, parsed, plan, attempt, startY: Math.round(30 + drop), seed, version: v };
  if (planCache.size > 40) planCache.clear();
  planCache.set(id, info);
  return info;
}

function layoutOk(plan: Plan, version: GenVersion): boolean {
  const c = version === 1 ? compileTrail(plan.header, plan.pieces) : compileTrail2(plan.header, plan.pieces);
  return checkLayout(c.trail, LAYOUT_CLEARANCE).clashes.length === 0;
}

/** Compile a plan with its version's compiler. */
function compileInfo(info: GenTrailInfo): CompiledTrail & { est?: Gen2Estimate } {
  return info.version === 1 ? compileTrail(info.plan.header, info.plan.pieces, info.startY) : compileTrail2(info.plan.header, info.plan.pieces, info.startY);
}

/** True for a generated id made before the realism overhaul (`gen:1`): it builds the old layout for the old physics. */
export function isLegacyGenId(id: string): boolean {
  const p = parseCached(id);
  return !!p && p.version === 1;
}

/** Everything known about a generated id (plan, options, seed), or null if it cannot be read. */
export function genTrailInfo(id: string): GenTrailInfo | null {
  if (!isGenZoneId(id)) return null;
  try {
    return planFor(id);
  } catch {
    return null;
  }
}

/** Build the trail for an id (fresh each call: the world builder owns the result). */
export function compileGen(id: GeneratedZoneId): (CompiledTrail & { est?: Gen2Estimate }) | null {
  const info = genTrailInfo(id);
  if (!info) return null;
  return compileInfo(info);
}

/** Trail script, theme and scenery seed for a generated id, or null if the id cannot be read. */
export function genZoneDesign(id: GeneratedZoneId): ZoneDesign | null {
  const info = genTrailInfo(id);
  if (!info) return null;
  return {
    theme: THEME_IDS[info.plan.header.theme] ?? 'meadow',
    seed: 200 + (mix32(info.seed) % 797),
    build: (): Trail => compileInfo(info).trail,
    // Version 2 trails are benched into a hillside, like the hand-built ones.
    ...(info.version === 2 ? { hill: true } : {}),
  };
}

const STYLE_LABEL: Record<string, string> = { f: 'Flow trail', j: 'Jump line', t: 'Technical', x: 'All-mountain' };
const SCENE_PHRASE = [
  'through golden meadows',
  'across the desert mesa',
  'under the old forest',
  'through autumn woods',
  'along the cliff tops',
  'down the old quarry',
  'through the park at night',
  'through the snowy forest',
  'down an alpine ridge',
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "3 Dec 2026" for a yyyymmdd number. */
export function formatYmd(ymd: number): string {
  return `${ymd % 100} ${MONTHS[(Math.floor(ymd / 100) % 100) - 1] ?? ''} ${Math.floor(ymd / 10000)}`;
}

export interface GenMedalEstimate {
  gold: number;
  silver: number;
  bronze: number;
  /** Raw pace-model seconds at the gold and silver cruising speeds. */
  paceGold: number;
  paceSilver: number;
}

/** Medal times for a compiled trail (version 2: from the compiler's coasting-rider estimate). */
export function medalTimes(c: CompiledTrail & { est?: Gen2Estimate }): GenMedalEstimate {
  if (c.est) {
    // Fitted against the reference riders on generated trails (tests/trailgen/gen2-ride.ts): gold is
    // the clean rider (judged lines, pedalling where it can), bronze about the careful one.
    const roll = c.est.time;
    const gold = Math.round(roll * GEN2_GOLD_K);
    const silver = Math.max(gold + 2, Math.round(gold * 1.09));
    const bronze = Math.max(silver + 3, Math.round(roll * GEN2_BRONZE_K));
    return { gold, silver, bronze, paceGold: roll * GEN2_GOLD_K, paceSilver: gold * 1.09 };
  }
  const g = paceRun(c.trail, c.finishS, GOLD_CAP).time;
  const s = paceRun(c.trail, c.finishS, SILVER_CAP).time;
  const gold = Math.round(g * GOLD_K);
  const silver = Math.max(gold + 2, Math.round(s * SILVER_K));
  const bronze = Math.max(silver + 3, Math.round(silver * BRONZE_K));
  return { gold, silver, bronze, paceGold: g, paceSilver: s };
}

function describe(pieces: Piece[], lengthM: number, scenePhrase: string, style: string, version: GenVersion): string {
  const count = (k: string): number => pieces.filter((p) => p.k === k).length;
  const parts: string[] = [];
  const n = (c: number, one: string, many: string): void => {
    if (c === 1) parts.push(`a ${one}`);
    else if (c > 1) parts.push(`${c} ${many}`);
  };
  n(count('A'), 'tabletop', 'tabletops');
  n(count('G'), 'gap jump', 'gap jumps');
  if (version === 1) n(count('J'), 'wooden kicker', 'wooden kickers');
  else n(count('J'), 'step-down', 'step-downs');
  n(count('D'), 'drop', 'drops');
  n(count('H'), 'steep chute', 'steep chutes');
  n(count('O'), 'roller section', 'roller sections');
  n(count('K'), 'rock garden', 'rock gardens');
  n(count('T'), 'root web', 'root webs');
  n(count('M'), 'mud bog', 'mud bogs');
  n(count('W'), 'log to hop', 'logs to hop');
  n(count('B'), 'timber bridge', 'timber bridges');
  n(count('P'), 'split line', 'split lines');
  const corners = count('L') + count('R');
  let list = parts.slice(0, 6).join(', ');
  const last = list.lastIndexOf(', ');
  if (last >= 0) list = `${list.slice(0, last)} and ${list.slice(last + 2)}`;
  const what = style.toLowerCase();
  return `${Math.round(lengthM / 10) * 10} m of ${what} ${scenePhrase}${list ? `: ${list}` : ''}, with ${corners} bermed corner${corners === 1 ? '' : 's'}.`;
}

const metaCache = new Map<string, ZoneMeta | null>();

/** Name, medal times and tasks for a generated id, or null if the id cannot be read. Cached by id. */
export function genZoneMeta(id: GeneratedZoneId): ZoneMeta | null {
  if (metaCache.has(id)) return metaCache.get(id) ?? null;
  let meta: ZoneMeta | null = null;
  try {
    meta = buildMeta(id);
  } catch {
    meta = null;
  }
  if (metaCache.size > 60) metaCache.clear();
  metaCache.set(id, meta);
  return meta;
}

function buildMeta(id: GeneratedZoneId): ZoneMeta | null {
  const info = genTrailInfo(id);
  if (!info) return null;
  const c = compileInfo(info);
  const medals = medalTimes(c);
  const themeLabel = THEME_LABELS[info.plan.header.theme] ?? 'Meadow';
  const p = info.parsed;
  let name: string;
  let subtitle: string;
  let difficulty: number;
  let styleLabel: string;
  if (p.kind === 'custom') {
    name = trailName(info.seed);
    styleLabel = 'Built trail';
    subtitle = `Built trail · ${themeLabel}`;
    difficulty = customDifficulty(info.plan.pieces);
  } else {
    name = trailName(p.seed);
    styleLabel = STYLE_LABEL[p.options.style] ?? 'All-mountain';
    difficulty = p.options.difficulty;
    subtitle = p.kind === 'daily' ? `Trail of the day · ${styleLabel} · ${themeLabel}` : `${styleLabel} · ${themeLabel}`;
  }
  const challenges: ChallengeDef[] = [
    { id: `${id}#finish`, title: 'Reach the finish', description: 'Ride to the finish arch', reward: 25, type: 'finish_run', target: 1 },
    {
      id: `${id}#silver`,
      title: 'Silver pace',
      description: `Finish in under ${medals.silver} seconds (silver medal pace)`,
      reward: 40,
      type: 'finish_time',
      target: medals.silver,
    },
    { id: `${id}#clean`, title: 'Clean run', description: 'Finish without crashing', reward: 35, type: 'no_crash_finish', target: 1 },
  ];
  return {
    id,
    name,
    subtitle,
    difficulty,
    accent: THEME_ACCENTS[info.plan.header.theme] ?? '#ffb347',
    description: describe(info.plan.pieces, c.finishS, SCENE_PHRASE[info.plan.header.theme] ?? 'down the hill', styleLabel, info.version),
    parTime: medals.silver,
    medals: { gold: medals.gold, silver: medals.silver, bronze: medals.bronze },
    challenges,
    cargoTagCount: c.tokens,
  };
}

/** A builder trail's difficulty, judged from its biggest features. */
export function customDifficulty(pieces: Piece[]): number {
  let d = 1;
  for (const p of pieces) {
    if (p.k === 'A') d = Math.max(d, p.a >= 5 ? 5 : p.a >= 4 ? 4 : p.a >= 3 ? 3 : p.a);
    if (p.k === 'G') d = Math.max(d, Math.min(5, p.a + 1));
    if (p.k === 'J') d = Math.max(d, p.a + 2);
    if (p.k === 'D') d = Math.max(d, p.a);
    if (p.k === 'K') d = Math.max(d, p.b + 1);
    if (p.k === 'B' && p.b) d = Math.max(d, 3);
    if (p.k === 'W') d = Math.max(d, p.a);
    if (p.k === 'P') d = Math.max(d, [1, 2, 2, 3, 3][p.a - 1] ?? 1);
    if (p.k === 'H') d = Math.max(d, p.a + 2);
  }
  return Math.max(1, Math.min(5, d));
}

/** Today's date as yyyymmdd in UTC. */
export function utcYmd(now: number = Date.now()): number {
  const d = new Date(now);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/** Id of the trail of the day (changes at 00:00 UTC). The same for every player on the same day. */
export function dailyZoneId(now: number = Date.now()): GeneratedZoneId {
  return formatDailyId(utcYmd(now));
}

/** Id of a fresh random trail. `rand` returns 0..1 (defaults to Math.random). */
export function randomZoneId(rand: () => number = Math.random, options: GenOptions = DEFAULT_OPTIONS): GeneratedZoneId {
  const r = rand();
  const seed = Math.floor((Number.isFinite(r) ? Math.min(Math.max(r, 0), 0.9999999) : 0) * 2 ** 30);
  return formatSeededId(codeFromSeed(seed), options);
}

/** The code a player can read out for a seeded or daily id ("K7MQXP-M3X0"), or null for a built trail. */
export function genSeedCode(id: string): string | null {
  const info = genTrailInfo(id);
  if (!info) return null;
  const p = info.parsed;
  if (p.kind === 'seeded') return seedCodeFor(p.seedCode, p.options);
  if (p.kind === 'daily') return seedCodeFor(codeFromSeed(p.seed), p.options);
  return null;
}

/** Options of a daily or seeded id (null for a built trail). */
export function genOptionsOf(id: string): GenOptions | null {
  const p = parseCached(id);
  return p && p.kind !== 'custom' ? p.options : null;
}

/** The builder id that rebuilds exactly this generated trail (for "edit a copy"). */
export function genToCustomId(id: string): GeneratedZoneId | null {
  const info = genTrailInfo(id);
  if (!info) return null;
  // A copy of an old (`gen:1`) trail stays `gen:1` so it builds the same; editing it in the builder
  // saves it as a version-2 trail.
  const out = formatCustomId(info.plan.header, info.plan.pieces, info.version);
  return isGenZoneId(out) ? out : null;
}

export type { GenOptions } from './gen/codec';

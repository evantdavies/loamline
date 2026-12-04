/**
 * Records kept per rider level (src/physics/Difficulty.ts).
 *
 * The profile's own `bestTimes`, `bestScores` and `bestSplits` are, and stay, the Easy records:
 * everything that existed before levels (unlocks, tasks, coins, challenges, totals) reads them
 * unchanged. Normal and Expert keep the same three tables in `profile.levelRecords[level]`, plus
 * their own records for runs in other conditions (`cond`, same shape as `profile.condRecords`).
 *
 * A harder level is strictly harder, so a run counts for its own level and every easier one; the
 * Easy tables are therefore always at least as good as Normal's, and Normal's as Expert's.
 *
 * Pure: no DOM, no three.js, no storage. Everything read from a profile is validated here.
 */
import type { PlayerProfile, ZoneId } from '../types';
import { type Difficulty } from '../physics/Difficulty';

export type HardLevel = Exclude<Difficulty, 'easy'>;
export const HARD_LEVELS: readonly HardLevel[] = ['normal', 'expert'];

export interface LevelCondRecord {
  t: number;
  s: number;
  d: number;
}

/** One level's records, the same shape as the Easy tables on the profile. */
export interface LevelRecordSet {
  bestTimes: Partial<Record<ZoneId, number>>;
  bestScores: Partial<Record<ZoneId, number>>;
  bestSplits: Partial<Record<ZoneId, number[]>>;
  /** Runs in other conditions at this level, key `<zone id>|<condition code>` (see src/ui/conditionsStore.ts). */
  cond?: Record<string, LevelCondRecord>;
}

export type LevelRecords = Partial<Record<HardLevel, LevelRecordSet>>;

const MAX_KEY = 1200;
const MAX_ENTRIES = 400;
const MAX_SPLITS = 64;
const KEY_CHARS = /^[\x21-\x7e]+$/;

const okKey = (k: string): boolean => k.length > 0 && k.length <= MAX_KEY && KEY_CHARS.test(k) && k !== '__proto__';
const okTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 36000;

function cleanTimes(raw: unknown): Partial<Record<ZoneId, number>> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (n >= MAX_ENTRIES) break;
    if (okKey(k) && okTime(v)) {
      out[k] = v;
      n++;
    }
  }
  return out as Partial<Record<ZoneId, number>>;
}

function cleanScores(raw: unknown): Partial<Record<ZoneId, number>> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (n >= MAX_ENTRIES) break;
    if (okKey(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e9) {
      out[k] = Math.round(v);
      n++;
    }
  }
  return out as Partial<Record<ZoneId, number>>;
}

function cleanSplits(raw: unknown): Partial<Record<ZoneId, number[]>> {
  const out: Record<string, number[]> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (n >= MAX_ENTRIES) break;
    if (!okKey(k) || !Array.isArray(v) || v.length > MAX_SPLITS) continue;
    if (!v.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 36000)) continue;
    out[k] = v.slice() as number[];
    n++;
  }
  return out as Partial<Record<ZoneId, number[]>>;
}

/** Condition records (`<zone>|<code>` keys). The code itself is checked by conditionsStore when read. */
function cleanCond(raw: unknown): Record<string, LevelCondRecord> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, LevelCondRecord> = {};
  let n = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (n >= MAX_ENTRIES) break;
    if (!okKey(k) || k.indexOf('|') <= 0 || !v || typeof v !== 'object') continue;
    const r = v as Partial<LevelCondRecord>;
    if (!okTime(r.t)) continue;
    const s = Number(r.s);
    const d = Number(r.d);
    out[k] = { t: r.t, s: Number.isFinite(s) && s >= 0 ? Math.round(s) : 0, d: Number.isFinite(d) ? d : 0 };
    n++;
  }
  return out;
}

function cleanSet(raw: unknown): LevelRecordSet | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Partial<Record<keyof LevelRecordSet, unknown>>;
  const set: LevelRecordSet = { bestTimes: cleanTimes(o.bestTimes), bestScores: cleanScores(o.bestScores), bestSplits: cleanSplits(o.bestSplits) };
  const cond = cleanCond(o.cond);
  if (cond) set.cond = cond;
  return set;
}

/** Validate `profile.levelRecords` as read from storage. Anything malformed is dropped; never throws. */
export function cleanLevelRecords(raw: unknown): LevelRecords | undefined {
  try {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
    const out: LevelRecords = {};
    for (const lv of HARD_LEVELS) {
      const set = cleanSet((raw as Record<string, unknown>)[lv]);
      if (set) out[lv] = set;
    }
    return out;
  } catch {
    return undefined;
  }
}

/** The three record tables for `level` (Easy: the profile's own). `create` adds a missing Normal / Expert set. */
export function levelTables(
  profile: PlayerProfile,
  level: Difficulty,
  create = false
): { bestTimes: Partial<Record<ZoneId, number>>; bestScores: Partial<Record<ZoneId, number>>; bestSplits: Partial<Record<ZoneId, number[]>> } | null {
  if (level === 'easy') {
    if (create && !profile.bestSplits) profile.bestSplits = {};
    return { bestTimes: profile.bestTimes, bestScores: profile.bestScores, bestSplits: profile.bestSplits ?? {} };
  }
  const recs = profile.levelRecords;
  let set = recs?.[level];
  if (!set) {
    if (!create) return null;
    if (!profile.levelRecords || typeof profile.levelRecords !== 'object') profile.levelRecords = {};
    set = { bestTimes: {}, bestScores: {}, bestSplits: {} };
    profile.levelRecords[level] = set;
  }
  if (!set.bestTimes) set.bestTimes = {};
  if (!set.bestScores) set.bestScores = {};
  if (!set.bestSplits) set.bestSplits = {};
  return set;
}

/** Best time on a trail at a level, or undefined. */
export function levelBest(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): number | undefined {
  return levelTables(profile, level)?.bestTimes[zoneId];
}

export function levelBestScore(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): number | undefined {
  return levelTables(profile, level)?.bestScores[zoneId];
}

export function levelSplits(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): number[] | undefined {
  return levelTables(profile, level)?.bestSplits[zoneId];
}

/** Every Normal / Expert table keyed by trail id (for pruning generated-trail records). */
export function hardLevelTables(profile: PlayerProfile): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const recs = profile.levelRecords;
  if (!recs || typeof recs !== 'object') return out;
  for (const lv of HARD_LEVELS) {
    const set = recs[lv];
    if (!set || typeof set !== 'object') continue;
    for (const t of [set.bestTimes, set.bestScores, set.bestSplits]) if (t && typeof t === 'object') out.push(t as Record<string, unknown>);
  }
  return out;
}

/**
 * Riding conditions: which condition each ride uses, and the records kept for non-standard runs.
 *
 * Records design ("home" condition):
 * - Every trail has a home condition: standard for the nine trails, random and built trails and
 *   shared trails; the date's condition for a trail of the day (its id carries the date).
 * - A run in the home condition is an ordinary run: best time, medals, splits, ghost, tasks,
 *   daily streak and reward all work exactly as before.
 * - A run in any other condition never touches those. It keeps its own best time and score per
 *   trail and condition (`profile.condRecords`, key `<zone id>|<condition code>`, at most
 *   `MAX_COND_RECORDS` entries, least recently set dropped first), shown as such on the trail card
 *   and the finish card, and pays the finish credits plus a weather bonus. No medal, no tasks, no
 *   own ghost (the ghost you race is your standard best, which would not be a fair line in the wet).
 */
import type { PlayerProfile, ZoneId } from '../types';
import {
  cleanConditionCode,
  conditionLimits,
  conditionSeverity,
  dailyConditionRaw,
  formatCondition,
  isConditionCode,
  limitCondition,
  STANDARD_CODE,
  type Condition,
  type FogLevel,
  type LightLevel,
  type Wetness,
  type WindDir,
  type WindLevel,
} from '../world/Conditions';
import { parseGenId } from '../world/gen/codec';
import { getZoneDesign } from '../world/Zones';
import { levelsCoveredBy, type Difficulty } from '../physics/Difficulty';
import { levelTables } from '../data/levelRecords';

export const MAX_COND_RECORDS = 60;
export const MAX_PICKS = 40;

export interface CondRecord {
  /** Best time, seconds. */
  t: number;
  /** Best score. */
  s: number;
  /** When the best time was set (ms). */
  d: number;
}

/** Random trails: ride them in standard conditions, a random condition, or a picked one. */
export type RandomCondMode = 'standard' | 'random' | 'pick';

export interface CondPrefs {
  /** Picked condition per trail (built-in trails, shared trails, rivals' trails). */
  picks: Record<string, string>;
  random: RandomCondMode;
  /** The condition picked for random trails ('pick' mode). */
  randomPick: string;
}

// ------------------------------------------------------------------ trail limits and home

const themeCache = new Map<string, string>();

/** Design theme of a trail, cached (a generated id compiles its trail once). */
export function themeOfZone(zoneId: ZoneId): string {
  let t = themeCache.get(zoneId);
  if (t === undefined) {
    try {
      t = getZoneDesign(zoneId).theme;
    } catch {
      t = '';
    }
    if (themeCache.size > 64) themeCache.clear();
    themeCache.set(zoneId, t);
  }
  return t;
}

export function limitsFor(zoneId: ZoneId) {
  return conditionLimits(zoneId, themeOfZone(zoneId));
}

/** A condition as this trail can have it. */
export function fitCondition(zoneId: ZoneId, code: string): string {
  return limitCondition(cleanConditionCode(code), limitsFor(zoneId));
}

/** The date of a trail-of-the-day id, or null. */
export function dailyYmd(zoneId: ZoneId): number | null {
  if (!zoneId.startsWith('gen:')) return null;
  const p = parseGenId(zoneId);
  return p && p.kind === 'daily' ? p.ymd : null;
}

/** The condition a trail's ordinary records are kept in (see the header). */
export function homeCondition(zoneId: ZoneId): string {
  const ymd = dailyYmd(zoneId);
  if (ymd === null) return STANDARD_CODE;
  return fitCondition(zoneId, dailyConditionRaw(ymd));
}

export function isHome(zoneId: ZoneId, code: string): boolean {
  return homeCondition(zoneId) === code;
}

// ------------------------------------------------------------------ prefs (profile)

export function condPrefs(profile: PlayerProfile): CondPrefs {
  const raw = (profile as { conditions?: unknown }).conditions;
  const o = (raw && typeof raw === 'object' ? raw : {}) as Partial<CondPrefs>;
  const picks: Record<string, string> = {};
  if (o.picks && typeof o.picks === 'object') {
    let n = 0;
    for (const [k, v] of Object.entries(o.picks)) {
      if (n >= MAX_PICKS) break;
      if (typeof k === 'string' && k.length <= 1100 && isConditionCode(v) && v !== STANDARD_CODE) {
        picks[k] = v;
        n++;
      }
    }
  }
  const clean: CondPrefs = {
    picks,
    random: o.random === 'random' || o.random === 'pick' ? o.random : 'standard',
    randomPick: cleanConditionCode(o.randomPick),
  };
  profile.conditions = clean;
  return clean;
}

/** Remember the condition picked for a trail (standard removes the entry). */
export function setPick(profile: PlayerProfile, zoneId: ZoneId, code: string): void {
  const p = condPrefs(profile);
  const c = cleanConditionCode(code);
  delete p.picks[zoneId];
  if (c !== STANDARD_CODE) {
    p.picks[zoneId] = c;
    const keys = Object.keys(p.picks);
    // Newest last; drop the oldest beyond the cap.
    for (let i = 0; i < keys.length - MAX_PICKS; i++) delete p.picks[keys[i]];
  }
}

// ------------------------------------------------------------------ which condition a ride uses

/**
 * Session choices that win over the saved picks: a ghost link or a rival sets the condition of its
 * trail; a random trail rolled with "random" conditions keeps its roll. Not saved.
 */
const session = new Map<string, string>();

export function setSessionCondition(zoneId: ZoneId, code: string): void {
  session.set(zoneId, cleanConditionCode(code));
  if (session.size > 50) session.delete(session.keys().next().value as string);
}

export function clearSessionCondition(zoneId: ZoneId): void {
  session.delete(zoneId);
}

/** A random condition (mostly mild, as the trail of the day), using `rand`. */
export function rollCondition(rand: () => number = Math.random): string {
  const r = rand();
  const c: Condition = { wet: 0, wind: 0, dir: 0, light: 0, fog: 0 };
  const pick = <T,>(xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(rand() * xs.length))];
  if (r < 0.15) return STANDARD_CODE;
  c.wet = pick([0, 0, 1, 2] as const) as Wetness;
  c.wind = pick([0, 1, 1, 2] as const) as WindLevel;
  c.dir = Math.floor(rand() * 8) as WindDir;
  c.light = pick([0, 0, 1, 2] as const) as LightLevel;
  c.fog = pick([0, 0, 1, 2] as const) as FogLevel;
  return formatCondition(c);
}

/**
 * The condition the next ride on `zoneId` uses: a session choice, else the trail of the day's own
 * condition, else the saved pick (random trails follow the random-trail option), else standard.
 * Always within the trail's limits.
 */
export function rideCondition(profile: PlayerProfile, zoneId: ZoneId): string {
  if (zoneId === 'skills_park') return STANDARD_CODE;
  // The trail of the day is always ridden in the day's own condition, whatever a link or a rival says.
  if (dailyYmd(zoneId) !== null) return homeCondition(zoneId);
  const s = session.get(zoneId);
  if (s !== undefined) return fitCondition(zoneId, s);
  const prefs = condPrefs(profile);
  const pick = prefs.picks[zoneId];
  if (pick) return fitCondition(zoneId, pick);
  if (zoneId.startsWith('gen:') && parseGenId(zoneId)?.kind === 'seeded') {
    if (prefs.random === 'pick') return fitCondition(zoneId, prefs.randomPick);
    if (prefs.random === 'random') {
      const code = fitCondition(zoneId, rollCondition());
      setSessionCondition(zoneId, code);
      return code;
    }
  }
  return STANDARD_CODE;
}

// ------------------------------------------------------------------ records

/**
 * Rider levels: Easy's records are `profile.condRecords` (every record kept before levels existed);
 * Normal's and Expert's are `profile.levelRecords[level].cond`, same keys, same cap each. A run at a
 * level counts for that level and every easier one.
 */
function cleanRecords(profile: PlayerProfile, level: Difficulty = 'easy'): Record<string, CondRecord> {
  if (level !== 'easy') {
    const set = levelTables(profile, level) as { cond?: unknown } | null;
    if (!set) return {};
    const out = cleanMap(set.cond);
    set.cond = out;
    return out;
  }
  const out = cleanMap((profile as { condRecords?: unknown }).condRecords);
  profile.condRecords = out;
  return out;
}

function cleanMap(raw: unknown): Record<string, CondRecord> {
  const out: Record<string, CondRecord> = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const bar = k.lastIndexOf('|');
      if (bar <= 0 || k.length > 1200 || !isConditionCode(k.slice(bar + 1))) continue;
      const r = v as Partial<CondRecord> | null;
      if (!r || typeof r !== 'object') continue;
      const t = Number(r.t);
      if (!Number.isFinite(t) || t <= 0 || t > 36000) continue;
      const s = Number(r.s);
      const d = Number(r.d);
      out[k] = { t, s: Number.isFinite(s) && s >= 0 ? Math.round(s) : 0, d: Number.isFinite(d) ? d : 0 };
    }
  }
  return out;
}

export function recordKey(zoneId: ZoneId, code: string): string {
  return `${zoneId}|${code}`;
}

export function condRecord(profile: PlayerProfile, zoneId: ZoneId, code: string, level: Difficulty = 'easy'): CondRecord | null {
  return cleanRecords(profile, level)[recordKey(zoneId, code)] ?? null;
}

/** Every condition record kept for one trail (at a rider level, default Easy), best time first. */
export function condRecordsFor(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty = 'easy'): { code: string; rec: CondRecord }[] {
  const recs = cleanRecords(profile, level);
  const pre = `${zoneId}|`;
  return Object.keys(recs)
    .filter((k) => k.startsWith(pre))
    .map((k) => ({ code: k.slice(pre.length), rec: recs[k] }))
    .sort((a, b) => a.rec.t - b.rec.t);
}

export interface CondFinish {
  newBest: boolean;
  prevBest: number | null;
  bonus: number;
}

/** Weather bonus credits for finishing in `code`. */
export function weatherBonus(code: string): number {
  return Math.round(conditionSeverity(code) * 12);
}

/** The last non-home finish recorded this session (for the finish card). */
export let lastConditionFinish: (CondFinish & { zoneId: string; code: string; time: number }) | null = null;

/**
 * A run finished in a non-home condition: keep its own best (bounded). Never touches the ordinary records.
 * At a rider level it counts for that level and every easier one; the result is the ridden level's.
 */
export function recordConditionFinish(profile: PlayerProfile, zoneId: ZoneId, code: string, time: number, score: number, now = Date.now(), level: Difficulty = 'easy'): CondFinish {
  let res: CondFinish | null = null;
  for (const lv of levelsCoveredBy(level)) {
    if (lv !== 'easy') levelTables(profile, lv, true);
    const r = recordOne(cleanRecords(profile, lv), zoneId, code, time, score, now);
    if (lv === level) res = r;
  }
  const out = res ?? { newBest: false, prevBest: null, bonus: weatherBonus(code) };
  lastConditionFinish = { ...out, zoneId, code, time: Math.round(time * 100) / 100 };
  return out;
}

function recordOne(recs: Record<string, CondRecord>, zoneId: ZoneId, code: string, time: number, score: number, now: number): CondFinish {
  const key = recordKey(zoneId, code);
  const prev = recs[key] ?? null;
  const t = Math.round(time * 100) / 100;
  const newBest = !prev || t < prev.t;
  if (newBest) recs[key] = { t, s: Math.max(prev?.s ?? 0, Math.round(score)), d: now };
  else if (prev && score > prev.s) prev.s = Math.round(score);
  const keys = Object.keys(recs);
  if (keys.length > MAX_COND_RECORDS) {
    keys
      .filter((k) => k !== key)
      .sort((a, b) => recs[a].d - recs[b].d)
      .slice(0, keys.length - MAX_COND_RECORDS)
      .forEach((k) => delete recs[k]);
  }
  return { newBest, prevBest: prev ? prev.t : null, bonus: weatherBonus(code) };
}

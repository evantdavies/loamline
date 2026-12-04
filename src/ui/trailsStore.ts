/**
 * Profile bookkeeping for generated trails: the daily streak and reward, the last endless options,
 * and the storage cap.
 *
 * Storage cap: generated ids are endless, so records for them cannot pile up for ever. The profile
 * keeps records (best time, best score, splits, completed tasks, collected cowbells) for the
 * `KEEP_GEN_RECORDS` most recently ridden generated trails. Starting a run on a generated trail
 * moves it to the front; anything older is dropped. Records for the nine built-in trails and the
 * skills park are never touched (only keys starting with "gen:" are pruned).
 */
import type { GenTrailsProfile, PlayerProfile } from '../types';
import { DEFAULT_OPTIONS, GenOptions, LENGTH_CHOICES, STYLE_CHOICES } from '../world/gen/codec';
import { isGenZoneId } from '../world/TrailGen';
import { hardLevelTables } from '../data/levelRecords';

export const KEEP_GEN_RECORDS = 30;
export const DAILY_REWARD = 150;
export const DAILY_STREAK_BONUS = 25;
export const DAILY_STREAK_BONUS_MAX = 6;

const isYmd = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 30000000;

/** The profile's generated-trail block, repaired if localStorage held something odd. */
export function genState(profile: PlayerProfile): GenTrailsProfile {
  const raw = (profile as { genTrails?: unknown }).genTrails;
  const g = (raw && typeof raw === 'object' ? raw : {}) as Partial<GenTrailsProfile>;
  const clean: GenTrailsProfile = {
    streak: Number.isInteger(g.streak) && (g.streak as number) >= 0 ? Math.min(100000, g.streak as number) : 0,
    bestStreak: Number.isInteger(g.bestStreak) && (g.bestStreak as number) >= 0 ? Math.min(100000, g.bestStreak as number) : 0,
    lastDaily: isYmd(g.lastDaily) ? g.lastDaily : 0,
    rewardedDaily: isYmd(g.rewardedDaily) ? g.rewardedDaily : 0,
    recent: Array.isArray(g.recent) ? g.recent.filter((id): id is string => typeof id === 'string' && isGenZoneId(id)).slice(0, KEEP_GEN_RECORDS) : [],
    endless: cleanOptions(g.endless),
  };
  profile.genTrails = clean;
  return clean;
}

function cleanOptions(o: unknown): GenOptions {
  const x = (o && typeof o === 'object' ? o : {}) as Partial<GenOptions>;
  return {
    length: LENGTH_CHOICES.includes(x.length as GenOptions['length']) ? (x.length as GenOptions['length']) : DEFAULT_OPTIONS.length,
    difficulty: Number.isInteger(x.difficulty) && (x.difficulty as number) >= 1 && (x.difficulty as number) <= 5 ? (x.difficulty as number) : DEFAULT_OPTIONS.difficulty,
    style: STYLE_CHOICES.includes(x.style as GenOptions['style']) ? (x.style as GenOptions['style']) : DEFAULT_OPTIONS.style,
    theme: Number.isInteger(x.theme) && (x.theme as number) >= 0 && (x.theme as number) <= 9 ? (x.theme as number) : 0,
  };
}

/** A run is starting on `id`: remember it and drop records of generated trails beyond the cap. */
export function touchGenTrail(profile: PlayerProfile, id: string): void {
  if (!id.startsWith('gen:')) return;
  const g = genState(profile);
  g.recent = [id, ...g.recent.filter((x) => x !== id)].slice(0, KEEP_GEN_RECORDS);
  pruneGenRecords(profile);
}

/** Remove records of generated trails that are not in the recent list. Returns how many keys went. */
export function pruneGenRecords(profile: PlayerProfile): number {
  const keep = new Set(genState(profile).recent);
  const ownerOf = (key: string): string | null => {
    if (!key.startsWith('gen:')) return null;
    const hash = key.indexOf('#');
    const bell = key.indexOf('_bell_');
    const cut = hash >= 0 ? hash : bell >= 0 ? bell : key.length;
    return key.slice(0, cut);
  };
  let removed = 0;
  const sweep = (rec: Record<string, unknown> | undefined): void => {
    if (!rec || typeof rec !== 'object') return;
    for (const k of Object.keys(rec)) {
      const owner = ownerOf(k);
      if (owner !== null && !keep.has(owner)) {
        delete rec[k];
        removed++;
      }
    }
  };
  sweep(profile.bestTimes as Record<string, unknown>);
  sweep(profile.bestScores as Record<string, unknown>);
  sweep(profile.bestSplits as Record<string, unknown> | undefined);
  for (const t of hardLevelTables(profile)) sweep(t); // Normal / Expert records (src/data/levelRecords.ts)
  sweep(profile.completedChallenges);
  sweep(profile.collectedTags);
  return removed;
}

/** yyyymmdd of the day after `ymd` (UTC calendar). */
export function nextYmd(ymd: number): number {
  const y = Math.floor(ymd / 10000);
  const m = Math.floor(ymd / 100) % 100;
  const d = ymd % 100;
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
}

/** Streak that is still alive today: ridden today or yesterday keeps it, otherwise it is 0. */
export function liveStreak(profile: PlayerProfile, todayYmd: number): number {
  const g = genState(profile);
  if (!g.lastDaily) return 0;
  if (g.lastDaily === todayYmd || nextYmd(g.lastDaily) === todayYmd) return g.streak;
  return 0;
}

export interface DailyFinishResult {
  reward: number;
  streak: number;
  firstToday: boolean;
}

/**
 * The daily trail for `ymd` was finished. Old daily links (more than a day old) neither pay nor
 * count towards the streak. Returns the reward paid (0 if already paid for that day).
 */
export function recordDailyFinish(profile: PlayerProfile, ymd: number, todayYmd: number): DailyFinishResult {
  const g = genState(profile);
  const fresh = ymd === todayYmd || nextYmd(ymd) === todayYmd || nextYmd(todayYmd) === ymd;
  if (!fresh) return { reward: 0, streak: liveStreak(profile, todayYmd), firstToday: false };
  if (ymd > g.lastDaily) {
    g.streak = g.lastDaily && nextYmd(g.lastDaily) === ymd ? g.streak + 1 : 1;
    g.lastDaily = ymd;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
  }
  if (ymd <= g.rewardedDaily) return { reward: 0, streak: g.streak, firstToday: false };
  g.rewardedDaily = ymd;
  const reward = DAILY_REWARD + DAILY_STREAK_BONUS * Math.min(DAILY_STREAK_BONUS_MAX, Math.max(0, g.streak - 1));
  profile.mudCoins += reward;
  return { reward, streak: g.streak, firstToday: true };
}

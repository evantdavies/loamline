/**
 * Rider levels (Easy / Normal / Expert): which level a ride uses, and how a finish is recorded.
 *
 * - The level is a setting (`settings.difficulty`, absent = Easy) changed in Settings or on the
 *   trail select screen. It is fixed when a run begins and applies from the next start.
 * - A ghost link or a picked rival sets the level of its trail for this visit (session, not saved),
 *   the way it sets the condition; choosing a level on the picker clears those.
 * - The skills park always rides Easy; a multiplayer race rides the room's level.
 * - Records: a finish at level L counts for L and every easier level (`levelsCoveredBy`): best time,
 *   splits and score where it is better, and that level's ghost where it is that level's record (or
 *   no ghost is stored). Easy's records are the profile's own fields, as before levels existed.
 * - Medal times at a level are `medalTimesFor(meta.medals, level)`.
 */
import type { PlayerProfile, ReplayFrame, ZoneId } from '../types';
import {
  cleanDifficulty,
  DEFAULT_DIFFICULTY,
  levelsCoveredBy,
  medalTimesFor,
  type Difficulty,
} from '../physics/Difficulty';
import { levelBest, levelTables } from '../data/levelRecords';
import { getZoneMeta } from '../data/zones';
import { loadOwnGhost, saveGhost } from '../engine/Ghost';

export type MedalName = 'gold' | 'silver' | 'bronze';

// ------------------------------------------------------------------ the setting

/** The level picked in Settings / on the trail picker (anything unreadable is Easy). */
export function selectedLevel(profile: PlayerProfile): Difficulty {
  return cleanDifficulty(profile.settings?.difficulty);
}

/** Change the picked level. Session levels from links and rivals give way to an explicit choice. */
export function setSelectedLevel(profile: PlayerProfile, level: unknown): Difficulty {
  const d = cleanDifficulty(level);
  profile.settings.difficulty = d;
  session.clear();
  return d;
}

// ------------------------------------------------------------------ session (links, rivals)

const session = new Map<string, Difficulty>();

/** A ghost link or a rival sets the level of its trail for this visit. */
export function setSessionLevel(zoneId: ZoneId, level: unknown): void {
  session.set(zoneId, cleanDifficulty(level));
  if (session.size > 50) session.delete(session.keys().next().value as string);
}

export function clearSessionLevel(zoneId: ZoneId): void {
  session.delete(zoneId);
}

/** The session level of a trail, if a link or rival set one. */
export function sessionLevel(zoneId: ZoneId): Difficulty | undefined {
  return session.get(zoneId);
}

/** The level the next solo ride on `zoneId` uses. */
export function rideLevel(profile: PlayerProfile, zoneId: ZoneId): Difficulty {
  if (zoneId === 'skills_park') return DEFAULT_DIFFICULTY; // the tutorial's checks were built on Easy
  return session.get(zoneId) ?? selectedLevel(profile);
}

// ------------------------------------------------------------------ medals

export function medalTimesAt(zoneId: ZoneId, level: Difficulty): { gold: number; silver: number; bronze: number } {
  return medalTimesFor(getZoneMeta(zoneId).medals, level);
}

export function medalAt(zoneId: ZoneId, time: number | undefined, level: Difficulty): MedalName | null {
  if (time === undefined) return null;
  const m = medalTimesAt(zoneId, level);
  if (time <= m.gold) return 'gold';
  if (time <= m.silver) return 'silver';
  if (time <= m.bronze) return 'bronze';
  return null;
}

/** Best time and medal on a trail at a level (for cards and the HUD). */
export function bestAt(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): { best: number | undefined; medal: MedalName | null } {
  const best = levelBest(profile, zoneId, level);
  return { best, medal: medalAt(zoneId, best, level) };
}

// ------------------------------------------------------------------ recording a finish

export interface LevelFinish {
  /** A new best time at the level ridden. */
  newRecord: boolean;
  /** Levels whose best time this run set. */
  records: Difficulty[];
  /** Levels whose stored ghost is now this run. */
  ghosts: Difficulty[];
}

/**
 * A solo run in the trail's home condition finished at `level`: update the records of that level and
 * every easier one. For Easy alone this is exactly what the game did before levels existed.
 */
export function recordLevelFinish(
  profile: PlayerProfile,
  zoneId: ZoneId,
  level: Difficulty,
  time: number,
  splits: number[],
  score: number,
  frames: ReplayFrame[]
): LevelFinish {
  const res: LevelFinish = { newRecord: false, records: [], ghosts: [] };
  for (const lv of levelsCoveredBy(level)) {
    const t = levelTables(profile, lv, true)!;
    let newRecord = false;
    const prevBest = t.bestTimes[zoneId];
    if (prevBest === undefined || time < prevBest) {
      t.bestTimes[zoneId] = Math.round(time * 100) / 100;
      t.bestSplits[zoneId] = splits.slice();
      saveGhost(zoneId, time, frames, lv);
      res.ghosts.push(lv);
      newRecord = true;
    } else {
      // No ghost to chase (a ghost recorded on an older layout of the trail is dropped), or this run
      // beat the one stored: this run becomes the ghost, with its splits, until a faster one replaces it.
      const stored = loadOwnGhost(zoneId, lv);
      if (!stored || time < stored.time) {
        saveGhost(zoneId, time, frames, lv);
        res.ghosts.push(lv);
        if (!t.bestSplits[zoneId]) t.bestSplits[zoneId] = splits.slice();
      }
    }
    const prevScore = t.bestScores[zoneId] ?? 0;
    if (score > prevScore) t.bestScores[zoneId] = Math.round(score);
    if (newRecord) res.records.push(lv);
    if (lv === level) res.newRecord = newRecord;
  }
  return res;
}

/** Best splits at a level (to compare against at each gate). */
export function splitsAt(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): number[] | undefined {
  return levelTables(profile, level)?.bestSplits[zoneId];
}

/** A layout change dropped a level's ghost: its split times go with it (the best time stays). */
export function dropLevelSplits(profile: PlayerProfile, zoneId: ZoneId, level: Difficulty): boolean {
  const t = levelTables(profile, level);
  if (!t || !t.bestSplits[zoneId]) return false;
  delete t.bestSplits[zoneId];
  return true;
}

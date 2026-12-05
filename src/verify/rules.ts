/**
 * World leaderboards: which runs can go on a board, and how boards are keyed. Shared by the game
 * (it decides whether to offer a run) and the server (it checks again). Pure: no DOM, no three.js.
 *
 * A board is one trail at its own condition and one rider level:
 *   - the built-in trails (not the skills park) in standard conditions;
 *   - the trail of the day in the day's own condition, for a day either side of the date (UTC);
 *   - nothing else (other generated trails, the trail builder, other conditions).
 * Every time on a board is the server's own re-run of the run's proof (src/verify/verify.ts).
 */
import { ZONES } from '../data/zones';
import type { Difficulty } from '../physics/Difficulty';
import { cleanConditionCode, conditionLimits, dailyConditionRaw, limitCondition, STANDARD_CODE } from '../world/Conditions';
import { formatDailyId, parseGenId } from '../world/gen/codec';
import { getZoneDesign } from '../world/Zones';

/**
 * Bump by hand when the physics changes so much that older times are not comparable: every board
 * starts empty again. (A rules-hash change alone only stops old builds from submitting.)
 */
export const BOARD_SEASON = 1;

declare const __LOAMLINE_RULES__: string | undefined;
/**
 * Fingerprint of every source file the verifier is built from (tools/verify/rules-hash.mjs), baked
 * into the site and the server bundle. A proof is only verified by a server with the same hash.
 * 'dev' in builds that do not define it (node tests).
 */
export const RULES_HASH: string = typeof __LOAMLINE_RULES__ === 'string' && __LOAMLINE_RULES__ ? __LOAMLINE_RULES__ : 'dev';

export type BoardLevel = Difficulty;
export const BOARD_LEVELS: readonly BoardLevel[] = ['easy', 'normal', 'expert'];

export function isBoardLevel(v: unknown): v is BoardLevel {
  return v === 'easy' || v === 'normal' || v === 'expert';
}

/** `${BOARD_SEASON}|${zoneId}|${sig}|${cond}|${level}`. `sig` is `Trail.signature()` as a string. */
export function boardKey(zoneId: string, sig: string, cond: string, level: BoardLevel): string {
  return `${BOARD_SEASON}|${zoneId}|${sig}|${cond}|${level}`;
}

const DAY_MS = 86_400_000;

function utcYmdOf(ms: number): number {
  const d = new Date(ms);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/** True for the nine built-in trails (not the skills park, not generated trails). */
export function isBuiltinBoardTrail(zoneId: string): boolean {
  return ZONES.some((z) => z.id === zoneId);
}

/** The date (yyyymmdd) of a trail-of-the-day id in its canonical form, or null. */
export function dailyBoardYmd(zoneId: string): number | null {
  const p = parseGenId(zoneId);
  if (!p || p.kind !== 'daily') return null;
  // Only the id the game itself makes for that day (an older generator version is another trail).
  return zoneId === formatDailyId(p.ymd) ? p.ymd : null;
}

/**
 * The condition a trail's board is ridden in: standard, or for the trail of the day the day's own
 * condition as that trail can have it. The same as `homeCondition` in src/ui/conditionsStore.ts
 * (tests/verify checks they agree), kept here so the verifier never imports UI code.
 */
export function boardCondition(zoneId: string): string {
  const p = parseGenId(zoneId);
  if (!p || p.kind !== 'daily') return STANDARD_CODE;
  let theme = '';
  try {
    theme = getZoneDesign(zoneId as never).theme;
  } catch {
    theme = '';
  }
  return limitCondition(cleanConditionCode(dailyConditionRaw(p.ymd)), conditionLimits(zoneId, theme));
}

/** null = this trail in this condition has a world board; else a short reason for players. */
export function trailBoardReason(zoneId: string, cond: string, nowMs: number = Date.now()): string | null {
  if (typeof zoneId !== 'string' || !zoneId) return 'This trail has no world board';
  if (zoneId === 'skills_park') return 'The skills park has no world board';
  if (isBuiltinBoardTrail(zoneId)) return cond === STANDARD_CODE ? null : 'Other conditions have no world board';
  if (zoneId.startsWith('gen:')) {
    const ymd = dailyBoardYmd(zoneId);
    if (ymd === null) return 'Generated trails have no world board';
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const near = [-1, 0, 1].some((k) => utcYmdOf(now + k * DAY_MS) === ymd);
    if (!near) return "Only the current trail of the day has a world board";
    return cond === boardCondition(zoneId) ? null : 'Other conditions have no world board';
  }
  return 'This trail has no world board';
}

/**
 * A finished solo run as the engine hands it to the UI (`engine.takeWorldRun()`, once per finish).
 * `bytes` is the run's proof (empty when there is none, e.g. a multiplayer race); `eligible` false
 * with a `reason` for players when the run cannot go on a board (the trail, the condition, or an
 * assist that moved the rider forward). `timeCs` is the run's time in centiseconds, exactly as the
 * server will compute it.
 */
export interface WorldRun {
  bytes: Uint8Array;
  zoneId: string;
  sig: string;
  cond: string;
  level: BoardLevel;
  bikeId: string;
  timeCs: number;
  eligible: boolean;
  reason: string | null;
}

/**
 * Saved-data migration for the realism overhaul (data epoch 2).
 *
 * The overhaul changed the physics (gravity 9.81, speed made by the hill) and rebuilt every trail, so
 * times, ghosts and replays recorded before it describe rides that can no longer happen. On the first
 * load of the new version, once:
 *
 *   kept     credits, unlocked bikes and the selected bike, upgrades, liveries, settings (rider level
 *            included), completed tasks (their credits were paid), cowbells found (paid too), the
 *            intro and skills-park progress, the player name, the trail-of-the-day streak, the
 *            generated-trail bookkeeping and the conditions picks.
 *   cleared  best times, best scores and split times (every trail, built-in and generated), the
 *            Normal / Expert records, the records in other conditions, your own best-run ghosts,
 *            received rival ghosts (all recorded with the old physics), and saved replays of trails
 *            whose layout was rebuilt (replays of generated trails are kept: `gen:1` trails still
 *            build exactly as before, so those replays still play back on the right ground).
 *
 * Medals are worked out from best times, so they go with them. The player sees one short notice in
 * the menu (`profile.rebuildNotice`); a brand-new player sees nothing.
 *
 * The epoch lives in the profile (`dataEpoch`), so the profile and its marker are always written
 * together. Everything here is idempotent and never throws: a second run on migrated data changes
 * nothing, and anything unreadable is replaced by defaults rather than trusted.
 */
import { BIKES } from './bikes';
import type { BikeUpgrades, LiveryConfig, LiveryPattern, PlayerProfile, ZoneId } from '../types';

/**
 * Data epoch of this build. 1 (absent) = before the realism overhaul; 2 = after it; 3 = after the
 * singletrack rebuild of the four technical trails (only their records are cleared on the way to 3).
 */
export const DATA_EPOCH = 3;

/**
 * Trails rebuilt as narrow technical singletrack at epoch 3: new layout, new medal times. Their old
 * times can no longer be ridden, so they go; every other trail's records stay. Ghosts, rival ghosts
 * and replays of these trails need no clearing: each carries the layout signature it was recorded on
 * and is refused on a different layout.
 */
export const SINGLETRACK_REBUILT: readonly ZoneId[] = ['slate_works', 'mossback', 'whiteout', 'first_light'];

/** localStorage keys this migration reads or clears (owned by storage.ts, Ghost.ts and share/rivals.ts). */
export const PROFILE_KEY = 'loamline_profile_v3';
export const LEGACY_PROFILE_KEY = 'loamline_profile_v2';
export const REPLAYS_KEY = 'loamline_replays_v2';
export const GHOSTS_KEY = 'loamline_ghosts_v1';
export const RIVALS_KEY = 'loamline_rivals_v1';

/** The parts of `Storage` used here (localStorage in the game, a Map in the tests). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const HEX = /^#[0-9a-fA-F]{6}$/;
const PATTERNS: LiveryPattern[] = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
const MAX_COINS = 1e9;

/** True when a profile read from storage predates this build's data epoch. */
export function needsMigration(profile: unknown): boolean {
  if (!isObj(profile)) return false;
  return epochOf(profile) < DATA_EPOCH;
}

/** The epoch a stored profile was saved at: 1 when absent or unreadable (before the overhaul). */
export function epochOf(profile: unknown): number {
  if (!isObj(profile)) return 1;
  const e = profile.dataEpoch;
  return typeof e === 'number' && Number.isFinite(e) && e >= 1 ? e : 1;
}

/** Drop every record of a ride on the singletrack-rebuilt trails. True if anything was removed. */
function clearRebuiltTrails(p: PlayerProfile): boolean {
  let gone = false;
  const ids = new Set<string>(SINGLETRACK_REBUILT);
  const dropKeys = (m: unknown): void => {
    if (!isObj(m)) return;
    for (const k of Object.keys(m)) {
      if (ids.has(k)) {
        delete m[k];
        gone = true;
      }
    }
  };
  // Condition records: key `<zone id>|<condition code>`.
  const dropCond = (m: unknown): void => {
    if (!isObj(m)) return;
    for (const k of Object.keys(m)) {
      if (ids.has(k.split('|')[0])) {
        delete m[k];
        gone = true;
      }
    }
  };
  dropKeys(p.bestTimes);
  dropKeys(p.bestScores);
  dropKeys(p.bestSplits);
  dropCond(p.condRecords);
  if (isObj(p.levelRecords)) {
    for (const set of Object.values(p.levelRecords)) {
      if (!isObj(set)) continue;
      dropKeys(set.bestTimes);
      dropKeys(set.bestScores);
      dropKeys(set.bestSplits);
      dropCond(set.cond);
    }
  }
  return gone;
}

function cleanCoins(v: unknown, def: number): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return def;
  return Math.min(MAX_COINS, Math.floor(n));
}

function cleanUpgrade(v: unknown, def: BikeUpgrades): BikeUpgrades {
  if (!isObj(v)) return { ...def };
  const lvl = (x: unknown, d: number): number => (typeof x === 'number' && Number.isFinite(x) ? Math.max(1, Math.min(3, Math.round(x))) : d);
  return { fork: lvl(v.fork, def.fork), shock: lvl(v.shock, def.shock), tires: lvl(v.tires, def.tires), brakes: lvl(v.brakes, def.brakes) };
}

function cleanLivery(v: unknown, def: LiveryConfig): LiveryConfig {
  if (!isObj(v)) return { ...def };
  const col = (x: unknown, d: string): string => (typeof x === 'string' && HEX.test(x) ? x : d);
  return {
    primaryColor: col(v.primaryColor, def.primaryColor),
    accentColor: col(v.accentColor, def.accentColor),
    forkColor: col(v.forkColor, def.forkColor),
    rimColor: col(v.rimColor, def.rimColor),
    pattern: PATTERNS.includes(v.pattern as LiveryPattern) ? (v.pattern as LiveryPattern) : def.pattern,
  };
}

/** A `Record<string, boolean>` of true flags (tasks done, cowbells found); anything else is dropped. */
function cleanFlags(v: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!isObj(v)) return out;
  let n = 0;
  for (const [k, x] of Object.entries(v)) {
    if (n >= 5000) break;
    if (x === true && k.length > 0 && k.length <= 1200 && k !== '__proto__') {
      out[k] = true;
      n++;
    }
  }
  return out;
}

/**
 * Migrate a profile object read from storage (already merged over the defaults by `loadProfile`) to
 * this epoch. Pure apart from mutating and returning `p`. Never throws.
 *
 * `fresh`: defaults for anything unreadable (a new profile from `createDefaultProfile`).
 * `from`: the epoch it was saved at (`loadProfile` passes `epochOf` of what it read). Left out, the
 * full overhaul migration runs, which also covers the singletrack rebuild.
 */
export function migrateProfile(p: PlayerProfile, fresh: PlayerProfile, from = 1): PlayerProfile {
  if (from >= 2) {
    // Past the overhaul already: only the four rebuilt trails lose their records.
    try {
      if (clearRebuiltTrails(p) && p.rebuildNotice !== true) p.rebuildNotice = 'singletrack';
    } catch {
      // unreadable records: the loader has already cleaned them, nothing more to do
    }
    p.dataEpoch = DATA_EPOCH;
    return p;
  }
  try {
    // What is kept: repaired where it is unreadable, never dropped while it is valid.
    p.mudCoins = cleanCoins(p.mudCoins, fresh.mudCoins);
    const known = new Set(BIKES.map((b) => b.id));
    const owned = Array.isArray(p.unlockedBikes) ? p.unlockedBikes.filter((id): id is string => typeof id === 'string' && known.has(id)) : [];
    p.unlockedBikes = owned.length ? [...new Set(owned)] : fresh.unlockedBikes.slice();
    if (typeof p.selectedBikeId !== 'string' || !p.unlockedBikes.includes(p.selectedBikeId)) p.selectedBikeId = p.unlockedBikes[0];
    const upgrades: Record<string, BikeUpgrades> = {};
    const liveries: Record<string, LiveryConfig> = {};
    const oldUpg = isObj(p.upgrades) ? p.upgrades : {};
    const oldLiv = isObj(p.liveries) ? p.liveries : {};
    for (const b of BIKES) {
      upgrades[b.id] = cleanUpgrade(oldUpg[b.id], fresh.upgrades[b.id] ?? { fork: 1, shock: 1, tires: 1, brakes: 1 });
      liveries[b.id] = cleanLivery(oldLiv[b.id], fresh.liveries[b.id] ?? { ...b.defaultLivery });
    }
    p.upgrades = upgrades;
    p.liveries = liveries;
    p.completedChallenges = cleanFlags(p.completedChallenges);
    p.collectedTags = cleanFlags(p.collectedTags);
    if (!isObj(p.settings)) p.settings = { ...fresh.settings };
    if (p.seenIntro !== undefined && typeof p.seenIntro !== 'boolean') p.seenIntro = !!p.seenIntro;

    // What goes: every record of a ride on the old trails.
    p.bestTimes = {};
    p.bestScores = {};
    p.bestSplits = {};
    delete p.levelRecords;
    delete p.condRecords;
  } catch {
    // Something stranger than anything above: start from the defaults, keeping only what is safe.
    const coins = cleanCoins((p as { mudCoins?: unknown })?.mudCoins, fresh.mudCoins);
    p = { ...fresh, mudCoins: coins };
  }
  p.dataEpoch = DATA_EPOCH;
  p.rebuildNotice = true;
  return p;
}

/** Saved replays after the migration: only those of generated trails (layouts unchanged) stay. */
export function migrateReplays(raw: unknown): unknown[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((r) => isObj(r) && typeof r.zoneId === 'string' && r.zoneId.startsWith('gen:'));
}

/**
 * Clear what was recorded with the old physics outside the profile: own ghosts, rival ghosts, and
 * replays of rebuilt trails. Never throws; a store that cannot be written is left for the next load
 * (ghosts and rivals from another layout or version are refused on their own anyway).
 */
export function migrateSideStores(store: StorageLike, from = 1): void {
  // From epoch 2 on, ghosts, rivals and replays are checked against the layout signature when used.
  if (from >= 2) return;
  for (const key of [GHOSTS_KEY, RIVALS_KEY]) {
    try {
      store.removeItem(key);
    } catch {
      // storage blocked: nothing to clear
    }
  }
  try {
    const raw = store.getItem(REPLAYS_KEY);
    if (raw !== null) {
      let list: unknown = null;
      try {
        list = JSON.parse(raw);
      } catch {
        list = null;
      }
      const kept = migrateReplays(list);
      if (kept.length) store.setItem(REPLAYS_KEY, JSON.stringify(kept));
      else store.removeItem(REPLAYS_KEY);
    }
  } catch {
    // storage blocked or full: replays of rebuilt trails then show the "older layout" note when played
  }
}

/** The menu notice has been shown and dismissed. */
export function clearRebuildNotice(p: PlayerProfile): void {
  delete p.rebuildNotice;
}

/** Plain words for the notice (one line, no jargon). */
export const REBUILD_NOTICE_TITLE = 'The trails have been rebuilt';
export const REBUILD_NOTICE_TEXT = 'Speed now comes from the hill. Best times, medals and ghosts are reset; your credits, bikes and tasks are kept.';
/** The notice after the singletrack rebuild (epoch 3), shown only to players with records on those trails. */
export const SINGLETRACK_NOTICE_TITLE = 'Four trails are now real singletrack';
export const SINGLETRACK_NOTICE_TEXT = 'Slate Works, Mossback, Whiteout and First Light are narrow, rocky and rooty. Their best times and medals are reset; everything else is kept.';

import { BIKES, getBikeById } from './bikes';
import { BikeUpgrades, GameSettings, LiveryConfig, PlayerProfile, SavedReplay } from '../types';
import { cleanDifficulty } from '../physics/Difficulty';
import { cleanLevelRecords } from './levelRecords';
import { DATA_EPOCH, epochOf, LEGACY_PROFILE_KEY, migrateProfile, migrateSideStores, needsMigration, PROFILE_KEY, REPLAYS_KEY, StorageLike } from './migration';

export const DEFAULT_SETTINGS: GameSettings = {
  cameraMode: 'first_person',
  postFx: true,
  ghost: true,
  steeringSensitivity: 1.0,
  tiltSteering: false,
  touchControls: 'auto',
  fov: 88,
  shadows: true,
  volume: 0.7,
  musicVolume: 0.5,
  soundtrack: 'auto',
  units: 'kmh',
  showKeyHints: true,
};

export function createDefaultProfile(): PlayerProfile {
  const upgrades: Record<string, BikeUpgrades> = {};
  const liveries: Record<string, LiveryConfig> = {};
  for (const bike of BIKES) {
    upgrades[bike.id] = { fork: 1, shock: 1, tires: 1, brakes: 1 };
    liveries[bike.id] = { ...bike.defaultLivery };
  }
  return {
    mudCoins: 250,
    selectedBikeId: 'camber_ht',
    unlockedBikes: ['camber_ht'],
    upgrades,
    liveries,
    completedChallenges: {},
    bestTimes: {},
    bestScores: {},
    bestSplits: {},
    collectedTags: {},
    settings: { ...DEFAULT_SETTINGS },
    dataEpoch: DATA_EPOCH,
  };
}

/**
 * Load the profile. The first load after the realism overhaul migrates saved data once (see
 * src/data/migration.ts) and saves the result, so the migration never runs twice.
 */
export function loadProfile(storage?: StorageLike): PlayerProfile {
  let migrated = false;
  let fromEpoch = 1;
  let profile: PlayerProfile;
  let store: StorageLike | null = null;
  try {
    store = storage ?? localStorage;
    profile = readProfile(store, (from) => {
      migrated = true;
      fromEpoch = from;
    });
  } catch {
    profile = createDefaultProfile();
  }
  if (migrated && store) {
    migrateSideStores(store, fromEpoch);
    try {
      store.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // storage full or blocked: the migration runs again next time (it is idempotent)
    }
  }
  return profile;
}

function readProfile(store: StorageLike, onMigrate: (fromEpoch: number) => void): PlayerProfile {
  try {
    const raw = store.getItem(PROFILE_KEY);
    if (!raw) {
      // The trails were rebuilt from scratch: old times and tasks no longer apply, but credits,
      // bikes, upgrades and liveries carry over.
      const def = createDefaultProfile();
      try {
        const old = JSON.parse(store.getItem(LEGACY_PROFILE_KEY) ?? 'null') as Partial<PlayerProfile> | null;
        if (old && typeof old === 'object') {
          def.mudCoins = Math.max(def.mudCoins, old.mudCoins ?? 0);
          if (old.unlockedBikes?.length) def.unlockedBikes = old.unlockedBikes.filter((id) => BIKES.some((b) => b.id === id));
          if (!def.unlockedBikes.length) def.unlockedBikes = [BIKES[0].id];
          if (old.selectedBikeId && def.unlockedBikes.includes(old.selectedBikeId)) def.selectedBikeId = old.selectedBikeId;
          def.upgrades = { ...def.upgrades, ...(old.upgrades ?? {}) };
          // Bikes were redesigned, so liveries reset to the new defaults.
          // A returning player from before the overhaul: same migration, same notice.
          onMigrate(1);
          return migrateProfile(def, createDefaultProfile(), 1);
        }
      } catch {
        // ignore unreadable legacy data
      }
      return def;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const def = createDefaultProfile();
    const merged: PlayerProfile = {
      ...def,
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
      liveries: { ...def.liveries, ...(parsed.liveries ?? {}) },
      completedChallenges: parsed.completedChallenges ?? {},
      bestTimes: parsed.bestTimes ?? {},
      bestScores: parsed.bestScores ?? {},
      bestSplits: parsed.bestSplits ?? {},
      collectedTags: parsed.collectedTags ?? {},
      unlockedBikes: parsed.unlockedBikes?.length ? parsed.unlockedBikes : ['camber_ht'],
    };
    // Rider levels: an unreadable level is Easy; records at the harder levels are validated.
    if (merged.settings.difficulty !== undefined) merged.settings.difficulty = cleanDifficulty(merged.settings.difficulty);
    const levelRecords = cleanLevelRecords(parsed.levelRecords);
    if (levelRecords) merged.levelRecords = levelRecords;
    else delete merged.levelRecords;
    if (!merged.unlockedBikes.includes(merged.selectedBikeId)) {
      merged.selectedBikeId = merged.unlockedBikes[0];
    }
    if (needsMigration(parsed)) {
      const from = epochOf(parsed);
      onMigrate(from);
      return migrateProfile(merged, def, from);
    }
    return merged;
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota issues
  }
}

export function getBikeUpgrades(profile: PlayerProfile, bikeId: string): BikeUpgrades {
  return profile.upgrades[bikeId] ?? { fork: 1, shock: 1, tires: 1, brakes: 1 };
}

export function getBikeLivery(profile: PlayerProfile, bikeId: string): LiveryConfig {
  return profile.liveries[bikeId] ?? { ...getBikeById(bikeId).defaultLivery };
}

export function loadReplays(): SavedReplay[] {
  try {
    const raw = localStorage.getItem(REPLAYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReplay(replay: SavedReplay): SavedReplay[] {
  const existing = loadReplays().filter((r) => r.id !== replay.id);
  const next = [replay, ...existing].slice(0, 4);
  try {
    localStorage.setItem(REPLAYS_KEY, JSON.stringify(next));
  } catch {
    // If localStorage is tight, keep only the 3 most recent replays
    const fewer = next.slice(0, 2);
    try {
      localStorage.setItem(REPLAYS_KEY, JSON.stringify(fewer));
      return fewer;
    } catch {
      return existing;
    }
  }
  return next;
}

export function deleteReplay(id: string): SavedReplay[] {
  const next = loadReplays().filter((r) => r.id !== id);
  try {
    localStorage.setItem(REPLAYS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

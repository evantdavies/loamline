/**
 * Received ghost links ("rivals"), kept in localStorage as their link codes.
 *
 * Caps: five per trail and thirty overall; the oldest received is dropped first. Everything read
 * back is validated (it is untrusted: another tab, an extension or the player may have edited it),
 * and a full storage only ever costs rivals, never the player's profile or own ghosts.
 * Pure apart from localStorage: no DOM, no three.js.
 */
import { sanitizeName } from './names';

const KEY = 'loamline_rivals_v1';
export const RIVALS_PER_TRAIL = 5;
export const RIVALS_TOTAL = 30;
const MAX_CODE = 60000;
const CODE_CHARS = /^[A-Za-z0-9_-]+$/;

export interface RivalEntry {
  /** Stable id derived from the code (the same link twice is one rival). */
  id: string;
  zoneId: string;
  name: string;
  time: number;
  bikeId: string;
  /** When the run was ridden (ms, day precision). */
  date: number;
  /** When it was received (ms). */
  added: number;
  code: string;
  /** Riding condition the run was set in (absent = standard). Only raced in that condition. */
  cond?: string;
  /** Rider level the run was set at (absent = Easy). Only raced at that level. */
  level?: 'normal' | 'expert';
}

interface Store {
  list: RivalEntry[];
  /** Selected rival id per trail. */
  sel: Record<string, string>;
}

/** Rivals that did not fit in storage stay usable for this session. */
let memoryOnly: Store | null = null;

export function rivalId(code: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < code.length; i++) {
    const c = code.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
  }
  return 'r' + h1.toString(36) + h2.toString(36);
}

function validEntry(v: unknown): RivalEntry | null {
  if (!v || typeof v !== 'object') return null;
  const e = v as Partial<RivalEntry>;
  if (typeof e.code !== 'string' || e.code.length > MAX_CODE || !CODE_CHARS.test(e.code)) return null;
  if (typeof e.zoneId !== 'string' || e.zoneId.length > 1100 || !/^[\x21-\x7e]+$/.test(e.zoneId)) return null;
  const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
  const time = num(e.time);
  if (time === null || time <= 0 || time > 3600) return null;
  return {
    id: rivalId(e.code),
    zoneId: e.zoneId,
    name: sanitizeName(e.name) || 'Rider',
    time,
    bikeId: typeof e.bikeId === 'string' ? e.bikeId.slice(0, 32) : '',
    date: num(e.date) ?? 0,
    added: num(e.added) ?? 0,
    code: e.code,
    ...(typeof e.cond === 'string' && /^1[0-2][0-2][0-7][0-2][0-2]$/.test(e.cond) && e.cond !== '100000' ? { cond: e.cond } : {}),
    ...(e.level === 'normal' || e.level === 'expert' ? { level: e.level } : {}),
  };
}

function read(): Store {
  if (memoryOnly) return { list: memoryOnly.list.slice(), sel: { ...memoryOnly.sel } };
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    raw = null;
  }
  const out: Store = { list: [], sel: {} };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as { list?: unknown; sel?: unknown };
  const seen = new Set<string>();
  if (Array.isArray(r.list)) {
    for (const v of r.list.slice(0, RIVALS_TOTAL * 2)) {
      const e = validEntry(v);
      if (e && !seen.has(e.id)) {
        seen.add(e.id);
        out.list.push(e);
      }
    }
  }
  if (r.sel && typeof r.sel === 'object') {
    for (const [z, id] of Object.entries(r.sel as Record<string, unknown>)) {
      if (typeof id === 'string' && seen.has(id)) out.sel[z] = id;
    }
  }
  enforceCaps(out);
  return out;
}

function enforceCaps(s: Store): void {
  s.list.sort((a, b) => b.added - a.added);
  const perZone = new Map<string, number>();
  s.list = s.list.filter((e) => {
    const n = (perZone.get(e.zoneId) ?? 0) + 1;
    perZone.set(e.zoneId, n);
    return n <= RIVALS_PER_TRAIL;
  });
  s.list = s.list.slice(0, RIVALS_TOTAL);
  const ids = new Set(s.list.map((e) => e.id));
  for (const z of Object.keys(s.sel)) if (!ids.has(s.sel[z])) delete s.sel[z];
}

/**
 * Save, dropping the oldest rivals (never `keepId`) until it fits. Returns false when the store
 * could not be saved with `keepId` in it: everything then lives in memory for this visit.
 */
function write(s: Store, keepId?: string): boolean {
  enforceCaps(s);
  const work: Store = { list: s.list.slice(), sel: { ...s.sel } };
  for (;;) {
    try {
      localStorage.setItem(KEY, JSON.stringify(work));
      memoryOnly = null;
      return true;
    } catch {
      let drop = -1;
      for (let i = work.list.length - 1; i >= 0; i--) {
        if (work.list[i].id !== keepId) {
          drop = i;
          break;
        }
      }
      if (drop < 0) break;
      work.list.splice(drop, 1); // oldest first (sorted newest first)
      enforceCaps(work);
    }
  }
  memoryOnly = { list: s.list.slice(), sel: { ...s.sel } };
  return false;
}

export function listRivals(zoneId?: string): RivalEntry[] {
  const all = read().list;
  return zoneId ? all.filter((e) => e.zoneId === zoneId) : all;
}

export function getRival(id: string): RivalEntry | null {
  return read().list.find((e) => e.id === id) ?? null;
}

/** Add (or refresh) a rival; it becomes the selected rival on its trail. */
export function addRival(e: Omit<RivalEntry, 'id' | 'added'>, select = true): { entry: RivalEntry; stored: boolean } {
  const s = read();
  const entry: RivalEntry = { ...e, name: sanitizeName(e.name) || 'Rider', id: rivalId(e.code), added: Date.now() };
  s.list = [entry, ...s.list.filter((x) => x.id !== entry.id)];
  if (select) s.sel[entry.zoneId] = entry.id;
  const stored = write(s, entry.id);
  return { entry, stored };
}

export function removeRival(id: string): void {
  const s = read();
  s.list = s.list.filter((e) => e.id !== id);
  write(s);
}

export function selectRival(zoneId: string, id: string | null): void {
  const s = read();
  if (id && s.list.some((e) => e.id === id && e.zoneId === zoneId)) s.sel[zoneId] = id;
  else delete s.sel[zoneId];
  write(s);
}

export function selectedRival(zoneId: string): RivalEntry | null {
  const s = read();
  const id = s.sel[zoneId];
  return id ? (s.list.find((e) => e.id === id) ?? null) : null;
}

/**
 * Storage is full elsewhere (own ghost, profile): drop the oldest rival to make room.
 * Returns false when there was nothing left to drop.
 */
export function freeRivalSpace(): boolean {
  let s: Store;
  try {
    s = read();
  } catch {
    return false;
  }
  if (!s.list.length) {
    try {
      if (localStorage.getItem(KEY) === null) return false;
      localStorage.removeItem(KEY);
      return true;
    } catch {
      return false;
    }
  }
  s.list.pop();
  return write(s) || true;
}

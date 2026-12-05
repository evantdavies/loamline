// World boards: storage. One SQLite file (node:sqlite, WAL), one row per player per board holding
// that player's best verified time on it. Everything here is synchronous and fast (indexed lookups);
// the slow part, verification, runs in a worker (leaderboard-queue.mjs).
//
// A player is the sha-256 of their random id plus the name they chose. Nothing else about anyone is
// stored: no addresses, no user agents, no request logs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA_VERSION = 1;
const DAY_MS = 86_400_000;
const DAILY_ZONE_RE = /^gen:\d{1,3}\.d(\d{8})$/;

/** The trail of the day's date as YYYYMMDD, or 0 for any other trail. */
export function zoneDay(zoneId) {
  const m = DAILY_ZONE_RE.exec(zoneId);
  return m ? Number(m[1]) : 0;
}

/** UTC YYYYMMDD of a time. */
export function ymdOf(ms) {
  const d = new Date(ms);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/** UTC YYYY-MM-DD of a time. */
export function isoDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Sort order of a board, fastest first; ties go to the entry set earlier (then the id, to be total). */
const ORDER = 'time_cs ASC, created ASC, id ASC';
/** Entries strictly ahead of (t, c, i) in that order. */
const AHEAD = '(time_cs < ? OR (time_cs = ? AND (created < ? OR (created = ? AND id < ?))))';

/**
 * Opens (creating it and its folder if needed) the board database.
 * @param {string} file
 */
export function openStore(file) {
  const abs = path.resolve(file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const db = new DatabaseSync(abs);
  db.exec('PRAGMA journal_mode = WAL');
  // WAL + NORMAL survives a process crash; a power cut can lose the last commits, which is fine for
  // a leaderboard and saves an fsync per submit on a small shared disk.
  db.exec('PRAGMA synchronous = NORMAL');
  db.exec('PRAGMA busy_timeout = 2000');
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS entries (
      id          TEXT PRIMARY KEY,
      board       TEXT NOT NULL,
      season      INTEGER NOT NULL,
      zone        TEXT NOT NULL,
      sig         TEXT NOT NULL,
      cond        TEXT NOT NULL,
      level       TEXT NOT NULL,
      zone_day    INTEGER NOT NULL DEFAULT 0,
      player_hash TEXT NOT NULL,
      name        TEXT NOT NULL,
      time_cs     INTEGER NOT NULL,
      bike        TEXT NOT NULL,
      livery      TEXT,
      created     INTEGER NOT NULL,
      ghost       TEXT,
      UNIQUE (board, player_hash)
    );
    CREATE INDEX IF NOT EXISTS entries_rank ON entries (board, time_cs, created, id);
    CREATE INDEX IF NOT EXISTS entries_records ON entries (season, level, zone_day);
    CREATE INDEX IF NOT EXISTS entries_created ON entries (created);
  `);
  const have = db.prepare('SELECT v FROM meta WHERE k = ?').get('schema');
  if (!have) db.prepare('INSERT INTO meta (k, v) VALUES (?, ?)').run('schema', String(SCHEMA_VERSION));
  else if (Number(have.v) > SCHEMA_VERSION) {
    db.close();
    throw new Error(`the board database was written by a newer server (schema ${have.v})`);
  }

  const q = {
    mine: db.prepare('SELECT id, time_cs, created FROM entries WHERE board = ? AND player_hash = ?'),
    insert: db.prepare(`INSERT INTO entries
      (id, board, season, zone, sig, cond, level, zone_day, player_hash, name, time_cs, bike, livery, created, ghost)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    improve: db.prepare('UPDATE entries SET name = ?, time_cs = ?, bike = ?, livery = ?, created = ?, ghost = ? WHERE id = ?'),
    rename: db.prepare('UPDATE entries SET name = ? WHERE id = ?'),
    total: db.prepare('SELECT COUNT(*) AS n FROM entries WHERE board = ?'),
    ahead: db.prepare(`SELECT COUNT(*) AS n FROM entries WHERE board = ? AND ${AHEAD}`),
    top: db.prepare(`SELECT id, name, time_cs, bike, created FROM entries WHERE board = ? ORDER BY ${ORDER} LIMIT ?`),
    // Best entry of every board of a season and level; daily boards only from `minDay` on.
    records: db.prepare(`
      SELECT zone, sig, cond, time_cs, name, id FROM (
        SELECT zone, sig, cond, time_cs, name, id,
               ROW_NUMBER() OVER (PARTITION BY board ORDER BY ${ORDER}) AS rn
        FROM entries WHERE season = ? AND level = ? AND (zone_day = 0 OR zone_day >= ?)
      ) WHERE rn = 1 ORDER BY zone, sig, cond`),
    ghost: db.prepare('SELECT ghost FROM entries WHERE id = ?'),
    levelOf: db.prepare('SELECT level FROM entries WHERE id = ?'),
    remove: db.prepare('DELETE FROM entries WHERE id = ?'),
    recent: db.prepare(`SELECT id, board, zone, level, name, time_cs, bike, created, player_hash
      FROM entries ORDER BY created DESC, id DESC LIMIT ?`),
  };

  let closed = false;
  const live = () => {
    if (closed) throw new Error('board database is closed');
  };
  const rankOf = (board, row) => q.ahead.get(board, row.time_cs, row.time_cs, row.created, row.created, row.id).n + 1;

  return {
    /**
     * Records a verified run. The player's entry on the board keeps only their best time; the name
     * is refreshed on every accepted run.
     */
    submit(e) {
      live();
      db.exec('BEGIN IMMEDIATE');
      try {
        const prev = q.mine.get(e.board, e.playerHash);
        let id;
        let row;
        let personalBest;
        if (!prev) {
          id = crypto.randomBytes(8).toString('hex');
          q.insert.run(id, e.board, e.season, e.zone, e.sig, e.cond, e.level, zoneDay(e.zone), e.playerHash, e.name,
            e.timeCs, e.bike, e.livery, e.now, e.ghost);
          row = { id, time_cs: e.timeCs, created: e.now };
          personalBest = true;
        } else if (e.timeCs < prev.time_cs) {
          id = prev.id;
          q.improve.run(e.name, e.timeCs, e.bike, e.livery, e.now, e.ghost, id);
          row = { id, time_cs: e.timeCs, created: e.now };
          personalBest = true;
        } else {
          id = prev.id;
          q.rename.run(e.name, id);
          row = prev;
          personalBest = false;
        }
        const out = {
          entryId: id,
          personalBest,
          previousCs: prev ? prev.time_cs : null,
          rank: rankOf(e.board, row),
          total: q.total.get(e.board).n,
        };
        db.exec('COMMIT');
        return out;
      } catch (err) {
        try {
          db.exec('ROLLBACK');
        } catch {
          /* already rolled back */
        }
        throw err;
      }
    },

    /** The top `n` of a board, its size, and where `playerHash` (if given) stands on it. */
    board(board, n, playerHash) {
      live();
      const rows = q.top.all(board, n);
      const entries = rows.map((r, i) => ({ rank: i + 1, id: r.id, name: r.name, timeCs: r.time_cs, bikeId: r.bike, day: isoDay(r.created) }));
      let you = null;
      if (playerHash) {
        const mine = q.mine.get(board, playerHash);
        if (mine) you = { rank: rankOf(board, mine), id: mine.id, timeCs: mine.time_cs };
      }
      return { total: q.total.get(board).n, entries, you };
    },

    /** Best entry of every board of `season` at `level`; trails of the day only from `minDay` (YYYYMMDD). */
    records(season, level, minDay) {
      live();
      return q.records.all(season, level, minDay).map((r) => ({ zone: r.zone, sig: r.sig, cond: r.cond, timeCs: r.time_cs, name: r.name, id: r.id }));
    },

    /** The stored ghost code of an entry, or null. */
    ghost(id) {
      live();
      return q.ghost.get(id)?.ghost ?? null;
    },

    /** Deletes an entry. Returns its level (for cache invalidation), or null if there was none. */
    remove(id) {
      live();
      const row = q.levelOf.get(id);
      if (!row) return null;
      q.remove.run(id);
      return row.level;
    },

    /** Newest entries first, for review. */
    recent(n) {
      live();
      return q.recent.all(n).map((r) => ({
        id: r.id,
        board: r.board,
        zone: r.zone,
        level: r.level,
        name: r.name,
        timeCs: r.time_cs,
        bikeId: r.bike,
        at: new Date(r.created).toISOString(),
        // Enough to spot one player across entries; the full hash stays private.
        player: r.player_hash.slice(0, 12),
      }));
    },

    close() {
      if (closed) return;
      closed = true;
      db.close();
    },
  };
}

export { DAY_MS };

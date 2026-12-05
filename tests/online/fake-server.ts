/**
 * A stand-in for the world-board API (COMMON contract; the real one is in relay/), for
 * tests/online/e2e.mjs. It reads the proof's header for the board and the time, but does not
 * re-run the physics: every well-formed proof with the right rules hash is "verified". Ghosts are
 * synthetic (a rider rolling down the trail's centreline at an even pace, timed to the entry), so
 * Race has something real to load. Bundled with esbuild by the e2e test and started in-process.
 */
import http from 'node:http';
import { getBikeById } from '../../src/data/bikes';
import { encodeRun, type SharedRun } from '../../src/share/codec';
import { STRIDE } from '../../src/share/frames';
import { decodeProof } from '../../src/verify/proof';
import { nameAllowed, sanitizeName } from '../../src/verify/names';
import { boardKey, isBoardLevel, trailBoardReason, type BoardLevel } from '../../src/verify/rules';
import { getZoneDesign } from '../../src/world/Zones';
import type { ZoneId } from '../../src/types';

export interface Entry {
  id: string;
  board: string;
  zone: string;
  sig: string;
  cond: string;
  level: BoardLevel;
  player: string;
  name: string;
  timeCs: number;
  bikeId: string;
  day: string;
  at: number;
  livery: string | null;
}

export interface FakeServer {
  url: string;
  entries: Entry[];
  /** Every request as "METHOD path". */
  log: string[];
  submits: { name: string; player: string; livery: string | null; bytes: number; status: number }[];
  setRules(r: string): void;
  close(): Promise<void>;
}

const trails = new Map<string, ReturnType<ReturnType<typeof getZoneDesign>['build']>>();
function trailOf(zone: string) {
  let t = trails.get(zone);
  if (!t) {
    t = getZoneDesign(zone as ZoneId).build();
    trails.set(zone, t);
  }
  return t;
}

export function sigOf(zone: string): string {
  return String(trailOf(zone).signature());
}

/** A ghost rolling down the centreline from the gate to the finish in `timeCs`. */
async function ghostCode(e: Entry): Promise<string> {
  const trail = trailOf(e.zone);
  const hz = 10;
  const secs = e.timeCs / 100;
  const s0 = 11;
  const s1 = trail.length - 8;
  const f: number[] = [];
  for (let k = 0; k / hz <= secs + 1e-9; k++) {
    const s = s0 + ((s1 - s0) * (k / hz)) / secs;
    const p = trail.poseAt(Math.min(s, s1));
    f.push(p.x, p.y + 0.02, p.z, p.yaw, 0, 0, 1);
  }
  if (f.length / STRIDE < 2) f.push(...f.slice(0, STRIDE));
  const bike = getBikeById(e.bikeId);
  const run: SharedRun = {
    zoneId: e.zone as ZoneId,
    sig: e.sig,
    time: e.timeCs / 100,
    score: 1000,
    name: e.name,
    bikeId: bike.id,
    upgrades: { fork: 1, shock: 1, tires: 1, brakes: 1 },
    livery: { ...bike.defaultLivery },
    date: e.at,
    hz,
    f,
    cond: e.cond,
    ...(e.level !== 'easy' ? { level: e.level } : {}),
  };
  return encodeRun(run);
}

function rankOf(all: Entry[], e: Entry): number {
  // Ties go to the earlier entry.
  return 1 + all.filter((x) => x.board === e.board && x !== e && (x.timeCs < e.timeCs || (x.timeCs === e.timeCs && x.at < e.at))).length;
}

export async function startFakeServer(opts: { port: number; host?: string; rules: string; seed?: { zone: string; level: BoardLevel; name: string; timeCs: number }[] }): Promise<FakeServer> {
  let rules = opts.rules;
  let nextId = 1;
  const entries: Entry[] = [];
  const log: string[] = [];
  const submits: FakeServer['submits'] = [];
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

  for (const s of opts.seed ?? []) {
    const sig = sigOf(s.zone);
    const at = Date.now() - 86_400_000 * (2 + entries.length);
    entries.push({ id: `seed${nextId++}`, board: boardKey(s.zone, sig, '100000', s.level), zone: s.zone, sig, cond: '100000', level: s.level, player: `seed${entries.length}`, name: s.name, timeCs: s.timeCs, bikeId: 'enduro_170', day: day(at), at, livery: null });
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://fake');
    log.push(`${req.method} ${url.pathname}`);
    const origin = req.headers.origin;
    const cors: Record<string, string> = origin
      ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, x-lb-player, x-lb-name, x-lb-livery', 'access-control-max-age': '600', vary: 'Origin' }
      : {};
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors });
      res.end(JSON.stringify(body));
    };
    const fail = (status: number, code: string, reason: string) => send(status, { ok: false, code, reason });
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors).end();
      return;
    }
    try {
      if (req.method === 'GET' && url.pathname === '/api/lb/info') return send(200, { ok: true, rules, season: 1, accepting: true });

      if (req.method === 'POST' && url.pathname === '/api/lb/submit') {
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const c of req) {
          size += (c as Buffer).length;
          if (size > 2 * 1024 * 1024) return fail(400, 'bad', 'Too large.');
          chunks.push(c as Buffer);
        }
        const bytes = new Uint8Array(Buffer.concat(chunks));
        const player = String(req.headers['x-lb-player'] ?? '');
        const livery = typeof req.headers['x-lb-livery'] === 'string' ? req.headers['x-lb-livery'] : null;
        let name = '';
        try {
          name = sanitizeName(decodeURIComponent(String(req.headers['x-lb-name'] ?? '')));
        } catch {
          name = '';
        }
        const record = (status: number) => submits.push({ name, player, livery, bytes: bytes.length, status });
        if (!/^[0-9a-f]{32}$/.test(player)) return record(400), fail(400, 'bad', 'Missing player id.');
        if (!name || !nameAllowed(name)) return record(422), fail(422, 'name', 'That name is not allowed on the world boards.');
        if (livery !== null && !/^[0-9a-f]{26}$/.test(livery)) return record(400), fail(400, 'bad', 'Bad livery.');
        const proof = await decodeProof(bytes);
        if (!proof) return record(422), fail(422, 'invalid', 'The proof could not be read.');
        const m = proof.meta;
        if (m.rules !== rules) return record(409), fail(409, 'rules', 'Update the game to post to the world board.');
        const why = trailBoardReason(m.zoneId, m.cond);
        if (why) return record(422), fail(422, 'ineligible', why);
        if (!isBoardLevel(m.level)) return record(422), fail(422, 'invalid', 'Bad level.');
        const timeCs = Math.round(((m.finishStep - m.goStep) * 100) / 120);
        const board = boardKey(m.zoneId, m.sig, m.cond, m.level);
        const prev = entries.find((x) => x.board === board && x.player === player);
        let personalBest = true;
        let previousCs: number | null = null;
        let entry: Entry;
        if (prev) {
          previousCs = prev.timeCs;
          prev.name = name; // the name is updated on every accepted submit
          if (timeCs < prev.timeCs) {
            prev.timeCs = timeCs;
            prev.at = Date.now();
            prev.day = day(prev.at);
            prev.bikeId = m.bikeId;
            prev.livery = livery;
          } else personalBest = false;
          entry = prev;
        } else {
          entry = { id: `e${nextId++}`, board, zone: m.zoneId, sig: m.sig, cond: m.cond, level: m.level, player, name, timeCs, bikeId: m.bikeId, day: day(Date.now()), at: Date.now(), livery };
          entries.push(entry);
        }
        record(200);
        const total = entries.filter((x) => x.board === board).length;
        return send(200, { ok: true, board, timeCs, rank: rankOf(entries, entry), total, personalBest, previousCs: personalBest ? previousCs : entry.timeCs, entryId: entry.id });
      }

      if (req.method === 'GET' && url.pathname === '/api/lb/board') {
        const q = url.searchParams;
        const level = q.get('level');
        if (!isBoardLevel(level)) return fail(400, 'bad', 'Bad level.');
        const board = boardKey(q.get('zone') ?? '', q.get('sig') ?? '', q.get('cond') ?? '', level);
        const n = Math.max(1, Math.min(100, Number(q.get('n')) || 20));
        const on = entries.filter((x) => x.board === board).sort((a, b) => a.timeCs - b.timeCs || a.at - b.at);
        const list = on.map((e, i) => ({ rank: i + 1, id: e.id, name: e.name, timeCs: e.timeCs, bikeId: e.bikeId, day: e.day }));
        const me = on.findIndex((e) => e.player === q.get('player'));
        return send(200, { ok: true, board, total: on.length, entries: list.slice(0, n), you: me >= 0 ? { rank: me + 1, id: on[me].id, timeCs: on[me].timeCs } : null });
      }

      if (req.method === 'GET' && url.pathname === '/api/lb/records') {
        const level = url.searchParams.get('level');
        if (!isBoardLevel(level)) return fail(400, 'bad', 'Bad level.');
        const best = new Map<string, Entry>();
        for (const e of entries) {
          if (e.level !== level) continue;
          const b = best.get(e.board);
          if (!b || e.timeCs < b.timeCs || (e.timeCs === b.timeCs && e.at < b.at)) best.set(e.board, e);
        }
        return send(200, { ok: true, records: Array.from(best.values()).map((e) => ({ zone: e.zone, sig: e.sig, cond: e.cond, timeCs: e.timeCs, name: e.name, id: e.id })) });
      }

      const g = /^\/api\/lb\/ghost\/([A-Za-z0-9_-]{1,64})$/.exec(url.pathname);
      if (req.method === 'GET' && g) {
        const e = entries.find((x) => x.id === g[1]);
        if (!e) return fail(404, 'bad', 'No such entry.');
        return send(200, { ok: true, code: await ghostCode(e) });
      }
      res.writeHead(404, { 'content-type': 'text/plain', ...cors }).end('not found\n');
    } catch (err) {
      console.error('fake server', err);
      fail(500, 'bad', 'Fake server error.');
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port, opts.host ?? '127.0.0.1', () => resolve());
  });
  return {
    url: `http://${opts.host ?? '127.0.0.1'}:${opts.port}`,
    entries,
    log,
    submits,
    setRules: (r) => {
      rules = r;
    },
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

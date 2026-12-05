// World boards: the HTTP API under /api/lb/, served by the relay process when LEADERBOARD_DB is set.
// Every time on a board is the server's own: the client sends a proof (its inputs and physics
// snapshots), a worker re-runs the physics (leaderboard-queue.mjs, leaderboard-worker.mjs) and the
// result goes into SQLite (leaderboard-store.mjs). See relay/README.md, "World boards", for the API.
//
// Privacy: no addresses are logged or stored. Rate limits key on the caller's address in memory
// only, and forget it once its bucket is full again. A player is a random id (stored as its sha-256)
// and the name they chose.
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openStore, ymdOf, DAY_MS } from './leaderboard-store.mjs';
import { VerifyQueue, cpuSlowdown, keyMaker, memoryLimit } from './leaderboard-queue.mjs';

const MAX_PROOF_BYTES = 2 * 1024 * 1024;
const BODY_TIMEOUT_MS = 30_000;
/** How far past the cap an upload is still read (and thrown away) to answer it cleanly. */
const DRAIN_MAX_BYTES = 8 * 1024 * 1024;
const MAX_QUEUE = 16;
/** Per caller: submits (20 per 10 minutes) and everything else (120 per minute). */
const SUBMIT_BUCKET = { burst: 20, perSec: 20 / 600 };
const READ_BUCKET = { burst: 120, perSec: 2 };
const BUCKET_SWEEP_MS = 60_000;
const MAX_BUCKETS = 200_000;
const RECORDS_TTL_MS = 30_000;
const BOARD_MAX_N = 100;
const RECENT_MAX_N = 500;
/** Proofs whose check timed out or crashed the worker; a second strike is final. */
const MAX_STRIKES = 256;

const LEVELS = new Set(['easy', 'normal', 'expert']);
const PLAYER_RE = /^[0-9a-f]{32}$/;
const LIVERY_RE = /^[0-9a-fA-F]{26}$/;
const ZONE_RE = /^[\x21-\x7e]{1,1024}$/;
const TOKEN_RE = /^[0-9a-z]{1,16}$/;
const ENTRY_ID_RE = /^[0-9a-f]{16}$/;
const PATTERNS = ['solid', 'stripes', 'splatter', 'camo', 'racing'];
const ALLOW_HEADERS = 'content-type, authorization, x-lb-player, x-lb-name, x-lb-livery';

/** What a verifier answer means for the client (status, contract code). */
const VERDICTS = {
  rules: [409, 'rules', 'This game version does not match the server. Reload to update, then it will post.'],
  format: [422, 'invalid', 'This run could not be read.'],
  mismatch: [422, 'invalid', 'This run did not check out on the server.'],
  limits: [422, 'invalid', 'This run is too long for the world board.'],
  trail: [422, 'ineligible', 'This trail has no world board right now.'],
  ineligible: [422, 'ineligible', 'This run is not eligible for the world board.'],
};

class HttpError extends Error {
  constructor(status, code, reason, headers) {
    super(reason);
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

/**
 * Turns the boards on. Resolves once the database is open and the verifier is loaded (in the worker:
 * this thread never imports the bundle, which replaces Math functions where it is loaded); rejects
 * (and leaves nothing running) if either fails.
 * @param {{
 *   dbPath: string, verifierPath: string, adminToken?: string,
 *   clientIp: (req: import('node:http').IncomingMessage) => string,
 *   originAllowed: (req: import('node:http').IncomingMessage) => boolean,
 *   showForwarding?: boolean, timeoutMs?: number, heapMb?: number, worldCache?: number, log?: (s: string) => void,
 * }} o
 */
export async function startLeaderboard(o) {
  const log = o.log ?? ((s) => console.log(s));
  const verifierUrl = pathToFileURL(path.resolve(o.verifierPath)).href;
  const store = openStore(o.dbPath);
  // Defaults that fit the container: a half-CPU plan gets twice the time per proof, and a small
  // memory limit keeps one built trail instead of two (each cached trail and its build cost
  // 40-90 MB of a process that peaks near 440 MB with two on this machine).
  const slowdown = cpuSlowdown();
  const memLimit = memoryLimit();
  const queue = new VerifyQueue({
    verifierUrl,
    timeoutMs: o.timeoutMs || Math.round(20_000 * slowdown),
    maxQueue: MAX_QUEUE,
    heapMb: o.heapMb || 256,
    worldCache: o.worldCache || (memLimit !== null && memLimit < 1.5 * 2 ** 30 ? 1 : 2),
    log,
  });
  let bundle;
  try {
    bundle = await queue.start();
  } catch (err) {
    await queue.close();
    store.close();
    throw err;
  }
  const RULES = bundle.rules;
  const SEASON = bundle.season;
  const boardKey = keyMaker(bundle.keyTemplate);

  // ---- rate limits (memory only) ----------------------------------------------------------------
  /** caller key -> { submit: {tokens, at}, read: {tokens, at} } */
  const buckets = new Map();
  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets) {
      if (full(b.submit, SUBMIT_BUCKET, now) && full(b.read, READ_BUCKET, now)) buckets.delete(k);
    }
  }, BUCKET_SWEEP_MS);
  sweeper.unref();

  function full(b, spec, now) {
    return !b || b.tokens + ((now - b.at) / 1000) * spec.perSec >= spec.burst;
  }

  /** Takes one token from the caller's `kind` bucket, or throws a 429. */
  function spend(req, kind) {
    const spec = kind === 'submit' ? SUBMIT_BUCKET : READ_BUCKET;
    const key = rateKey(o.clientIp(req));
    const now = Date.now();
    let b = buckets.get(key);
    if (!b) {
      // A flood of distinct addresses must not grow memory without bound; starting over only
      // forgives the callers that were being limited.
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
      b = { submit: null, read: null };
      buckets.set(key, b);
    }
    let t = b[kind];
    if (!t) t = b[kind] = { tokens: spec.burst, at: now };
    t.tokens = Math.min(spec.burst, t.tokens + ((now - t.at) / 1000) * spec.perSec);
    t.at = now;
    if (t.tokens < 1) {
      const wait = Math.ceil((1 - t.tokens) / spec.perSec);
      throw new HttpError(429, 'rate', 'Too many requests. Try again in a little while.', { 'retry-after': String(wait) });
    }
    t.tokens -= 1;
  }

  // ---- records cache ---------------------------------------------------------------------------
  /** level -> { at, body } */
  const recordsCache = new Map();
  const touched = (level) => recordsCache.delete(level);

  // ---- strikes: proofs that timed out or crashed the checker ------------------------------------
  const strikes = new Map();
  function strike(hash) {
    if (strikes.has(hash)) return true;
    strikes.set(hash, 1);
    if (strikes.size > MAX_STRIKES) strikes.delete(strikes.keys().next().value);
    return false;
  }

  // ---- admin -------------------------------------------------------------------------------------
  const adminDigest = o.adminToken ? sha256(`Bearer ${o.adminToken}`) : null;
  function requireAdmin(req) {
    if (!adminDigest) throw new HttpError(404, 'bad', 'Not found.');
    const got = sha256(String(req.headers.authorization ?? ''));
    // Equal-length digests, compared in constant time.
    if (!crypto.timingSafeEqual(Buffer.from(got, 'hex'), Buffer.from(adminDigest, 'hex'))) {
      spend(req, 'submit'); // failed attempts are slow to repeat
      throw new HttpError(401, 'auth', 'Not authorised.');
    }
  }

  // ---- routes ------------------------------------------------------------------------------------
  async function route(req, res, url, cors) {
    const p = url.pathname;
    const m = req.method;
    if (p === '/api/lb/info') {
      only(m, 'GET');
      spend(req, 'read');
      const body = { ok: true, rules: RULES, season: SEASON, accepting: queue.accepting };
      if (o.showForwarding) Object.assign(body, { forwardedFor: req.headers['x-forwarded-for'] ?? null, countedAs: o.clientIp(req) });
      return send(res, 200, body, cors);
    }
    if (p === '/api/lb/submit') {
      only(m, 'POST');
      return submit(req, res, cors);
    }
    if (p === '/api/lb/board') {
      only(m, 'GET');
      spend(req, 'read');
      const zone = param(url, 'zone', ZONE_RE);
      const sig = param(url, 'sig', TOKEN_RE);
      const cond = param(url, 'cond', TOKEN_RE);
      const level = url.searchParams.get('level') ?? '';
      if (!LEVELS.has(level)) throw new HttpError(400, 'bad', 'level must be easy, normal or expert.');
      const nRaw = url.searchParams.get('n');
      const n = nRaw === null || nRaw === '' ? 20 : Number(nRaw);
      if (!Number.isInteger(n) || n < 1 || n > BOARD_MAX_N) throw new HttpError(400, 'bad', `n must be 1 to ${BOARD_MAX_N}.`);
      const player = String(req.headers['x-lb-player'] ?? url.searchParams.get('player') ?? '');
      if (player && !PLAYER_RE.test(player)) throw new HttpError(400, 'bad', 'player must be 32 lowercase hex characters.');
      const board = boardKey(zone, sig, cond, level);
      const out = store.board(board, n, player ? sha256(player) : null);
      return send(res, 200, { ok: true, board, ...out }, cors);
    }
    if (p === '/api/lb/records') {
      only(m, 'GET');
      spend(req, 'read');
      const level = url.searchParams.get('level') ?? '';
      if (!LEVELS.has(level)) throw new HttpError(400, 'bad', 'level must be easy, normal or expert.');
      const now = Date.now();
      let hit = recordsCache.get(level);
      if (!hit || now - hit.at > RECORDS_TTL_MS) {
        // The trail of the day accepts runs for its date +-1 day, so yesterday's is still live.
        hit = { at: now, body: JSON.stringify({ ok: true, records: store.records(SEASON, level, ymdOf(now - DAY_MS)) }) };
        recordsCache.set(level, hit);
      }
      return sendRaw(res, 200, hit.body, cors);
    }
    let g = /^\/api\/lb\/ghost\/([^/]*)$/.exec(p);
    if (g) {
      only(m, 'GET');
      spend(req, 'read');
      const code = ENTRY_ID_RE.test(g[1]) ? store.ghost(g[1]) : null;
      if (!code) throw new HttpError(404, 'missing', 'That ghost is not on the board any more.');
      return send(res, 200, { ok: true, code }, cors);
    }
    g = /^\/api\/lb\/entry\/([^/]*)$/.exec(p);
    if (g) {
      only(m, 'DELETE');
      requireAdmin(req);
      const level = ENTRY_ID_RE.test(g[1]) ? store.remove(g[1]) : null;
      if (!level) throw new HttpError(404, 'missing', 'No such entry.');
      touched(level);
      log(`[boards] admin removed entry ${g[1]}`);
      return send(res, 200, { ok: true, removed: g[1] }, cors);
    }
    if (p === '/api/lb/admin/recent') {
      only(m, 'GET');
      requireAdmin(req);
      const nRaw = url.searchParams.get('n');
      const n = nRaw === null || nRaw === '' ? 50 : Number(nRaw);
      if (!Number.isInteger(n) || n < 1 || n > RECENT_MAX_N) throw new HttpError(400, 'bad', `n must be 1 to ${RECENT_MAX_N}.`);
      return send(res, 200, { ok: true, entries: store.recent(n) }, cors);
    }
    throw new HttpError(404, 'bad', 'Not found.');
  }

  async function submit(req, res, cors) {
    spend(req, 'submit');
    const player = String(req.headers['x-lb-player'] ?? '');
    if (!PLAYER_RE.test(player)) throw new HttpError(400, 'bad', 'x-lb-player must be 32 lowercase hex characters.');
    let rawName;
    try {
      rawName = decodeURIComponent(String(req.headers['x-lb-name'] ?? ''));
    } catch {
      throw new HttpError(400, 'bad', 'x-lb-name must be URI-encoded.');
    }
    // Cleaned and checked by the worker (sanitizeName, nameAllowed) before it spends any time.
    if (!rawName.trim()) throw new HttpError(422, 'name', 'Choose a rider name to post to the world board.');
    const liveryHex = req.headers['x-lb-livery'];
    if (liveryHex !== undefined && !LIVERY_RE.test(String(liveryHex))) throw new HttpError(400, 'bad', 'x-lb-livery must be 26 hex characters.');
    const livery = liveryHex ? String(liveryHex).toLowerCase() : null;

    const bytes = await readBody(req, MAX_PROOF_BYTES);
    if (bytes.length === 0) throw new HttpError(400, 'bad', 'The request has no proof.');
    const proofHash = crypto.createHash('sha256').update(bytes).digest('hex');
    const now = Date.now();
    const gone = () => res.destroyed || res.writableEnded || req.socket.destroyed;
    const r = await queue.run(
      { bytes, nowMs: now, name: rawName.slice(0, 256), livery: liveryConfig(livery), date: Math.floor(now / DAY_MS) * DAY_MS },
      gone,
    );
    if (r.code === 'gone') return;
    if (!r.ok) {
      if (r.code === 'name') {
        throw new HttpError(422, 'name', r.reason === 'empty' ? 'Choose a rider name to post to the world board.' : 'That rider name is not allowed on the world board. Choose another.');
      }
      if (r.code === 'busy') throw new HttpError(503, 'busy', 'The world board is busy. Your run will post later.', { 'retry-after': '30' });
      // The verifier's own time limit also answers 'limits' (as do proofs over the size limits).
      if (r.code === 'limits' && r.wallMs >= queue.o.timeoutMs) r.code = 'timeout';
      if (r.code === 'timeout' || r.code === 'crash' || r.code === 'error') {
        log(`[boards] proof ${r.code} after ${r.wallMs} ms${r.code === 'error' ? `: ${r.reason}` : ''}`);
        // Once may be the server's fault (a deploy, a slow moment, a checker bug); twice is the
        // proof's. Either way an honest run is never dropped on the first try.
        if (!strike(proofHash)) throw new HttpError(503, 'busy', 'The world board is busy. Your run will post later.', { 'retry-after': '60' });
        throw new HttpError(422, 'invalid', 'This run could not be checked.');
      }
      const [status, code, reason] = VERDICTS[r.code] ?? [422, 'invalid', 'This run did not check out on the server.'];
      log(`[boards] refused (${r.code}): ${r.reason}`);
      throw new HttpError(status, code, r.code === 'rules' ? reason : `${reason} (${r.reason})`);
    }
    if (!LEVELS.has(r.level)) throw new HttpError(422, 'invalid', 'This run did not check out on the server.');
    const board = r.board;
    const saved = store.submit({
      board,
      season: SEASON,
      zone: r.zoneId,
      sig: r.sig,
      cond: r.cond,
      level: r.level,
      playerHash: sha256(player),
      name: r.name,
      timeCs: r.timeCs,
      bike: r.bikeId,
      livery,
      ghost: r.ghost,
      now,
    });
    if (saved.personalBest) touched(r.level);
    log(
      `[boards] ${r.zoneId} ${r.level} ${fmtCs(r.timeCs)} rank ${saved.rank}/${saved.total}${saved.personalBest ? ' (best)' : ''}` +
        ` checked in ${r.wallMs} ms, drift ${r.maxDrift}`,
    );
    return send(res, 200, { ok: true, board, timeCs: r.timeCs, ...saved }, cors);
  }

  // ---- entry point -------------------------------------------------------------------------------
  async function handle(req, res, url) {
    let cors;
    try {
      cors = corsFor(req, o.originAllowed);
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          ...cors,
          'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
          'access-control-allow-headers': ALLOW_HEADERS,
          'access-control-max-age': '600',
        });
        res.end();
        return;
      }
      await route(req, res, url, cors);
    } catch (err) {
      const reply = () => {
        if (err instanceof HttpError) {
          send(res, err.status, { ok: false, code: err.code, reason: err.message }, cors ?? {}, err.headers);
        } else {
          log(`[boards] error: ${err && err.stack ? err.stack : err}`);
          send(res, 500, { ok: false, code: 'busy', reason: 'Something went wrong on the server. Your run will post later.' }, cors ?? {});
        }
      };
      // A submit refused before its body was read (rate, name, player id) still has the upload
      // coming: read it to the end first, or Node hangs up and the client never sees why.
      drainThen(req, reply);
    }
  }

  let closed = false;
  /** Closes the database at once (synchronously, so a SIGTERM never leaves it half written), then the worker. */
  function close() {
    if (closed) return Promise.resolve();
    closed = true;
    clearInterval(sweeper);
    store.close();
    return queue.close();
  }

  return {
    handle,
    close,
    /** Startup summary (no addresses). */
    info: { rules: RULES, season: SEASON, timeoutMs: queue.o.timeoutMs, worldCache: queue.o.worldCache, memLimit },
    queue,
  };
}

// ---- helpers --------------------------------------------------------------------------------------

function sha256(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

function fmtCs(cs) {
  const m = Math.floor(cs / 6000);
  const s = ((cs % 6000) / 100).toFixed(2).padStart(5, '0');
  return `${m}:${s}`;
}

function only(method, want) {
  if (method !== want) throw new HttpError(405, 'bad', `Use ${want}.`, { allow: want });
}

function param(url, key, re) {
  const val = url.searchParams.get(key) ?? '';
  if (!re.test(val)) throw new HttpError(400, 'bad', `${key} is missing or not valid.`);
  return val;
}

/**
 * CORS headers for an allowed page (or none for scripts, which send no Origin); a page from any other
 * site is refused outright, so it can't even make the server do work.
 */
function corsFor(req, originAllowed) {
  const origin = req.headers.origin;
  if (origin === undefined) return {};
  if (!originAllowed(req)) throw new HttpError(403, 'bad', 'This site may not use the world boards.');
  return { 'access-control-allow-origin': origin, vary: 'origin', 'access-control-expose-headers': 'retry-after' };
}

function send(res, status, body, cors, extra) {
  sendRaw(res, status, JSON.stringify(body), cors, extra);
}

function sendRaw(res, status, text, cors, extra) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...cors,
    ...extra,
  });
  res.end(text);
}

/**
 * The request body, at most `cap` bytes, read as it arrives and never buffered beyond the cap. A body
 * a little over the cap is read to its end and thrown away, so the client gets a clean refusal
 * (Node hangs up on a reply sent before its request was read); a much bigger one is cut off.
 */
function readBody(req, cap) {
  const tooBig = () => new HttpError(400, 'bad', 'The run is too big to post.');
  const declared = Number(req.headers['content-length']);
  if (Number.isFinite(declared) && declared > cap + DRAIN_MAX_BYTES) {
    hangUpSoon(req);
    return Promise.reject(tooBig());
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let over = false;
    const timer = setTimeout(() => {
      cleanup();
      hangUpSoon(req);
      reject(new HttpError(400, 'bad', 'The upload took too long.'));
    }, BODY_TIMEOUT_MS);
    const onData = (c) => {
      total += c.length;
      if (!over && total > cap) {
        over = true;
        chunks.length = 0;
      }
      if (!over) chunks.push(c);
      else if (total > cap + DRAIN_MAX_BYTES) {
        cleanup();
        hangUpSoon(req);
        reject(tooBig());
      }
    };
    const onEnd = () => {
      cleanup();
      if (over) reject(tooBig());
      else resolve(Buffer.concat(chunks, total));
    };
    const onError = () => {
      cleanup();
      reject(new HttpError(400, 'bad', 'The upload failed.'));
    };
    function cleanup() {
      clearTimeout(timer);
      req.off('data', onData);
      req.off('end', onEnd);
      req.off('error', onError);
      req.off('aborted', onError);
    }
    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', onError);
    req.on('aborted', onError);
  });
}

/** Calls `then` once the request's body has been read and thrown away (bounded; never buffered). */
function drainThen(req, then) {
  if (req.complete || req.readableEnded || req.lbHangingUp) {
    then();
    return;
  }
  let total = 0;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    req.off('data', onData);
    req.off('end', finish);
    req.off('error', finish);
    req.off('aborted', finish);
    then();
  };
  const onData = (c) => {
    total += c.length;
    if (total > MAX_PROOF_BYTES + DRAIN_MAX_BYTES) {
      hangUpSoon(req);
      finish();
    }
  };
  const timer = setTimeout(() => {
    hangUpSoon(req);
    finish();
  }, BODY_TIMEOUT_MS);
  req.on('data', onData);
  req.on('end', finish);
  req.on('error', finish);
  req.on('aborted', finish);
  req.resume();
}

/** After refusing an upload mid-way: discard what still arrives, and close the connection shortly. */
function hangUpSoon(req) {
  req.lbHangingUp = true;
  req.on('data', () => {});
  req.resume();
  const sock = req.socket;
  const t = setTimeout(() => sock.destroy(), 2000);
  t.unref();
  sock.once('close', () => clearTimeout(t));
}

/** 13 livery bytes as hex (4 x RGB, pattern) -> the codec's LiveryConfig; null -> the bike's own. */
function liveryConfig(hex) {
  if (!hex) return { primaryColor: '', accentColor: '', forkColor: '', rimColor: '', pattern: 'solid' };
  const c = (i) => `#${hex.slice(i * 6, i * 6 + 6)}`;
  const pat = parseInt(hex.slice(24, 26), 16);
  return { primaryColor: c(0), accentColor: c(1), forkColor: c(2), rimColor: c(3), pattern: PATTERNS[pat] ?? 'solid' };
}

/**
 * Rate-limit key for an address: IPv4 as is, IPv6 by its /64 (one household or phone gets a whole
 * /64, so single addresses would let one device take endless fresh buckets).
 */
export function rateKey(ip) {
  if (!ip.includes(':')) return ip;
  let s = ip.replace(/^\[|\]$/g, '').toLowerCase();
  const pct = s.indexOf('%');
  if (pct >= 0) s = s.slice(0, pct);
  const [head, tail] = s.split('::');
  const a = head ? head.split(':') : [];
  const b = tail !== undefined && tail ? tail.split(':') : [];
  const groups = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return `${groups.slice(0, 4).map((g) => (parseInt(g, 16) || 0).toString(16)).join(':')}::/64`;
}

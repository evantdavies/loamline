// World boards service, against a stub verifier (tests/leaderboard/stub-verifier.mjs): the HTTP API,
// CORS, personal bests, ranks and ties, names, limits, the busy queue, admin, records, ghosts,
// persistence across restarts, worker failures, and that the relay and the LAN host are unaffected.
// Spawns the real relay/lan-host.mjs with a temporary database.
//
//   node tests/leaderboard/service.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { check, startHost, api, report, sleep, playerId } from './harness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const STUB = path.join(here, 'stub-verifier.mjs');
const RULES = 'stub0000rules000';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loamline-lb-'));
const DB = path.join(tmp, 'boards', 'lb.sqlite');

const run = (o = {}) =>
  Buffer.from(JSON.stringify({ rules: RULES, zoneId: 'loamline_flow', sig: 'k3x9p', cond: '100000', level: 'normal', bikeId: 'timber_150', timeCs: 12000, ...o }));
const boardQuery = (o = {}) => {
  const q = new URLSearchParams({ zone: 'loamline_flow', sig: 'k3x9p', cond: '100000', level: 'normal', ...o });
  return `/api/lb/board?${q}`;
};
let dev = 0;
/** A fresh "device" behind the proxy, so rate limits of one check don't leak into the next. */
const device = () => `198.51.100.${++dev}`;

function submit(h, proof, { player, name = 'Rider%20One', livery, xff = device(), origin, extra } = {}) {
  const headers = { 'content-type': 'application/octet-stream', 'x-lb-player': player, 'x-lb-name': name, ...extra };
  if (livery !== undefined) headers['x-lb-livery'] = livery;
  return api(h.port, 'POST', '/api/lb/submit', { headers, body: proof, xff, origin });
}

const ENV = { LEADERBOARD_DB: DB, LB_VERIFIER: STUB, TRUST_PROXY: '1', RELAY_ORIGINS: 'https://example.github.io', LB_ADMIN_TOKEN: 'test-admin-token-0123456789' };

try {
  // ---- main instance --------------------------------------------------------------------------
  let h = await startHost(ENV, { waitFor: 'World boards on' });
  check('startup says the boards are on, with the rules hash', h.out().includes('World boards on') && h.out().includes(RULES), h.out());
  check('the database and its folder were created', fs.existsSync(DB));

  // info
  let r = await api(h.port, 'GET', '/api/lb/info', { xff: device() });
  check('info', r.status === 200 && r.json.ok === true && r.json.rules === RULES && r.json.season === 1 && r.json.accepting === true, r);
  check('info shows nothing about the caller by default', !('countedAs' in r.json) && !('forwardedFor' in r.json), r.json);
  check('responses are JSON and never cached', /application\/json/.test(r.headers['content-type']) && r.headers['cache-control'] === 'no-store', r.headers);

  // CORS
  r = await api(h.port, 'OPTIONS', '/api/lb/submit', {
    origin: 'https://example.github.io',
    headers: { 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type,x-lb-player,x-lb-name,x-lb-livery' },
  });
  const allowH = String(r.headers['access-control-allow-headers'] || '');
  check(
    'preflight from the listed site allows POST and the x-lb headers',
    r.status === 204 &&
      r.headers['access-control-allow-origin'] === 'https://example.github.io' &&
      /POST/.test(r.headers['access-control-allow-methods']) &&
      ['content-type', 'x-lb-player', 'x-lb-name', 'x-lb-livery'].every((x) => allowH.includes(x)),
    r.headers,
  );
  r = await api(h.port, 'GET', '/api/lb/info', { origin: 'http://localhost:5173', xff: device() });
  check('a page from this machine may read', r.status === 200 && r.headers['access-control-allow-origin'] === 'http://localhost:5173', r.headers);
  r = await api(h.port, 'GET', '/api/lb/info', { origin: 'https://another-site.example', xff: device() });
  check('another site is refused, with no CORS grant', r.status === 403 && r.json.code === 'bad' && !r.headers['access-control-allow-origin'], r);
  r = await api(h.port, 'OPTIONS', '/api/lb/submit', { origin: 'https://example.github.io.evil.example' });
  check('a look-alike site fails preflight', r.status === 403 && !r.headers['access-control-allow-origin'], r);
  r = await submit(h, run(), { player: playerId(), origin: 'https://another-site.example' });
  check('a submit from another site does no work', r.status === 403, r);

  // routes and methods
  r = await api(h.port, 'GET', '/api/lb/submit', { xff: device() });
  check('wrong method', r.status === 405 && r.json.code === 'bad', r);
  r = await api(h.port, 'GET', '/api/lb/nothing', { xff: device() });
  check('unknown route', r.status === 404 && r.json.ok === false, r);
  r = await api(h.port, 'GET', boardQuery({ level: 'insane' }), { xff: device() });
  check('board needs a real level', r.status === 400 && r.json.code === 'bad', r);
  r = await api(h.port, 'GET', boardQuery({ zone: '' }), { xff: device() });
  check('board needs a zone', r.status === 400, r);
  r = await api(h.port, 'GET', boardQuery({ n: '0' }), { xff: device() });
  check('board n is bounded', r.status === 400, r);
  r = await api(h.port, 'GET', boardQuery(), { xff: device() });
  check('an empty board', r.status === 200 && r.json.total === 0 && r.json.entries.length === 0 && r.json.you === null && r.json.board === '1|loamline_flow|k3x9p|100000|normal', r.json);

  // personal bests
  const A = playerId();
  const B = playerId();
  const C = playerId();
  r = await submit(h, run({ timeCs: 12000 }), { player: A, name: 'Alpha' });
  check('first run: a personal best, rank 1 of 1', r.status === 200 && r.json.ok && r.json.personalBest === true && r.json.previousCs === null && r.json.rank === 1 && r.json.total === 1 && r.json.timeCs === 12000 && /^[0-9a-f]{16}$/.test(r.json.entryId), r.json);
  const aId = r.json.entryId;
  r = await submit(h, run({ timeCs: 12500 }), { player: A, name: 'Alpha%20Two' });
  check('a slower run is not kept', r.json.ok && r.json.personalBest === false && r.json.previousCs === 12000 && r.json.timeCs === 12500 && r.json.entryId === aId && r.json.rank === 1, r.json);
  r = await api(h.port, 'GET', boardQuery(), { xff: device() });
  check('...the board keeps the best time but takes the new name', r.json.entries.length === 1 && r.json.entries[0].timeCs === 12000 && r.json.entries[0].name === 'Alpha Two', r.json);
  r = await submit(h, run({ timeCs: 11000 }), { player: A, name: 'Alpha' });
  check('a faster run replaces it', r.json.personalBest === true && r.json.previousCs === 12000 && r.json.entryId === aId, r.json);

  // ranks and ties
  r = await submit(h, run({ timeCs: 11500 }), { player: B, name: 'Bravo' });
  check('second place', r.json.rank === 2 && r.json.total === 2, r.json);
  await sleep(5); // a later entry at the same time
  r = await submit(h, run({ timeCs: 11000, bikeId: 'ridge_dh200' }), { player: C, name: 'Charlie' });
  check('a tie goes to the earlier entry', r.json.rank === 2 && r.json.total === 3, r.json);
  r = await api(h.port, 'GET', boardQuery({ player: C }), { xff: device() });
  const order = r.json.entries.map((e) => `${e.rank}:${e.name}:${e.timeCs}`).join(' ');
  check('board order: fastest first, ties by date', order === '1:Alpha:11000 2:Charlie:11000 3:Bravo:11500', order);
  check('board entries carry id, bike and day', r.json.entries[1].bikeId === 'ridge_dh200' && /^\d{4}-\d{2}-\d{2}$/.test(r.json.entries[1].day) && r.json.entries[1].id.length === 16, r.json.entries[1]);
  check('"you" is the asking player', r.json.you && r.json.you.rank === 2 && r.json.you.timeCs === 11000, r.json.you);
  r = await api(h.port, 'GET', boardQuery({ n: '1', player: B }), { xff: device() });
  check('top n, with "you" outside it', r.json.entries.length === 1 && r.json.total === 3 && r.json.you && r.json.you.rank === 3, r.json);
  r = await api(h.port, 'GET', boardQuery({ player: 'NOT-HEX' }), { xff: device() });
  check('a malformed player id is refused', r.status === 400, r);
  r = await api(h.port, 'GET', boardQuery({ level: 'expert' }), { xff: device() });
  check('levels are separate boards', r.json.total === 0, r.json);

  // names and headers
  r = await submit(h, run(), { player: playerId(), name: 'b4dw0rd' });
  check('a refused name', r.status === 422 && r.json.code === 'name', r);
  r = await submit(h, run(), { player: playerId(), name: '%20%20' });
  check('an empty name', r.status === 422 && r.json.code === 'name', r);
  r = await submit(h, run(), { player: playerId(), name: '%E0%A4%A' });
  check('a name that is not URI-encoded', r.status === 400 && r.json.code === 'bad', r);
  const D = playerId();
  r = await submit(h, run({ timeCs: 13000 }), { player: D, name: encodeURIComponent('<i>Dé‮lta</i>') });
  const dRow = (await api(h.port, 'GET', boardQuery({ player: D }), { xff: device() })).json;
  check('names are cleaned before storing', r.status === 200 && dRow.entries.some((e) => e.name === 'iDélta/i'), dRow.entries.map((e) => e.name));
  r = await submit(h, run(), { player: 'ABCDEF0123456789ABCDEF0123456789' });
  check('an upper-case player id is refused', r.status === 400 && r.json.code === 'bad', r);
  r = await submit(h, run(), { player: undefined });
  check('a missing player id is refused', r.status === 400, r);
  r = await submit(h, run(), { player: playerId(), livery: 'xyz' });
  check('a malformed livery is refused', r.status === 400, r);
  r = await submit(h, Buffer.alloc(0), { player: playerId() });
  check('an empty body is refused', r.status === 400, r);
  r = await api(h.port, 'POST', '/api/lb/submit', {
    xff: device(),
    headers: { 'x-lb-player': 'not-a-player-id', 'x-lb-name': 'Fine', 'content-type': 'application/octet-stream' },
    chunked: { chunk: Buffer.alloc(64 * 1024, 68), count: 24 },
  });
  check('a refusal before the upload is read still reaches the client', r.status === 400 && r.json.code === 'bad', r.status ?? r.error);

  // verifier verdicts
  r = await submit(h, run({ fail: 'mismatch' }), { player: playerId() });
  check('a run that fails the re-run is invalid', r.status === 422 && r.json.code === 'invalid', r);
  r = await submit(h, Buffer.from('garbage bytes'), { player: playerId() });
  check('unreadable bytes are invalid', r.status === 422 && r.json.code === 'invalid', r);
  r = await submit(h, run({ fail: 'ineligible' }), { player: playerId() });
  check('an ineligible run', r.status === 422 && r.json.code === 'ineligible', r);
  r = await submit(h, run({ fail: 'trail' }), { player: playerId() });
  check('a trail without a board', r.status === 422 && r.json.code === 'ineligible', r);
  r = await submit(h, run({ rules: 'someotherbuild00' }), { player: playerId() });
  check('another build: rules, 409', r.status === 409 && r.json.code === 'rules', r);

  // ghosts
  const E = playerId();
  r = await submit(h, run({ timeCs: 14000 }), { player: E, name: 'Echo', livery: 'ff0000' + '00ff00' + '0000ff' + '123456' + '03' });
  const eId = r.json.entryId;
  r = await api(h.port, 'GET', `/api/lb/ghost/${eId}`, { xff: device() });
  let ghost = null;
  try {
    ghost = JSON.parse(Buffer.from(String(r.json.code).slice(4), 'base64url').toString());
  } catch {
    /* checked below */
  }
  check(
    'the ghost is built from the run plus the submitted name, livery and date',
    r.status === 200 && ghost && ghost.name === 'Echo' && ghost.time === 140 && ghost.zoneId === 'loamline_flow' &&
      ghost.livery.primaryColor === '#ff0000' && ghost.livery.rimColor === '#123456' && ghost.livery.pattern === 'camo' &&
      ghost.date === Math.floor(Date.now() / 86_400_000) * 86_400_000,
    { status: r.status, ghost },
  );
  r = await api(h.port, 'GET', '/api/lb/ghost/0000000000000000', { xff: device() });
  check('an unknown ghost', r.status === 404 && r.json.ok === false, r);
  r = await api(h.port, 'GET', "/api/lb/ghost/..%2F'", { xff: device() });
  check('a malformed ghost id', r.status === 404, r);

  // records
  const today = new Date();
  const ymd = (d) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const dailyNow = `gen:2.d${ymd(today)}`;
  const dailyOld = `gen:2.d${ymd(new Date(Date.now() - 5 * 86_400_000))}`;
  await submit(h, run({ zoneId: dailyNow, sig: 'aaaa1', cond: '110210', timeCs: 9000 }), { player: A, name: 'Alpha' });
  await submit(h, run({ zoneId: dailyOld, sig: 'bbbb2', cond: '120000', timeCs: 8000 }), { player: A, name: 'Alpha' });
  await submit(h, run({ zoneId: 'ridge_line', sig: 'zz9', timeCs: 20000, level: 'easy' }), { player: B, name: 'Bravo' });
  r = await api(h.port, 'GET', '/api/lb/records?level=normal', { xff: device() });
  const recs = r.json.records ?? [];
  const flow = recs.find((x) => x.zone === 'loamline_flow');
  check('records: the best of each built-in board', r.status === 200 && flow && flow.timeCs === 11000 && flow.name === 'Alpha' && flow.id === aId && flow.sig === 'k3x9p' && flow.cond === '100000', recs);
  check('records: today\'s trail of the day', recs.some((x) => x.zone === dailyNow && x.timeCs === 9000 && x.cond === '110210'), recs);
  check('records: not an old trail of the day', !recs.some((x) => x.zone === dailyOld), recs);
  check('records: only that level', !recs.some((x) => x.zone === 'ridge_line'), recs);
  r = await api(h.port, 'GET', '/api/lb/records?level=easy', { xff: device() });
  check('records at another level', r.json.records.length === 1 && r.json.records[0].zone === 'ridge_line', r.json);
  r = await submit(h, run({ timeCs: 10500 }), { player: B, name: 'Bravo' });
  r = await api(h.port, 'GET', '/api/lb/records?level=normal', { xff: device() });
  check('records update at once after a new best at that level', r.json.records.find((x) => x.zone === 'loamline_flow')?.name === 'Bravo', r.json.records);
  r = await api(h.port, 'GET', '/api/lb/records', { xff: device() });
  check('records need a level', r.status === 400, r);

  // admin
  r = await api(h.port, 'GET', '/api/lb/admin/recent', { xff: device() });
  check('admin without a token', r.status === 401 && r.json.code === 'auth', r);
  r = await api(h.port, 'GET', '/api/lb/admin/recent', { xff: device(), headers: { authorization: 'Bearer test-admin-token-012345678' } });
  check('admin with a wrong token', r.status === 401, r);
  r = await api(h.port, 'GET', '/api/lb/admin/recent?n=3', { xff: device(), headers: { authorization: 'Bearer test-admin-token-0123456789' } });
  check('admin: newest entries with names', r.status === 200 && r.json.entries.length === 3 && r.json.entries[0].name === 'Bravo' && r.json.entries[0].player.length === 12 && !('ghost' in r.json.entries[0]), r.json);
  r = await api(h.port, 'DELETE', `/api/lb/entry/${aId}`, { xff: device() });
  check('delete without a token', r.status === 401, r);
  r = await api(h.port, 'DELETE', `/api/lb/entry/${aId}`, { xff: device(), headers: { authorization: 'Bearer test-admin-token-0123456789' } });
  check('admin delete', r.status === 200 && r.json.ok, r);
  r = await api(h.port, 'GET', boardQuery(), { xff: device() });
  check('...the entry is gone from the board', !r.json.entries.some((e) => e.id === aId) && r.json.entries[0].name === 'Bravo', r.json.entries);
  r = await api(h.port, 'GET', `/api/lb/ghost/${aId}`, { xff: device() });
  check('...and so is its ghost', r.status === 404, r);
  r = await api(h.port, 'DELETE', `/api/lb/entry/${aId}`, { xff: device(), headers: { authorization: 'Bearer test-admin-token-0123456789' } });
  check('deleting it again', r.status === 404, r);

  // rate limits
  const reader = device();
  let codes = [];
  for (let i = 0; i < 121; i++) codes.push((await api(h.port, 'GET', '/api/lb/info', { xff: reader })).status);
  const last = await api(h.port, 'GET', '/api/lb/info', { xff: reader });
  check('reads: 120 a minute, then 429', codes.slice(0, 120).every((c) => c === 200) && codes[120] === 429 && last.json.code === 'rate' && Number(last.headers['retry-after']) >= 1, { tail: codes.slice(118), last: last.json });
  r = await api(h.port, 'GET', '/api/lb/info', { xff: device() });
  check('reads: another device is unaffected', r.status === 200, r);
  r = await api(h.port, 'GET', '/api/lb/info', { xff: `203.0.113.66, ${reader}` });
  check('reads: a made-up address in front changes nothing', r.status === 429, r);
  const submitter = device();
  codes = [];
  for (let i = 0; i < 21; i++) codes.push((await submit(h, run({ timeCs: 30000 + i }), { player: playerId(), xff: submitter })).status);
  check('submits: 20 per 10 minutes, then 429', codes.slice(0, 20).every((c) => c === 200) && codes[20] === 429, codes);
  const v6a = await submit(h, run(), { player: playerId(), xff: '2001:db8:1:2::1' });
  for (let i = 0; i < 19; i++) await submit(h, run(), { player: playerId(), xff: `2001:db8:1:2:${i.toString(16)}::9` });
  const v6b = await submit(h, run(), { player: playerId(), xff: '2001:db8:1:2:ffff:ffff:ffff:ffff' });
  const v6c = await submit(h, run(), { player: playerId(), xff: '2001:db8:1:3::1' });
  check('IPv6 callers share a bucket per /64', v6a.status === 200 && v6b.status === 429 && v6c.status === 200, [v6a.status, v6b.status, v6c.status]);

  // oversized bodies
  r = await submit(h, Buffer.alloc(2 * 1024 * 1024 + 1, 65), { player: playerId() });
  check('a body over 2 MB is refused', r.status === 400 && r.json.code === 'bad', r.status);
  r = await api(h.port, 'POST', '/api/lb/submit', {
    xff: device(),
    headers: { 'x-lb-player': playerId(), 'x-lb-name': 'Big', 'content-type': 'application/octet-stream' },
    chunked: { chunk: Buffer.alloc(64 * 1024, 66), count: 64 },
  });
  check('a streamed body over 2 MB is refused cleanly', r.status === 400 && r.json.code === 'bad', r.status ?? r.error);
  r = await submit(h, Buffer.alloc(40 * 1024 * 1024, 67), { player: playerId() });
  check('a huge body is cut off (no reply needed)', r.error !== undefined || r.status === 400, r.status ?? r.error);
  r = await api(h.port, 'GET', '/api/lb/info', { xff: device() });
  check('...and the server carries on', r.status === 200, r);

  // the busy queue: 1 running + 15 waiting fit, the rest are told to come back
  const burst = [];
  for (let i = 0; i < 20; i++) burst.push(submit(h, run({ spinMs: 400, timeCs: 40000 + i }), { player: playerId() }));
  const burstCodes = (await Promise.all(burst)).map((x) => x.status);
  const busy = (await Promise.all(burst)).filter((x) => x.status === 503);
  check('busy: a full queue answers 503 busy at once', burstCodes.filter((c) => c === 200).length === 16 && busy.length === 4 && busy.every((x) => x.json.code === 'busy'), burstCodes);

  // the relay stays responsive while a proof is being checked
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}/room/LBPING?id=pinger01`);
  await new Promise((res, rej) => {
    ws.on('message', (m) => String(m).includes('welcome') && res());
    ws.on('error', rej);
  });
  const slow = submit(h, run({ spinMs: 3000, timeCs: 50000 }), { player: playerId() });
  await sleep(300);
  const rtts = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 2000) {
    const s = performance.now();
    await new Promise((res) => {
      ws.once('message', res);
      ws.send('ping');
    });
    rtts.push(performance.now() - s);
    await sleep(50);
  }
  const http0 = performance.now();
  await api(h.port, 'GET', '/relay-info');
  const httpMs = performance.now() - http0;
  r = await slow;
  ws.terminate();
  const maxRtt = Math.max(...rtts);
  check('relay pings stay fast during a 3 s check', r.status === 200 && rtts.length > 20 && maxRtt < 100, { maxRtt, n: rtts.length });
  check('relay-info stays fast during a check', httpMs < 100, httpMs);
  console.log(`  relay ping during a check: max ${maxRtt.toFixed(1)} ms over ${rtts.length} pings; relay-info ${httpMs.toFixed(1)} ms`);

  // worker failures: a crash, then the next proof is fine
  r = await submit(h, run({ crash: true, timeCs: 60001 }), { player: playerId() });
  check('a proof that crashes the checker: busy the first time', r.status === 503 && r.json.code === 'busy', r);
  r = await submit(h, run({ timeCs: 60002 }), { player: playerId() });
  check('...and the checker is back for the next one', r.status === 200, r);
  r = await submit(h, run({ crash: true, timeCs: 60001 }), { player: playerId() });
  check('...the same proof crashing it again is invalid', r.status === 422 && r.json.code === 'invalid', r);

  r = await submit(h, run({ throw: true, timeCs: 60003 }), { player: playerId() });
  check('a checker exception is the server\'s problem the first time (busy)', r.status === 503 && r.json.code === 'busy', r);
  r = await submit(h, run({ throw: true, timeCs: 60003 }), { player: playerId() });
  check('...and the proof\'s the second time (invalid)', r.status === 422 && r.json.code === 'invalid', r);

  // persistence: SIGTERM closes cleanly, and a restart has everything
  const before = (await api(h.port, 'GET', boardQuery({ player: C }), { xff: device() })).json;
  const code = await h.stop();
  check('SIGTERM exits cleanly', code === 0, code);
  check('...and checkpoints the database (no WAL left behind)', fs.existsSync(DB) && !fs.existsSync(`${DB}-wal`), fs.readdirSync(path.dirname(DB)));
  h = await startHost(ENV, { waitFor: 'World boards on' });
  const after = (await api(h.port, 'GET', boardQuery({ player: C }), { xff: device() })).json;
  check('a restart keeps every entry and rank', JSON.stringify(after) === JSON.stringify(before) && after.total > 3, { before: before.total, after: after.total });
  r = await api(h.port, 'GET', `/api/lb/ghost/${eId}`, { xff: device() });
  check('...and the ghosts', r.status === 200 && String(r.json.code).startsWith('stub'), r.status);
  await h.stop();

  // ---- time limit, out of memory --------------------------------------------------------------
  h = await startHost({ ...ENV, LB_VERIFY_TIMEOUT_MS: '1500', LB_WORKER_HEAP_MB: '48' }, { waitFor: 'World boards on' });
  let t = Date.now();
  r = await submit(h, run({ spinMs: 4000 }), { player: playerId() });
  check('a proof over the time limit: busy the first time', r.status === 503 && r.json.code === 'busy' && Date.now() - t < 3000, { r, ms: Date.now() - t });
  r = await submit(h, run({ spinMs: 4000 }), { player: playerId() });
  check('...invalid the second time', r.status === 422 && r.json.code === 'invalid', r);
  r = await submit(h, run({ fail: 'limits' }), { player: playerId() });
  check('a proof over the size limits is invalid at once', r.status === 422 && r.json.code === 'invalid', r);
  t = Date.now();
  r = await submit(h, run({ hang: true }), { player: playerId() });
  const hangMs = Date.now() - t;
  check('a checker that never comes back is stopped: busy', r.status === 503 && r.json.code === 'busy' && hangMs < 9000, { r, hangMs });
  r = await submit(h, run({ hang: true }), { player: playerId() });
  check('...invalid the second time', r.status === 422 && r.json.code === 'invalid', r);
  r = await submit(h, run({ timeCs: 7000 }), { player: playerId() });
  check('...and a fresh checker takes the next one', r.status === 200, r);
  r = await submit(h, run({ oom: true }), { player: playerId() });
  check('a proof that runs the checker out of memory is contained', r.status === 503 && r.json.code === 'busy', r);
  r = await api(h.port, 'GET', '/relay-info');
  check('...the relay is still up', r.status === 200 && r.json.loamlineRelay === 1, r);
  r = await submit(h, run({ timeCs: 7100 }), { player: playerId() });
  check('...and so is the checker', r.status === 200, r);
  await h.stop();

  // ---- HTTP proxy hops, and the diagnostic that finds them -------------------------------------
  h = await startHost({ ...ENV, LEADERBOARD_DB: path.join(tmp, 'hops.sqlite'), TRUST_PROXY_HTTP: '2', RELAY_SHOW_FORWARDING: '1' }, { waitFor: 'World boards on' });
  r = await api(h.port, 'GET', '/api/lb/info', { xff: '203.0.113.9, 198.51.100.200, 10.0.0.1' });
  check('TRUST_PROXY_HTTP counts HTTP hops on their own, and info can show them', r.json.countedAs === '198.51.100.200' && typeof r.json.forwardedFor === 'string', r.json);
  await h.stop();
  h = await startHost({ ...ENV, LEADERBOARD_DB: path.join(tmp, 'hops3.sqlite'), TRUST_PROXY_HTTP: 'two' }, { waitFor: 'World boards OFF' });
  check('a bad TRUST_PROXY_HTTP turns only the boards off', (await api(h.port, 'GET', '/relay-info')).status === 200, h.out());
  await h.stop();

  // ---- broken setup: the relay runs on, the boards say so -------------------------------------
  h = await startHost({ LEADERBOARD_DB: path.join(tmp, 'other.sqlite'), LB_VERIFIER: path.join(tmp, 'missing.mjs') }, { waitFor: 'World boards OFF' });
  r = await api(h.port, 'GET', '/api/lb/info');
  check('no verifier: boards off, busy, relay unaffected', r.status === 503 && r.json.code === 'busy' && (await api(h.port, 'GET', '/relay-info')).status === 200, r);
  await h.stop();

  // ---- LAN host with no env: unchanged -------------------------------------------------------
  const dist = path.join(tmp, 'dist');
  fs.mkdirSync(dist);
  fs.writeFileSync(path.join(dist, 'index.html'), '<html><head></head><body>game</body></html>');
  h = await startHost({ LEADERBOARD_DB: '' }, { dist });
  check('LAN: no board line, no SQLite loaded', !/World boards|sqlite/i.test(h.out()), h.out());
  r = await api(h.port, 'GET', '/');
  check('LAN: the game is served with the relay marker', r.status === 200 && r.text.includes('loamline-relay'), r.status);
  r = await api(h.port, 'GET', '/api/lb/info');
  check('LAN: /api/lb/* is 404', r.status === 404, r);
  r = await api(h.port, 'POST', '/api/lb/submit', { body: run() });
  check('LAN: submits are 404 too', r.status === 404, r);
  const lanWs = new WebSocket(`ws://127.0.0.1:${h.port}/room/LANLB?id=lanpeer01`);
  const welcome = await new Promise((res) => {
    lanWs.on('message', (m) => res(JSON.parse(String(m)).t));
    lanWs.on('error', () => res('error'));
  });
  lanWs.terminate();
  check('LAN: the relay works', welcome === 'welcome', welcome);
  await h.stop();
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

report('leaderboard service');

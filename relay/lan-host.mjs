#!/usr/bin/env node
// Loamline LAN host: serves the built game over plain HTTP and runs the multiplayer relay on the
// same port. Everyone on the network opens the printed address; the game sees the relay marker in
// the page and uses it automatically.
//
//   node relay/lan-host.mjs [distDir] [--port 8787] [--host 0.0.0.0]
//
// distDir defaults to ../dist next to this file. Without a distDir that exists it runs the relay
// only (handy with `vite` plus ?relay=ws://localhost:8787).
//
// Hosted on the internet (relay only, behind the host's proxy), two environment variables matter:
//   RELAY_ORIGINS  comma-separated pages allowed to connect besides this machine's own, matched on
//                  scheme and host name (any port), e.g. "https://example.github.io,http://localhost"
//   TRUST_PROXY    how many reverse proxies sit in front of us (default 0). Behind a proxy every
//                  socket comes from the proxy, so the per-device caps use X-Forwarded-For instead.
//   RELAY_SHOW_FORWARDING=1  makes /relay-info and the welcome frame also show the caller its own
//                  forwarding headers and the address the caps use, to find TRUST_PROXY on a new host.
//
// World boards (relay/leaderboard*.mjs, see relay/README.md) are on only when LEADERBOARD_DB is set:
//   LEADERBOARD_DB     path of the SQLite file (created with its folder if missing)
//   LB_ADMIN_TOKEN     enables the admin endpoints (Authorization: Bearer <token>)
//   TRUST_PROXY_HTTP   proxy hops in front of plain HTTP requests (default TRUST_PROXY); some hosts
//                      add one more hop to HTTP than to WebSocket upgrades
//   LB_VERIFIER        verifier bundle (default relay/dist/verifier.mjs next to this file)
//   LB_VERIFY_TIMEOUT_MS, LB_WORKER_HEAP_MB, LB_WORLD_CACHE  time and heap limits of the checker,
//                      and how many built trails it keeps
//
// Relay protocol (see src/net/transports/relay.ts for the client):
//   connect   ws://host:port/room/<room>?id=<peerId>&k=<secret>
//             (k: random per connection attempt series; only the same k may take over a live id)
//   c -> s    "ping" | {"t":"msg","d":<data>,"to"?:<peerId>}
//   s -> c    "pong" | {"t":"welcome","self","peers":[...]} | {"t":"join","id"} | {"t":"leave","id"}
//             | {"t":"msg","from","d"} | {"t":"error","reason","code"?}
//   Close codes 4000-4099 are final; the close reason is meant for the player. A refusal also sends
//   {"t":"error","reason","code":40xx} just before closing, because some proxies drop close codes.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

// ---- limits -------------------------------------------------------------------------------------
const MAX_PEERS_PER_ROOM = 8;
const MAX_ROOMS = 200;
const MAX_MESSAGE_BYTES = 16 * 1024;
/** Token bucket per connection: sustained rate and burst. Poses are 15/s. */
const RATE_PER_SEC = 60;
const RATE_BURST = 120;
/** Close a connection that keeps flooding after this many dropped messages. */
const MAX_DROPPED = 300;
/** ...counted over this window, so occasional bursts in a long session never add up to a kick. */
const DROP_WINDOW_MS = 10_000;
/** Per-client-address caps (one machine can't fill the host). Eight tabs on one machine fit easily. */
const MAX_SOCKETS_PER_IP = 32;
const MAX_ROOMS_PER_IP = 8;
/** Backpressure: skip sends to a socket with this much queued; drop it if it stays backed up this long. */
const SEND_BACKLOG_BYTES = 256 * 1024;
const SEND_BACKLOG_MS = 5000;
/**
 * Clients ping every 3 s; a connection silent this long is dead. Generous on purpose: a device that
 * blocks its main thread for a few seconds (building a trail, compiling shaders on a slow phone)
 * sends nothing meanwhile, and closing it would drop that rider from a race they're still in.
 */
const SILENT_CLOSE_MS = 15000;
const SWEEP_MS = 1000;

const ROOM_RE = /^[A-Za-z0-9_-]{1,32}$/;
const PEER_ID_RE = /^[a-z0-9]{6,32}$/;
const KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;

// ---- args ---------------------------------------------------------------------------------------
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
let port = Number(process.env.PORT) || 8787;
let bindHost = '0.0.0.0';
let distArg = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--port') port = Number(args[++i]);
  else if (a === '--host') bindHost = args[++i];
  else if (a === '-h' || a === '--help') {
    console.log('usage: node relay/lan-host.mjs [distDir] [--port 8787] [--host 0.0.0.0]');
    process.exit(0);
  } else distArg = a;
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('--port needs a number from 1 to 65535.');
  process.exit(2);
}
const extraOrigins = parseOrigins(process.env.RELAY_ORIGINS || '');
const trustProxy = Number(process.env.TRUST_PROXY || 0);
const showForwarding = process.env.RELAY_SHOW_FORWARDING === '1';
if (!Number.isInteger(trustProxy) || trustProxy < 0 || trustProxy > 5) {
  console.error('TRUST_PROXY needs a whole number from 0 to 5.');
  process.exit(2);
}
const distDir = distArg ? path.resolve(distArg) : path.resolve(here, '../dist');
const serveStatic = fs.existsSync(path.join(distDir, 'index.html'));
const boardsDb = process.env.LEADERBOARD_DB || '';

// ---- static files -------------------------------------------------------------------------------
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.weba': 'audio/webm',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.map': 'application/json',
  '.xml': 'application/xml',
};
const RELAY_META = '<meta name="loamline-relay" content="">';
const BASE_HEADERS = { 'x-content-type-options': 'nosniff' };
/** Real path of the served folder (symlinks inside it must not lead out of it). */
let distReal = distDir;
try {
  distReal = fs.realpathSync(distDir);
} catch {
  /* relay-only mode */
}

function plain(res, code, text = '') {
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.writeHead(code, { ...BASE_HEADERS, 'content-type': 'text/plain; charset=utf-8' });
  res.end(text);
}

function sendFile(req, res, file) {
  const ext = path.extname(file).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  if (ext === '.html') {
    let html;
    try {
      html = fs.readFileSync(file, 'utf8');
    } catch {
      plain(res, 404, 'Not found\n');
      return;
    }
    html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `  ${RELAY_META}\n</head>`) : RELAY_META + html;
    res.writeHead(200, { ...BASE_HEADERS, 'content-type': type, 'cache-control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : html);
    return;
  }
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    plain(res, 404, 'Not found\n');
    return;
  }
  if (req.method === 'HEAD') {
    res.writeHead(200, headersFor(type, stat, file));
    res.end();
    return;
  }
  const stream = fs.createReadStream(file);
  stream.on('error', () => {
    // Unreadable or vanished between stat and open: answer if we still can, else cut the response.
    if (res.headersSent) res.destroy();
    else plain(res, 404, 'Not found\n');
  });
  stream.on('open', () => {
    res.writeHead(200, headersFor(type, stat, file));
    stream.pipe(res);
  });
  res.on('close', () => stream.destroy());
}

function headersFor(type, stat, file) {
  return {
    ...BASE_HEADERS,
    'content-type': type,
    'content-length': stat.size,
    'cache-control': file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  };
}

function parseUrl(raw) {
  try {
    return new URL(raw || '/', 'http://x');
  } catch {
    return null;
  }
}

function onHttp(req, res) {
  const url = parseUrl(req.url);
  if (!url) {
    plain(res, 400, 'Bad request\n');
    return;
  }
  if (url.pathname === '/api/lb' || url.pathname.startsWith('/api/lb/')) {
    onBoards(req, res, url);
    return;
  }
  if (url.pathname === '/relay-info') {
    // Readable from any page: the game checks the relay is up before choosing it, and this holds
    // nothing private.
    res.writeHead(200, {
      ...BASE_HEADERS,
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    });
    res.end(
      req.method === 'HEAD'
        ? undefined
        : JSON.stringify({
            loamlineRelay: 1,
            rooms: rooms.size,
            maxPeersPerRoom: MAX_PEERS_PER_ROOM,
            ...(showForwarding
              ? { forwardedFor: req.headers['x-forwarded-for'] ?? null, socket: req.socket.remoteAddress, countedAs: ipOf(req) }
              : {}),
          }),
    );
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end();
    return;
  }
  if (!serveStatic) {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Loamline relay is running (no game files being served).\n');
    return;
  }
  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  let file = path.resolve(distDir, '.' + rel);
  if (file !== distDir && !file.startsWith(distDir + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  } catch {
    /* falls through to the existence check */
  }
  let real;
  try {
    real = fs.realpathSync(file);
    if (!fs.statSync(real).isFile()) throw new Error('not a file');
  } catch {
    plain(res, 404, 'Not found\n');
    return;
  }
  // A symlink inside the folder must not serve something outside it.
  if (!real.startsWith(distReal + path.sep)) {
    plain(res, 403);
    return;
  }
  sendFile(req, res, real);
}

// ---- relay --------------------------------------------------------------------------------------
/** room name -> Map<peerId, ws> */
const rooms = new Map();

/** ip -> { sockets, rooms: Map<roomName, count> } */
const perIp = new Map();

function ipOf(req, hops = trustProxy) {
  const socketIp = (req.socket.remoteAddress || '?').replace(/^::ffff:/, '');
  if (hops === 0) return socketIp;
  // Each proxy appends the address it heard from, so the client is `hops` entries from the end.
  // Anything further left was written by the client and can't be trusted.
  const raw = req.headers['x-forwarded-for'];
  const chain = (Array.isArray(raw) ? raw.join(',') : raw || '')
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);
  const ip = chain[chain.length - hops];
  return ip ? ip.replace(/^::ffff:/, '').toLowerCase() : socketIp;
}

/**
 * Send with backpressure: a client that stops reading gets messages skipped (they're realtime and
 * stale anyway) and is dropped if its queue stays above the hard cap, so it can't grow our memory.
 */
function safeSend(ws, text) {
  if (ws.readyState !== ws.OPEN) return;
  const p = ws.peer;
  if (ws.bufferedAmount > SEND_BACKLOG_BYTES) {
    const now = Date.now();
    if (p && !p.backlogSince) p.backlogSince = now;
    else if (p && now - p.backlogSince > SEND_BACKLOG_MS) {
      // Not reading at all: free its queue and tell the room it's gone.
      onClientGone(ws);
      ws.terminate();
    }
    return;
  }
  if (p) p.backlogSince = 0;
  ws.send(text);
}

function sendJson(ws, obj) {
  safeSend(ws, JSON.stringify(obj));
}

function broadcast(room, exceptId, text) {
  for (const [id, ws] of room) if (id !== exceptId) safeSend(ws, text);
}

// ---- origin check -----------------------------------------------------------------------------
/** Hostnames that mean "this machine": the page we serve, opened by any of our addresses. */
function localHostnames() {
  const names = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
  const hn = os.hostname().toLowerCase();
  if (hn) {
    names.add(hn);
    names.add(hn.endsWith('.local') ? hn : `${hn}.local`);
  }
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) names.add(a.family === 'IPv6' ? `[${a.address.toLowerCase()}]` : a.address);
  }
  return names;
}

/** `RELAY_ORIGINS` -> list of { protocol, hostname }. Exits on an entry that isn't an http(s) origin. */
function parseOrigins(list) {
  const out = [];
  for (const entry of list.split(',').map((e) => e.trim()).filter(Boolean)) {
    let u;
    try {
      u = new URL(entry);
    } catch {
      u = null;
    }
    if (!u || (u.protocol !== 'http:' && u.protocol !== 'https:')) {
      console.error(`RELAY_ORIGINS: "${entry}" is not an http(s) origin like https://example.github.io`);
      process.exit(2);
    }
    out.push({ protocol: u.protocol, hostname: u.hostname.toLowerCase() });
  }
  return out;
}

/**
 * Browsers always send Origin on a WebSocket upgrade; non-browser clients (test scripts) don't and
 * are allowed. A browser page is allowed only if it was loaded from this machine (any port, so a
 * `vite` dev server on localhost works too) or from a site listed in RELAY_ORIGINS - not from any
 * other web page on the internet.
 */
function originAllowed(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  let u;
  try {
    u = new URL(origin);
  } catch {
    return false;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
  const host = u.hostname.toLowerCase();
  if (extraOrigins.some((o) => o.protocol === u.protocol && o.hostname === host)) return true;
  return localHostnames().has(host);
}

function reject(ws, code, reason) {
  // The code rides in the frame too: some hosting proxies drop the close code and reason.
  sendJson(ws, { t: 'error', reason, code });
  ws.close(code, reason);
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024, perMessageDeflate: false });

function onUpgrade(req, socket, head) {
  // Node drops its own error handler once a socket is handed to 'upgrade': without this, a client
  // resetting a rejected upgrade is an uncaught ECONNRESET.
  socket.on('error', () => {});
  const url = parseUrl(req.url);
  const m = url && /^\/room\/([^/]+)$/.exec(url.pathname);
  if (!m) {
    socket.end(`HTTP/1.1 ${url ? '404 Not Found' : '400 Bad Request'}\r\nConnection: close\r\n\r\n`);
    return;
  }
  if (!originAllowed(req)) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  const ip = ipOf(req);
  const via = showForwarding ? { forwardedFor: req.headers['x-forwarded-for'] ?? null, socket: req.socket.remoteAddress, countedAs: ip } : null;
  wss.handleUpgrade(req, socket, head, (ws) =>
    onConnection(ws, decodeURIComponentSafe(m[1]), url.searchParams.get('id') || '', url.searchParams.get('k') || '', ip, via),
  );
}

function decodeURIComponentSafe(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return '';
  }
}

function onConnection(ws, roomName, id, key, ip, via) {
  ws.on('error', () => {});
  if (!ROOM_RE.test(roomName)) return reject(ws, 4002, 'That room code is not valid.');
  if (!PEER_ID_RE.test(id)) return reject(ws, 4002, 'Bad connection request.');
  let room = rooms.get(roomName);
  const replacing = room?.get(id);
  // Only the same client (same secret) may take over a live id; anyone else is refused.
  if (replacing && !(KEY_RE.test(key) && replacing.peer.key === key)) {
    return reject(ws, 4004, 'Someone else in this room is already using that connection id. Reload the page to rejoin.');
  }
  const mine = perIp.get(ip) ?? { sockets: 0, rooms: new Map() };
  if (!replacing && mine.sockets >= MAX_SOCKETS_PER_IP) {
    return reject(ws, 4003, 'Too many connections from your device. Close some game tabs and try again.');
  }
  if (!mine.rooms.has(roomName) && mine.rooms.size >= MAX_ROOMS_PER_IP) {
    return reject(ws, 4003, 'Your device is in too many rooms at once. Close some game tabs and try again.');
  }
  if (!room) {
    if (rooms.size >= MAX_ROOMS) return reject(ws, 4003, 'The multiplayer host is full. Try again later.');
    room = new Map();
    rooms.set(roomName, room);
  }
  if (!replacing && room.size >= MAX_PEERS_PER_ROOM) {
    if (room.size === 0) rooms.delete(roomName);
    return reject(ws, 4001, `That room is full (${MAX_PEERS_PER_ROOM} riders).`);
  }

  ws.peer = { id, key, ip, roomName, lastSeen: Date.now(), tokens: RATE_BURST, tokenAt: Date.now(), dropped: 0, dropAt: Date.now(), backlogSince: 0 };
  mine.sockets++;
  mine.rooms.set(roomName, (mine.rooms.get(roomName) ?? 0) + 1);
  perIp.set(ip, mine);
  ws.once('close', () => releaseIp(ws.peer));
  if (replacing) {
    // Same peer reconnecting before its old socket was noticed dead: swap silently.
    replacing.peer.replaced = true;
    replacing.terminate();
  }
  room.set(id, ws);
  sendJson(ws, { t: 'welcome', self: id, peers: [...room.keys()].filter((p) => p !== id), ...(via ? { via } : {}) });
  if (!replacing) broadcast(room, id, JSON.stringify({ t: 'join', id }));

  ws.on('message', (raw, isBinary) => onClientFrame(ws, raw, isBinary));
  ws.on('close', () => onClientGone(ws));
}

function releaseIp(p) {
  if (!p || p.ipReleased) return;
  p.ipReleased = true;
  const mine = perIp.get(p.ip);
  if (!mine) return;
  mine.sockets--;
  const n = (mine.rooms.get(p.roomName) ?? 1) - 1;
  if (n > 0) mine.rooms.set(p.roomName, n);
  else mine.rooms.delete(p.roomName);
  if (mine.sockets <= 0) perIp.delete(p.ip);
}

function onClientFrame(ws, raw, isBinary) {
  const p = ws.peer;
  const now = Date.now();
  p.lastSeen = now;
  if (isBinary) return;
  // Rate limit (pings included: they cost the same to answer).
  p.tokens = Math.min(RATE_BURST, p.tokens + ((now - p.tokenAt) / 1000) * RATE_PER_SEC);
  p.tokenAt = now;
  if (now - p.dropAt > DROP_WINDOW_MS) {
    p.dropAt = now;
    p.dropped = 0;
  }
  if (p.tokens < 1) {
    if (++p.dropped > MAX_DROPPED) reject(ws, 4009, 'Disconnected for sending too many messages.');
    return;
  }
  p.tokens -= 1;
  if (raw.length === 4 && raw.toString() === 'ping') {
    safeSend(ws, 'pong');
    return;
  }
  if (raw.length > MAX_MESSAGE_BYTES) {
    sendJson(ws, { t: 'error', reason: `message over ${MAX_MESSAGE_BYTES} bytes dropped` });
    return;
  }
  let f;
  try {
    f = JSON.parse(raw.toString());
  } catch {
    return;
  }
  if (!f || f.t !== 'msg') return;
  const room = rooms.get(p.roomName);
  if (!room || room.get(p.id) !== ws) return;
  const out = JSON.stringify({ t: 'msg', from: p.id, d: f.d === undefined ? null : f.d });
  if (typeof f.to === 'string') {
    const dest = f.to !== p.id ? room.get(f.to) : undefined;
    if (dest) safeSend(dest, out);
  } else {
    broadcast(room, p.id, out);
  }
}

function onClientGone(ws) {
  const p = ws.peer;
  if (!p || p.gone) return;
  p.gone = true;
  if (p.replaced) return;
  const room = rooms.get(p.roomName);
  if (!room || room.get(p.id) !== ws) return;
  room.delete(p.id);
  if (room.size === 0) rooms.delete(p.roomName);
  else broadcast(room, p.id, JSON.stringify({ t: 'leave', id: p.id }));
}

// Close connections that have gone silent (device asleep, Wi-Fi dropped) so others hear promptly.
const sweeper = setInterval(() => {
  const cutoff = Date.now() - SILENT_CLOSE_MS;
  for (const room of rooms.values()) {
    for (const ws of room.values()) {
      if (ws.peer.lastSeen < cutoff) {
        onClientGone(ws);
        ws.terminate();
      }
    }
  }
}, SWEEP_MS);

// ---- world boards (only with LEADERBOARD_DB) -----------------------------------------------------
/** null: off; 'starting' | 'failed' while not serving; else the running boards. */
let boards = boardsDb ? 'starting' : null;

function onBoards(req, res, url) {
  if (boards && typeof boards === 'object') {
    // The boards answer every error themselves; this only guards the relay against a bug in them.
    boards.handle(req, res, url).catch((err) => {
      console.error('[boards] unexpected error:', err && err.stack ? err.stack : err);
      if (!res.headersSent) res.writeHead(500).end();
    });
    return;
  }
  const off = boards === null;
  // Readable across origins too, so a page elsewhere learns "no boards here" instead of a network error.
  const origin = req.headers.origin;
  const cors = typeof origin === 'string' && originAllowed(req) ? { 'access-control-allow-origin': origin, vary: 'origin' } : {};
  res.writeHead(off ? 404 : 503, { ...BASE_HEADERS, ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(
    JSON.stringify(
      off
        ? { ok: false, code: 'bad', reason: 'World boards are not enabled on this server.' }
        : { ok: false, code: 'busy', reason: 'The world boards are not available right now.' },
    ),
  );
}

/** Loaded on demand so the LAN host never touches SQLite or the verifier. Never stops the relay. */
async function startBoards() {
  try {
    const hopsRaw = process.env.TRUST_PROXY_HTTP;
    const httpHops = hopsRaw === undefined || hopsRaw === '' ? trustProxy : Number(hopsRaw);
    if (!Number.isInteger(httpHops) || httpHops < 0 || httpHops > 5) throw new Error('TRUST_PROXY_HTTP needs a whole number from 0 to 5');
    const { startLeaderboard } = await import('./leaderboard.mjs');
    const lb = await startLeaderboard({
      dbPath: boardsDb,
      verifierPath: process.env.LB_VERIFIER || path.join(here, 'dist/verifier.mjs'),
      adminToken: process.env.LB_ADMIN_TOKEN || '',
      clientIp: (req) => ipOf(req, httpHops),
      originAllowed,
      showForwarding,
      timeoutMs: Number(process.env.LB_VERIFY_TIMEOUT_MS) || 0,
      heapMb: Number(process.env.LB_WORKER_HEAP_MB) || 0,
      worldCache: Number(process.env.LB_WORLD_CACHE) || 0,
    });
    if (shuttingDown) {
      lb.close();
      return;
    }
    boards = lb;
    const i = lb.info;
    console.log(
      `World boards on: ${path.resolve(boardsDb)}, rules ${i.rules}, season ${i.season}, ` +
        `${Math.round(i.timeoutMs / 1000)} s per proof, ${i.worldCache} trail${i.worldCache === 1 ? '' : 's'} cached, ` +
        `admin ${process.env.LB_ADMIN_TOKEN ? 'on' : 'off'}`,
    );
  } catch (err) {
    boards = 'failed';
    console.error(`World boards OFF (the relay is unaffected): ${err && err.message ? err.message : err}`);
  }
}

// ---- start --------------------------------------------------------------------------------------
const server = http.createServer(onHttp);
server.on('upgrade', onUpgrade);
server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${port} is already in use. Try --port <another>.` : err.message);
  process.exit(1);
});
server.listen(port, bindHost, () => {
  const addrs = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) addrs.push(a.address);
  }
  console.log(serveStatic ? `Loamline LAN host: serving ${distDir}` : `Loamline relay only (no game files at ${distDir})`);
  if (extraOrigins.length) {
    console.log(`  also accepting pages from: ${extraOrigins.map((o) => `${o.protocol}//${o.hostname}`).join(', ')}`);
  }
  if (trustProxy) console.log(`  behind ${trustProxy} proxy hop(s): device caps use X-Forwarded-For`);
  if (bindHost === '0.0.0.0' || bindHost === '::') {
    console.log(`  listening on ALL network interfaces (Wi-Fi, Ethernet, VPN...). Use --host <address> to limit it.`);
  } else console.log(`  listening on ${bindHost} only`);
  console.log(`  this computer:   http://localhost:${port}/`);
  for (const a of addrs) console.log(`  other devices:   http://${a}:${port}/`);
  if (!addrs.length) console.log('  (no network address found: are you connected to Wi-Fi/Ethernet?)');
  console.log('Press Ctrl+C to stop.');
  if (boardsDb) startBoards();
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  clearInterval(sweeper);
  for (const ws of wss.clients) ws.terminate();
  // The database closes first and synchronously, so a deploy's SIGTERM always leaves it clean.
  if (boards && typeof boards === 'object') boards.close().catch(() => {});
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}
// Last resort: a bug in a handler must not take the room down for everyone. Log and keep serving.
process.on('uncaughtException', (err) => {
  console.error('[lan-host] unexpected error (still running):', err && err.stack ? err.stack : err);
});
process.on('unhandledRejection', (err) => {
  console.error('[lan-host] unexpected rejection (still running):', err);
});
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

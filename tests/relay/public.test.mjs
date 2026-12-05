// The relay as an internet server (relay only, behind a proxy): which pages may connect, how the
// per-device caps find the real device behind X-Forwarded-For, and the status check the game makes
// before choosing the relay. The LAN behaviour (no env) must not change.
//
//   node tests/relay/public.test.mjs
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HOST = path.join(root, 'relay/lan-host.mjs');
const NO_DIST = path.join(root, 'tests/relay/no-such-dist');

let failed = 0;
let passed = 0;
function check(name, ok, detail) {
  if (ok) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}`, detail === undefined ? '' : JSON.stringify(detail, (k, v) => (k === 'ws' ? undefined : v)));
  }
}

let nextPort = 18900 + Math.floor(Math.random() * 500);

/** Starts a relay with `env`; resolves once it is listening. */
function startRelay(env) {
  const port = nextPort++;
  const child = spawn(process.execPath, [HOST, NO_DIST, '--port', String(port), '--host', '127.0.0.1'], {
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`relay did not start: ${out}`)), 5000);
    const onData = (d) => {
      out += d;
      if (out.includes('Press Ctrl+C')) {
        clearTimeout(t);
        resolve({ port, child, out: () => out, stop: () => child.kill('SIGTERM') });
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => {
      clearTimeout(t);
      reject(new Error(`relay exited ${code}: ${out}`));
    });
  });
}

/** Runs the relay with `env` and returns its exit code (for settings it must refuse). */
function exitCodeWith(env) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [HOST, NO_DIST, '--port', String(nextPort++), '--host', '127.0.0.1'], {
      env: { ...process.env, ...env },
      stdio: 'ignore',
    });
    const t = setTimeout(() => {
      child.kill('SIGTERM');
      resolve('still running');
    }, 3000);
    child.on('exit', (code) => {
      clearTimeout(t);
      resolve(code);
    });
  });
}

let idSeq = 0;
const newId = () => `peer${(idSeq++).toString(36).padStart(4, '0')}`;

/**
 * Opens a socket into `room`. Resolves with what happened first:
 * { welcome } | { closed: code, reason } | { refused: httpStatus }.
 */
function join(port, room, { origin, xff } = {}) {
  const headers = {};
  if (xff) headers['x-forwarded-for'] = xff;
  const ws = new WebSocket(`ws://127.0.0.1:${port}/room/${room}?id=${newId()}`, { origin, headers });
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve({ ws, timeout: true }), 4000);
    let errorCode;
    ws.on('message', (raw) => {
      const f = JSON.parse(raw.toString());
      if (f.t === 'error') errorCode = f.code;
      if (f.t === 'welcome') {
        clearTimeout(t);
        resolve({ ws, welcome: true });
      }
    });
    ws.on('close', (code, reason) => {
      clearTimeout(t);
      resolve({ ws, closed: code, reason: reason.toString(), errorCode });
    });
    ws.on('unexpected-response', (_req, res) => {
      clearTimeout(t);
      resolve({ ws, refused: res.statusCode });
      ws.terminate();
    });
    ws.on('error', () => {});
  });
}

const closeAll = (list) => list.forEach((r) => r.ws.terminate());

// ---- hosted: allowed origins, one proxy -----------------------------------------------------------
const pub = await startRelay({ RELAY_ORIGINS: 'https://example.github.io, http://localhost', TRUST_PROXY: '1' });
try {
  check('startup names the extra origins', pub.out().includes('https://example.github.io, http://localhost'), pub.out());

  const info = await fetch(`http://127.0.0.1:${pub.port}/relay-info`);
  const body = await info.json();
  check('relay-info is readable from any page', info.headers.get('access-control-allow-origin') === '*');
  check('relay-info is never cached', info.headers.get('cache-control') === 'no-store');
  check('relay-info says it is a relay, nothing about the caller', body.loamlineRelay === 1 && !('countedAs' in body), body);

  const site = await join(pub.port, 'ROOMA', { origin: 'https://example.github.io', xff: '198.51.100.7' });
  check('the listed site may connect', site.welcome === true, site);
  const dev = await join(pub.port, 'ROOMA', { origin: 'http://localhost:5173', xff: '198.51.100.7' });
  check('a listed host matches on any port', dev.welcome === true, dev);
  const other = await join(pub.port, 'ROOMA', { origin: 'https://another-site.example', xff: '198.51.100.7' });
  check('any other site is refused', other.refused === 403, other);
  const http = await join(pub.port, 'ROOMA', { origin: 'http://example.github.io', xff: '198.51.100.7' });
  check('the listed site over plain http is refused', http.refused === 403, http);
  const lookalike = await join(pub.port, 'ROOMA', { origin: 'https://example.github.io.evil.example', xff: '198.51.100.7' });
  check('a look-alike host is refused', lookalike.refused === 403, lookalike);
  closeAll([site, dev]);

  // Eight rooms per device. Every socket here comes from 127.0.0.1 (the "proxy"), so only the
  // forwarded address can tell devices apart.
  const origin = 'https://example.github.io';
  const a = [];
  for (let i = 0; i < 8; i++) a.push(await join(pub.port, `CAPA${i}`, { origin, xff: '198.51.100.1' }));
  check('one device: eight rooms', a.every((r) => r.welcome), a.map((r) => r.closed ?? r.welcome));
  const ninth = await join(pub.port, 'CAPA8', { origin, xff: '198.51.100.1' });
  check('one device: the ninth room is refused', ninth.closed === 4003, ninth);
  check('a refusal also carries its code in the error frame (proxies can drop close codes)', ninth.errorCode === 4003, ninth);
  const spoofed = await join(pub.port, 'CAPA9', { origin, xff: '203.0.113.50, 198.51.100.1' });
  check('a made-up address in front of the real one changes nothing', spoofed.closed === 4003, spoofed);
  const b = await join(pub.port, 'CAPB0', { origin, xff: '198.51.100.2' });
  check('another device behind the same proxy is counted on its own', b.welcome === true, b);
  closeAll([...a, ninth, spoofed, b]);
} finally {
  pub.stop();
}

// ---- diagnostic ---------------------------------------------------------------------------------
const diag = await startRelay({ TRUST_PROXY: '2', RELAY_SHOW_FORWARDING: '1' });
try {
  const r = await fetch(`http://127.0.0.1:${diag.port}/relay-info`, { headers: { 'x-forwarded-for': '203.0.113.9, 198.51.100.3, 10.0.0.1' } });
  const body = await r.json();
  check('RELAY_SHOW_FORWARDING shows the chain and the address counted', body.countedAs === '198.51.100.3' && typeof body.forwardedFor === 'string', body);
} finally {
  diag.stop();
}

// ---- LAN (no env): unchanged ---------------------------------------------------------------------
const lan = await startRelay({ RELAY_ORIGINS: '', TRUST_PROXY: '' });
try {
  const site = await join(lan.port, 'LANA', { origin: 'https://example.github.io' });
  check('LAN: other sites are refused', site.refused === 403, site);
  const local = await join(lan.port, 'LANA', { origin: 'http://127.0.0.1:8787' });
  check('LAN: pages from this machine connect', local.welcome === true, local);
  const script = await join(lan.port, 'LANA');
  check('LAN: clients without an Origin (scripts) connect', script.welcome === true, script);
  closeAll([local, script]);
  await new Promise((r) => setTimeout(r, 200)); // let the relay release LANA's room count
  const caps = [];
  for (let i = 0; i < 8; i++) caps.push(await join(lan.port, `LCAP${i}`, { xff: `198.51.100.${10 + i}` }));
  const ninth = await join(lan.port, 'LCAP8', { xff: '198.51.100.99' });
  check('LAN: X-Forwarded-For is ignored without TRUST_PROXY', caps.every((r) => r.welcome) && ninth.closed === 4003, ninth);
  closeAll([...caps, ninth]);
} finally {
  lan.stop();
}

// ---- settings it must refuse -------------------------------------------------------------------
check('a RELAY_ORIGINS entry that is not an origin stops it', (await exitCodeWith({ RELAY_ORIGINS: 'example.github.io' })) === 2);
check('a TRUST_PROXY that is not a small whole number stops it', (await exitCodeWith({ TRUST_PROXY: 'yes' })) === 2);

console.log(`relay public: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

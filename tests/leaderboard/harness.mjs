// Shared helpers for the world-board tests: start the real relay/lan-host.mjs, make raw HTTP calls
// (full control of Origin, X-Forwarded-For and streamed bodies), and count checks.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const HOST = path.join(root, 'relay/lan-host.mjs');
const NO_DIST = path.join(root, 'tests/leaderboard/no-such-dist');

let passed = 0;
let failed = 0;
export function check(name, ok, detail) {
  if (ok) passed++;
  else {
    failed++;
    let d = '';
    try {
      d = detail === undefined ? '' : JSON.stringify(detail).slice(0, 1500);
    } catch {
      d = String(detail);
    }
    console.log(`FAIL ${name} ${d}`);
  }
}

export function report(name) {
  console.log(`${name}: ${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
  return failed;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const playerId = () => crypto.randomBytes(16).toString('hex');

let nextPort = 19400 + Math.floor(Math.random() * 400);

/**
 * Starts lan-host.mjs with `env` added (relay only unless `dist` is given) and resolves once it is
 * listening and, with `waitFor`, once that text appeared in its output.
 */
export function startHost(env, { dist = NO_DIST, waitFor = 'Press Ctrl+C', timeoutMs = 15000 } = {}) {
  const port = nextPort++;
  const child = spawn(process.execPath, [HOST, dist, '--port', String(port), '--host', '127.0.0.1'], {
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  const exited = new Promise((resolve) => child.on('exit', (code) => resolve(code)));
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`host did not start: ${out}`));
    }, timeoutMs);
    let started = false;
    const onData = (d) => {
      out += d;
      if (process.env.LB_TEST_VERBOSE) process.stdout.write(`  [host] ${d}`);
      if (!started && out.includes('Press Ctrl+C') && out.includes(waitFor)) {
        started = true;
        clearTimeout(t);
        resolve({
          port,
          pid: child.pid,
          child,
          out: () => out,
          /** SIGTERM; resolves with the exit code. */
          stop: () => {
            child.kill('SIGTERM');
            return Promise.race([exited, sleep(5000).then(() => (child.kill('SIGKILL'), 'killed'))]);
          },
        });
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    exited.then((code) => {
      if (started) return;
      clearTimeout(t);
      reject(new Error(`host exited ${code}: ${out}`));
    });
  });
}

/**
 * One HTTP request. Resolves { status, headers, text, json } or { error } if the connection failed
 * before a response arrived. `chunked` streams { chunk, count } without a content-length.
 */
export function api(port, method, urlPath, { headers = {}, body, origin, xff, chunked, timeoutMs = 60000 } = {}) {
  const h = { ...headers };
  for (const k of Object.keys(h)) if (h[k] === undefined) delete h[k];
  if (origin) h.origin = origin;
  if (xff) h['x-forwarded-for'] = xff;
  if (body !== undefined) h['content-length'] = String(body.length);
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => {
      if (!done) {
        done = true;
        resolve(v);
      }
    };
    const req = http.request({ host: '127.0.0.1', port, method, path: urlPath, headers: h, agent: false }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString();
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {
          /* not JSON */
        }
        finish({ status: res.statusCode, headers: res.headers, text, json });
      });
      res.on('error', (e) => finish({ error: e.code || e.message }));
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error('timeout')));
    req.on('error', (e) => finish({ error: e.code || e.message }));
    if (chunked) {
      let i = 0;
      const pump = () => {
        while (i < chunked.count) {
          i++;
          if (!req.write(chunked.chunk)) {
            req.once('drain', pump);
            return;
          }
        }
        req.end();
      };
      pump();
    } else req.end(body);
  });
}

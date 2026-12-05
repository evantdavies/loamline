// World boards with the real verifier: builds the server bundle (into a temp folder, so the
// deployed relay/dist is left alone), records real proofs in Node with the game's autopilot
// (tests/leaderboard/record.ts, stamped with the same rules hash), and checks the server's answers:
// its own time on the board, a ghost that decodes to the same trail, refusals for tampered proofs,
// and the relay's responsiveness and memory while it checks.
//
//   node tests/leaderboard/real.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import WebSocket from 'ws';
import { check, startHost, api, report, sleep, playerId } from './harness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const BUILDER = path.join(root, 'tools/verify/build-server-bundle.mjs');
if (!fs.existsSync(BUILDER) || !fs.existsSync(path.join(root, 'tests/verify/ride.ts'))) {
  console.log('leaderboard real: SKIPPED (tools/verify/build-server-bundle.mjs or tests/verify/ride.ts is missing)');
  process.exit(0);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loamline-lb-real-'));
const rssMb = (pid) => {
  try {
    return Number(/VmRSS:\s+(\d+)/.exec(fs.readFileSync(`/proc/${pid}/status`, 'utf8'))[1]) / 1024;
  } catch {
    return NaN;
  }
};

try {
  // ---- build the bundle and the recorder with one rules hash ------------------------------------
  const { buildServerBundle } = await import(pathToFileURL(BUILDER).href);
  const { out: bundle, hash } = await buildServerBundle(path.join(tmp, 'verifier.mjs'));
  const { build } = await import('esbuild');
  const recorder = path.join(tmp, 'record.mjs');
  await build({
    entryPoints: [path.join(here, 'record.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outfile: recorder,
    logLevel: 'warning',
    loader: { '.css': 'empty' },
    define: { __LOAMLINE_RULES__: JSON.stringify(hash) },
  });
  const tool = (...args) => {
    const r = spawnSync(process.execPath, [recorder, ...args], { encoding: 'utf8', maxBuffer: 1 << 24 });
    if (r.status !== 0) throw new Error(`record.ts ${args[0]} failed: ${r.stderr}`);
    return JSON.parse(r.stdout.trim().split('\n').pop());
  };
  const flow = tool('record', tmp, 'honey_run', 'normal');
  const second = tool('record', tmp, 'red_mesa', 'expert', '3');
  check('recorded real runs', flow.timeCs > 0 && second.timeCs > 0, { flow, second });
  const proof = (zone, level, kind = '') => fs.readFileSync(path.join(tmp, `${zone}-${level}${kind ? `.${kind}` : ''}.proof`));

  // ---- the service with the real bundle ---------------------------------------------------------
  const h = await startHost({ LEADERBOARD_DB: path.join(tmp, 'lb.sqlite'), LB_VERIFIER: bundle }, { waitFor: 'World boards on' });
  try {
    const idleMb = rssMb(h.pid);
    let r = await api(h.port, 'GET', '/api/lb/info');
    check('info carries the bundle\'s rules hash', r.json.rules === hash && r.json.accepting === true, r.json);

    const P = playerId();
    const peak = { mb: idleMb };
    const sampler = setInterval(() => (peak.mb = Math.max(peak.mb, rssMb(h.pid))), 25);
    // Relay pings while the first (cold: the trail is built) check runs.
    const ws = new WebSocket(`ws://127.0.0.1:${h.port}/room/LBREAL?id=pingreal1`);
    await new Promise((res, rej) => {
      ws.on('message', (m) => String(m).includes('welcome') && res());
      ws.on('error', rej);
    });
    const rtts = [];
    let pinging = true;
    const pinger = (async () => {
      while (pinging) {
        const s = performance.now();
        await new Promise((res) => {
          ws.once('message', res);
          ws.send('ping');
        });
        rtts.push(performance.now() - s);
        await sleep(20);
      }
    })();
    let t = performance.now();
    r = await api(h.port, 'POST', '/api/lb/submit', {
      body: proof('honey_run', 'normal'),
      headers: { 'content-type': 'application/octet-stream', 'x-lb-player': P, 'x-lb-name': 'Real%20Rider', 'x-lb-livery': 'c0392b' + 'f1c40f' + '2c3e50' + '111111' + '01' },
    });
    const coldMs = performance.now() - t;
    pinging = false;
    await pinger;
    ws.terminate();
    clearInterval(sampler);
    const s1 = r.json;
    check('a real proof is accepted', r.status === 200 && s1.ok === true && s1.personalBest === true && s1.rank === 1, r);
    check('the board time is the server\'s and equals the game\'s', s1.timeCs === flow.timeCs, { server: s1.timeCs, game: flow.timeCs });
    check('the board key is the trail, its signature, standard conditions and the level', s1.board === `1|honey_run|${flow.sig}|100000|normal`, s1.board);
    const maxRtt = Math.max(...rtts);
    check('relay pings stay fast while a real proof is checked', rtts.length >= 5 && maxRtt < 100, { maxRtt, n: rtts.length });

    r = await api(h.port, 'GET', `/api/lb/board?zone=honey_run&sig=${flow.sig}&cond=100000&level=normal&player=${P}`);
    check('the board lists the server\'s time', r.json.total === 1 && r.json.entries[0].timeCs === flow.timeCs && r.json.entries[0].name === 'Real Rider' && r.json.entries[0].bikeId === flow.bikeId && r.json.you?.rank === 1, r.json);

    r = await api(h.port, 'GET', `/api/lb/ghost/${s1.entryId}`);
    const g = r.status === 200 ? tool('decode', r.json.code) : { ok: false };
    check(
      'the ghost decodes to the same trail, level, time and name',
      g.ok && g.zoneId === 'honey_run' && g.sig === flow.sig && g.level === 'normal' && Math.round(g.time * 100) === flow.timeCs && g.name === 'Real Rider' && g.bikeId === flow.bikeId,
      g,
    );
    check('the ghost carries the submitted livery and today\'s date', g.ok && g.livery.primaryColor.toLowerCase() === '#c0392b' && g.livery.pattern === 'stripes' && g.date === Math.floor(Date.now() / 86_400_000) * 86_400_000, g);
    check('the ghost has samples for the whole run', g.ok && g.samples >= Math.floor((flow.timeCs / 100) * g.hz) - 2, g);

    // warm check: the world is cached
    t = performance.now();
    r = await api(h.port, 'POST', '/api/lb/submit', {
      body: proof('honey_run', 'normal'),
      headers: { 'x-lb-player': P, 'x-lb-name': 'Real%20Rider' },
    });
    const warmMs = performance.now() - t;
    check('the same run again is not a new best', r.json.ok && r.json.personalBest === false && r.json.previousCs === flow.timeCs, r.json);

    // a second trail, level and bike
    r = await api(h.port, 'POST', '/api/lb/submit', { body: proof('red_mesa', 'expert'), headers: { 'x-lb-player': P, 'x-lb-name': 'Real%20Rider' } });
    check('another trail at Expert on another bike', r.json.ok && r.json.timeCs === second.timeCs && r.json.board === `1|red_mesa|${second.sig}|100000|expert`, r.json);
    const twoWorldsMb = rssMb(h.pid);

    // tampered proofs
    const tamper = async (kind) =>
      api(h.port, 'POST', '/api/lb/submit', { body: proof('honey_run', 'normal', kind), headers: { 'x-lb-player': playerId(), 'x-lb-name': 'Forger' } });
    r = await tamper('forged');
    check('a forged snapshot is refused (invalid)', r.status === 422 && r.json.code === 'invalid', r.json);
    r = await tamper('level');
    check('a proof claiming another level is refused (invalid)', r.status === 422 && r.json.code === 'invalid', r.json);
    r = await tamper('garbled');
    check('damaged bytes are refused (invalid)', r.status === 422 && r.json.code === 'invalid', r.json);
    r = await tamper('rules');
    check('another build\'s proof gets rules (409)', r.status === 409 && r.json.code === 'rules', r.json);
    r = await api(h.port, 'GET', `/api/lb/board?zone=honey_run&sig=${flow.sig}&cond=100000&level=normal`);
    check('...and none of them reached the board', r.json.total === 1, r.json.total);

    // throughput with a warm cache
    const n = 6;
    t = performance.now();
    await Promise.all(
      Array.from({ length: n }, () => api(h.port, 'POST', '/api/lb/submit', { body: proof('honey_run', 'normal'), headers: { 'x-lb-player': playerId(), 'x-lb-name': 'Queue', 'x-forwarded-for': '' } })),
    );
    const perProof = (performance.now() - t) / n;
    r = await api(h.port, 'GET', `/api/lb/board?zone=honey_run&sig=${flow.sig}&cond=100000&level=normal`);
    check('queued real proofs all land', r.json.total === 1 + n, r.json.total);

    console.log(
      `  rules ${hash}; ${flow.zoneId} ${(flow.timeCs / 100).toFixed(2)} s run, proof ${(flow.bytes / 1024).toFixed(1)} KB: ` +
        `checked in ${coldMs.toFixed(0)} ms cold, ${warmMs.toFixed(0)} ms warm, ${perProof.toFixed(0)} ms each queued ` +
        `(about ${Math.round(60000 / perProof)} a minute)`,
    );
    console.log(`  relay ping during the cold check: max ${maxRtt.toFixed(1)} ms over ${rtts.length} pings`);
    console.log(`  host RSS: ${idleMb.toFixed(0)} MB idle, ${peak.mb.toFixed(0)} MB peak during the first check, ${twoWorldsMb.toFixed(0)} MB with two trails cached`);
  } finally {
    await h.stop();
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

report('leaderboard real');

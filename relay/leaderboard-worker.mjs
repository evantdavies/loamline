// World boards: the verification worker. Everything that comes from the verifier bundle
// (relay/dist/verifier.mjs, built by tools/verify/build-server-bundle.mjs) runs here and only here:
// the bundle installs its own deterministic Math when imported, which must not touch the relay's
// thread. It keeps its own cache of built worlds and checks one proof at a time: the rider name,
// then a re-run of the physics from the proof's inputs, then the server's own re-run packed as the
// ghost code stored with the entry.
//
//   worker -> main  { t: 'ready', rules, season, keyTemplate } once
//   main -> worker  { id, bytes: ArrayBuffer, nowMs, maxMs, name (raw), livery, date }
//   worker -> main  { t: 'done', id, out }
import { parentPort, workerData } from 'node:worker_threads';

const REQUIRED = ['verifyRun', 'RULES_HASH', 'BOARD_SEASON', 'boardKey', 'encodeRun', 'sanitizeName', 'nameAllowed', 'WorldCache'];

const v = await import(workerData.verifierUrl);
const missing = REQUIRED.filter((k) => !(k in v));
if (missing.length) throw new Error(`the verifier bundle lacks ${missing.join(', ')}`);
const worlds = new v.WorldCache(workerData.worldCache || 2);
// A board key with marks for its four parts, so the relay can make keys for board reads itself.
const keyTemplate = String(v.boardKey(...workerData.keyMarks));
parentPort.postMessage({ t: 'ready', rules: String(v.RULES_HASH), season: Number(v.BOARD_SEASON), keyTemplate });

parentPort.on('message', async (job) => {
  let out;
  try {
    const name = String(v.sanitizeName(job.name));
    if (!name) out = { ok: false, code: 'name', reason: 'empty' };
    else if (!v.nameAllowed(name)) out = { ok: false, code: 'name', reason: 'refused' };
    else {
      const res = await v.verifyRun(new Uint8Array(job.bytes), { nowMs: job.nowMs, worldCache: worlds, maxMs: job.maxMs });
      if (res && res.ok === true) {
        let ghost = null;
        try {
          ghost = await v.encodeRun({ ...res.ghost, name, livery: job.livery, date: job.date });
        } catch (err) {
          // The time stands without a ghost (e.g. a run too long to pack); the board just can't race it.
          console.error('[boards] ghost not packed:', err && err.message ? err.message : err);
        }
        out = {
          ok: true,
          name,
          board: String(v.boardKey(res.zoneId, res.sig, res.cond, res.level)),
          zoneId: res.zoneId,
          sig: res.sig,
          cond: res.cond,
          level: res.level,
          bikeId: res.bikeId,
          timeCs: res.timeCs,
          maxDrift: res.maxDrift,
          verifyMs: res.verifyMs,
          ghost,
        };
      } else {
        out = { ok: false, code: typeof res?.code === 'string' ? res.code : 'format', reason: String(res?.reason ?? 'unreadable proof').slice(0, 200) };
      }
    }
  } catch (err) {
    // verifyRun should never throw; if it does it may be our bug, so the relay gives it a second try.
    out = { ok: false, code: 'error', reason: String(err && err.message ? err.message : err).slice(0, 200) };
  }
  parentPort.postMessage({ t: 'done', id: job.id, out });
});

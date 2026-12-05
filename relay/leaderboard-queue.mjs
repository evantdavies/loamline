// World boards: the main thread's side of the verification worker. One proof at a time, a short
// bounded queue, a time limit per proof, and a fresh worker whenever one dies (crash, out of memory,
// time limit), so nothing a proof does can reach the relay.
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';

const WORKER_FILE = new URL('./leaderboard-worker.mjs', import.meta.url);
/** A worker that fails to start this many times in a row means the bundle is broken: stop accepting. */
const MAX_START_FAILURES = 3;
/** Stand-ins for a board key's four parts (zone, sig, cond, level) in the worker's key template. */
const KEY_MARKS = ['\u0000zone', '\u0000sig', '\u0000cond', '\u0000level'];

/** A board-key function from the worker's template (the bundle's boardKey with marks for its parts). */
export function keyMaker(template) {
  return (...parts) => KEY_MARKS.reduce((key, mark, i) => key.split(mark).join(parts[i]), template);
}

function readSys(f) {
  try {
    return fs.readFileSync(f, 'utf8').trim();
  } catch {
    return null;
  }
}

/**
 * How many times slower than one full core this process is allowed to run, from the container's CPU
 * quota (cgroup v2 `cpu.max`, or v1 `cfs_quota_us`). 1 without a quota; 2 on a half-CPU plan.
 */
export function cpuSlowdown() {
  const read = readSys;
  let quota = NaN;
  const v2 = read('/sys/fs/cgroup/cpu.max');
  if (v2) {
    const [q, p] = v2.split(/\s+/);
    if (q !== 'max') quota = Number(q) / Number(p);
  } else {
    const q = Number(read('/sys/fs/cgroup/cpu/cpu.cfs_quota_us'));
    const p = Number(read('/sys/fs/cgroup/cpu/cpu.cfs_period_us'));
    if (q > 0 && p > 0) quota = q / p;
  }
  return Number.isFinite(quota) && quota > 0 && quota < 1 ? Math.min(8, 1 / quota) : 1;
}

/** The container's memory limit in bytes (cgroup v2 `memory.max` or v1), or null when there is none. */
export function memoryLimit() {
  const v = Number(readSys('/sys/fs/cgroup/memory.max') ?? readSys('/sys/fs/cgroup/memory/memory.limit_in_bytes'));
  // v1 reports "no limit" as a huge number.
  return Number.isFinite(v) && v > 0 && v < 2 ** 50 ? v : null;
}

export class VerifyQueue {
  /**
   * @param {{ verifierUrl: string, timeoutMs: number, maxQueue: number, heapMb: number, worldCache?: number, log: (s: string) => void }} o
   */
  constructor(o) {
    this.o = o;
    this.worker = null;
    this.ready = false;
    this.waiting = [];
    this.current = null;
    this.seq = 0;
    this.startFailures = 0;
    this.restartTimer = null;
    this.closed = false;
    this.onReady = null;
    this.firstReady = new Promise((resolve, reject) => {
      this.onReady = resolve;
      this.onDead = reject;
    });
  }

  /**
   * Starts the worker; resolves with the bundle's { rules, season, keyTemplate } once it has loaded
   * the verifier, rejects if it never does.
   */
  start() {
    this.spawn();
    return this.firstReady;
  }

  /** False once the worker can't be started at all (broken bundle): submits are refused as busy. */
  get accepting() {
    return !this.closed && (this.ready || this.startFailures < MAX_START_FAILURES);
  }

  /** Jobs queued or running. */
  get depth() {
    return this.waiting.length + (this.current ? 1 : 0);
  }

  spawn() {
    if (this.closed) return;
    const w = new Worker(WORKER_FILE, {
      workerData: { verifierUrl: this.o.verifierUrl, worldCache: this.o.worldCache, keyMarks: KEY_MARKS },
      // An out-of-memory proof kills the worker, not the process.
      resourceLimits: { maxOldGenerationSizeMb: this.o.heapMb },
    });
    this.worker = w;
    let wasReady = false;
    w.on('message', (m) => {
      if (w !== this.worker || !m) return;
      if (m.t === 'ready') {
        wasReady = true;
        this.ready = true;
        this.startFailures = 0;
        this.onReady?.({ rules: m.rules, season: m.season, keyTemplate: m.keyTemplate });
        this.onReady = null;
        this.pump();
      } else if (m.t === 'done' && this.current && this.current.id === m.id) {
        this.finish(m.out);
      }
    });
    w.on('error', (err) => {
      if (w === this.worker) this.o.log(`[boards] verifier worker failed: ${err && err.message ? err.message : err}`);
    });
    w.on('exit', () => {
      if (w !== this.worker) return;
      this.worker = null;
      this.ready = false;
      if (this.current) {
        const timedOut = this.current.timedOut;
        this.finish({ ok: false, code: timedOut ? 'timeout' : 'crash', reason: timedOut ? 'took too long to check' : 'the checker stopped' });
      }
      if (this.closed) return;
      if (!wasReady) this.startFailures++;
      if (!this.accepting) {
        this.o.log('[boards] the verifier will not start; refusing runs until the server restarts');
        this.onDead?.(new Error('verifier worker would not start'));
        for (const j of this.waiting.splice(0)) j.resolve({ ok: false, code: 'busy', reason: 'checker unavailable' });
        return;
      }
      // Right away after a crash mid-proof; backing off while it won't start at all.
      const delay = wasReady ? 100 : Math.min(30_000, 1000 * 2 ** (this.startFailures - 1));
      this.restartTimer = setTimeout(() => {
        this.restartTimer = null;
        this.spawn();
      }, delay);
    });
  }

  /**
   * Queues a proof. Resolves with the worker's answer, or { ok: false, code } where code is 'busy'
   * (queue full or checker down), 'timeout', 'crash' or 'gone' (the caller left before its turn).
   * @param {{ bytes: Uint8Array, nowMs: number, name: string, livery: object, date: number }} job
   * @param {() => boolean} gone true when nobody is waiting for the answer any more
   */
  run(job, gone) {
    if (!this.accepting) return Promise.resolve({ ok: false, code: 'busy', reason: 'checker unavailable' });
    if (this.depth >= this.o.maxQueue) return Promise.resolve({ ok: false, code: 'busy', reason: 'queue full' });
    return new Promise((resolve) => {
      this.waiting.push({ id: ++this.seq, job, gone, resolve, timer: null, timedOut: false, startedAt: 0 });
      this.pump();
    });
  }

  pump() {
    while (!this.current && this.ready && this.worker && this.waiting.length) {
      const j = this.waiting.shift();
      if (j.gone()) {
        j.resolve({ ok: false, code: 'gone', reason: 'client left' });
        continue;
      }
      this.current = j;
      j.startedAt = Date.now();
      // A private copy: the request body may share its memory with Node's buffer pool, and the
      // transfer detaches what it sends.
      const bytes = new Uint8Array(j.job.bytes.length);
      bytes.set(j.job.bytes);
      const { nowMs, name, livery, date } = j.job;
      // The verifier stops itself at maxMs (it checks the clock between steps); terminating the
      // thread is the backstop for anything that never gets back to that check.
      const maxMs = this.o.timeoutMs;
      this.worker.postMessage({ id: j.id, bytes: bytes.buffer, nowMs, maxMs, name, livery, date }, [bytes.buffer]);
      j.timer = setTimeout(() => {
        if (this.current !== j) return;
        j.timedOut = true;
        // Nothing more goes to this thread, even if its answer lands before it stops.
        this.ready = false;
        this.worker?.terminate().catch(() => {});
      }, maxMs + Math.max(5000, maxMs / 2));
    }
  }

  finish(out) {
    const j = this.current;
    if (!j) return;
    this.current = null;
    clearTimeout(j.timer);
    j.resolve({ ...out, wallMs: Date.now() - j.startedAt });
    // Let the exit handler restart a dead worker first; pump() waits for 'ready'.
    queueMicrotask(() => this.pump());
  }

  async close() {
    this.closed = true;
    clearTimeout(this.restartTimer);
    for (const j of this.waiting.splice(0)) j.resolve({ ok: false, code: 'busy', reason: 'server stopping' });
    if (this.current) {
      clearTimeout(this.current.timer);
      this.current.resolve({ ok: false, code: 'busy', reason: 'server stopping' });
      this.current = null;
    }
    const w = this.worker;
    this.worker = null;
    if (w) await w.terminate().catch(() => {});
  }
}

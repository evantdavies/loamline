// A stand-in for relay/dist/verifier.mjs with the same exports, so the board service can be tested
// without the physics: a "proof" here is JSON saying what the verifier should answer, and how slowly.
//
//   { rules, zoneId, sig, cond, level, bikeId, timeCs }      verifies as that run
//   fail: '<code>'                                           answers { ok: false, code }
//   spinMs: n                                                blocks its thread for n ms (up to opts.maxMs)
//   hang | crash | oom | throw: true                         never answers / kills / exhausts the worker / throws
export const RULES_HASH = 'stub0000rules000';
export const BOARD_SEASON = 1;

export function boardKey(zoneId, sig, cond, level) {
  return `${BOARD_SEASON}|${zoneId}|${sig}|${cond}|${level}`;
}

export function sanitizeName(raw) {
  if (typeof raw !== 'string') return '';
  return Array.from(raw.replace(/[\p{Cc}\p{Cf}<>&"'`\\]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 16).join('').trim();
}

export function nameAllowed(name) {
  return !/b[a@4]dw[o0]rd/i.test(name);
}

export class WorldCache {
  constructor() {
    this.size = 0;
  }
}

export async function encodeRun(run) {
  return 'stub' + Buffer.from(JSON.stringify({ zoneId: run.zoneId, sig: run.sig, time: run.time, name: run.name, livery: run.livery, date: run.date, level: run.level })).toString('base64url');
}

export async function verifyRun(bytes, opts = {}) {
  let p;
  try {
    p = JSON.parse(Buffer.from(bytes).toString('utf8'));
  } catch {
    return { ok: false, code: 'format', reason: 'not a stub proof' };
  }
  if (!p || typeof p !== 'object') return { ok: false, code: 'format', reason: 'not a stub proof' };
  if (p.rules !== RULES_HASH) return { ok: false, code: 'rules', reason: 'rules hash differs' };
  if (p.spinMs) {
    // A synchronous re-run that, like the real one, gives up at opts.maxMs.
    const t0 = Date.now();
    while (Date.now() - t0 < p.spinMs) {
      if (Date.now() - t0 > (opts.maxMs ?? 20000)) return { ok: false, code: 'limits', reason: 'run took too long to check' };
    }
  }
  if (p.hang) for (;;) {
    /* never returns */
  }
  if (p.crash) {
    setImmediate(() => {
      throw new Error('stub verifier crashed');
    });
    return new Promise(() => {});
  }
  if (p.oom) {
    const hog = [];
    for (;;) hog.push(new Array(1e6).fill(hog.length));
  }
  if (p.throw) throw new Error('stub verifier bug');
  if (p.fail) return { ok: false, code: p.fail, reason: `stub ${p.fail}` };
  if (!(opts.worldCache instanceof WorldCache)) return { ok: false, code: 'format', reason: 'no world cache' };
  opts.worldCache.size++;
  const upgrades = { fork: 1, shock: 1, tires: 1, brakes: 1 };
  return {
    ok: true,
    zoneId: p.zoneId,
    sig: p.sig,
    cond: p.cond,
    level: p.level,
    bikeId: p.bikeId,
    upgrades,
    timeCs: p.timeCs,
    maxDrift: 0,
    verifyMs: p.spinMs ?? 1,
    ghost: { zoneId: p.zoneId, sig: p.sig, time: p.timeCs / 100, score: 0, bikeId: p.bikeId, upgrades, hz: 10, f: [], cond: p.cond, level: p.level },
  };
}

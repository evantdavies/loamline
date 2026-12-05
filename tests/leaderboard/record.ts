/**
 * Helper for tests/leaderboard/real.test.mjs, bundled by it with the same rules hash as the server
 * bundle under test. Records real proofs in Node with tests/verify/ride.ts (the game's autopilot on
 * the engine's own step path and recorder), makes tampered copies, and decodes ghost codes.
 *
 *   record <outDir> <zoneId|daily> <level> [bike]
 *                                            -> <outDir>/<zone>-<level>.proof (+ tampered copies) and a JSON line;
 *                                               'daily' rides today's trail of the day in its own condition
 *   decode <code>                            -> the decoded ghost as a JSON line
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { decodeRun } from '../../src/share/codec';
import { decodeProof, encodeProof } from '../../src/verify/proof';
import { boardCondition, type BoardLevel } from '../../src/verify/rules';
import { dailyZoneId } from '../../src/world/TrailGen';
import { ride } from '../verify/ride';

async function record(outDir: string, which: string, level: BoardLevel, bike: number): Promise<void> {
  const zoneId = which === 'daily' ? dailyZoneId() : which;
  const t0 = performance.now();
  const r = ride(zoneId, { level, bike, cond: boardCondition(zoneId) });
  const rideMs = performance.now() - t0;
  if (!r.finished || !r.bytes) throw new Error(`${zoneId}: the autopilot did not finish`);
  const base = join(outDir, `${which}-${level}`);
  writeFileSync(`${base}.proof`, r.bytes);

  const p = await decodeProof(r.bytes);
  if (!p) throw new Error('own proof does not decode');
  const re = (meta: typeof p.meta, snaps = p.snapshots): Uint8Array => encodeProof(meta, p.inputs, p.events, snaps);

  // A forged snapshot: the middle one with the rider's numbers nudged (0.1 %), far beyond any drift.
  const mid = Math.floor(p.snapshots.length / 2);
  const forged = p.snapshots.map((s, i) => (i === mid ? { step: s.step, state: s.state.map((x) => (Number.isInteger(x) ? x : x * 1.001)) } : s));
  writeFileSync(`${base}.forged.proof`, re(p.meta, forged));
  // Another build's proof.
  writeFileSync(`${base}.rules.proof`, re({ ...p.meta, rules: '0123456789abcdef' }));
  // Another level than ridden.
  const other: BoardLevel = level === 'expert' ? 'normal' : 'expert';
  writeFileSync(`${base}.level.proof`, re({ ...p.meta, level: other }));
  // Bytes damaged in transit.
  const garbled = r.bytes.slice();
  garbled[Math.floor(garbled.length / 2)] ^= 0x5a;
  writeFileSync(`${base}.garbled.proof`, garbled);

  console.log(
    JSON.stringify({
      zoneId,
      level,
      sig: p.meta.sig,
      cond: p.meta.cond,
      bikeId: p.meta.bikeId,
      timeCs: r.timeCs,
      steps: r.steps,
      rewinds: r.rewinds,
      bytes: r.bytes.length,
      rideMs: Math.round(rideMs),
      proof: `${base}.proof`,
    }),
  );
}

async function decode(code: string): Promise<void> {
  const d = await decodeRun(code);
  if (!d.ok) {
    console.log(JSON.stringify({ ok: false, reason: d.reason }));
    return;
  }
  const g = d.run;
  console.log(
    JSON.stringify({ ok: true, zoneId: g.zoneId, sig: g.sig, cond: g.cond ?? null, level: g.level ?? 'easy', name: g.name, time: g.time, bikeId: g.bikeId, date: g.date, livery: g.livery, samples: g.f.length / 7, hz: g.hz }),
  );
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'record') await record(args[0], args[1], args[2] as BoardLevel, Number(args[3] ?? 0));
else if (cmd === 'decode') await decode(args[0]);
else throw new Error('usage: record <outDir> <zoneId> <level> [bike] | decode <code>');

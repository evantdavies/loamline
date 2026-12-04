#!/usr/bin/env node
// Bundle a TypeScript simulator script with esbuild and run it in Node.
//   node tools/sim/run.mjs tools/sim/measure.ts [args...]
//   node tools/sim/run.mjs tools/sim/ride.ts honey_run coast
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const entry = process.argv[2];
if (!entry) {
  console.error('usage: node tools/sim/run.mjs <script.ts> [args...]');
  process.exit(2);
}
const out = mkdtempSync(join(tmpdir(), 'loamline-sim-'));
try {
  const file = join(out, 'sim.mjs');
  await build({ entryPoints: [resolve(entry)], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: file, sourcemap: 'inline', logLevel: 'warning', loader: { '.css': 'empty' } });
  const res = spawnSync(process.execPath, ['--enable-source-maps', file, ...process.argv.slice(3)], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

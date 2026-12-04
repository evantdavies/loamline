#!/usr/bin/env node
// trailcheck: build a trail, ride it with the reference rider, and report every jump, every corner
// and the speed and grade profile. See tools/trailcheck/README.md.
//   node tools/trailcheck/run.mjs honey_run
//   node tools/trailcheck/run.mjs slate_works --bike 2 --level normal --json out.json
//   node tools/trailcheck/run.mjs --piece tabletop --v 9.5 --grade -0.1
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'loamline-trailcheck-'));
try {
  const file = join(out, 'check.mjs');
  await build({ entryPoints: [join(here, 'check.ts')], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: file, sourcemap: 'inline', logLevel: 'warning', loader: { '.css': 'empty' } });
  const res = spawnSync(process.execPath, ['--enable-source-maps', file, ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

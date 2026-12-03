#!/usr/bin/env node
// Generated-trail unit tests: bundles tests/trailgen/*.test.ts with esbuild and runs them with
// node:test, twice, in two very different time zones (ids must not depend on the local clock).
// Usage: node tests/trailgen/run.mjs
// The physics ride-through of 300+ trails is separate (slower): node tests/trailgen/ride-matrix.mjs gen:300
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-trailgen-tests-'));
let status = 0;
try {
  await build({ entryPoints: entries, bundle: true, platform: 'node', format: 'esm', target: 'node22', outdir: out, outExtension: { '.js': '.mjs' }, sourcemap: 'inline', logLevel: 'warning' });
  const files = readdirSync(out).filter((f) => f.endsWith('.mjs')).map((f) => join(out, f));
  for (const tz of ['UTC', 'Pacific/Chatham']) {
    console.log(`# TZ=${tz}`);
    const res = spawnSync(process.execPath, ['--enable-source-maps', '--test', ...files], { stdio: 'inherit', env: { ...process.env, TZ: tz } });
    status ||= res.status ?? 1;
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
process.exitCode = status;

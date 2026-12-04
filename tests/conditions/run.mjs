#!/usr/bin/env node
// Unit tests for riding conditions: bundles tests/conditions/*.test.ts with esbuild and runs them
// with node:test. Usage: node tests/conditions/run.mjs [filter]
// The completability sweep is separate (slow): node tests/conditions/completable.mjs --builtin --gen 60
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-cond-tests-'));
try {
  await build({ entryPoints: entries, bundle: true, platform: 'node', format: 'esm', target: 'node22', outdir: out, outExtension: { '.js': '.mjs' }, sourcemap: 'inline', logLevel: 'warning' });
  const files = readdirSync(out).filter((f) => f.endsWith('.mjs')).map((f) => join(out, f));
  const args = ['--enable-source-maps', '--test'];
  if (process.argv[2]) args.push(`--test-name-pattern=${process.argv[2]}`);
  const res = spawnSync(process.execPath, [...args, ...files], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

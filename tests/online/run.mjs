#!/usr/bin/env node
// World boards client unit tests: bundles tests/online/*.test.ts with esbuild and runs them with
// node:test (fetch and localStorage are mocked; nothing touches the network).
// Usage: node tests/online/run.mjs [filter]   (filter matches test names)
// The browser end-to-end test is tests/online/e2e.mjs.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-online-tests-'));
try {
  await build({ entryPoints: entries, bundle: true, platform: 'node', format: 'esm', target: 'node22', outdir: out, outExtension: { '.js': '.mjs' }, sourcemap: 'inline', logLevel: 'error', loader: { '.css': 'empty' } });
  const files = readdirSync(out).filter((f) => f.endsWith('.mjs')).map((f) => join(out, f));
  const args = ['--enable-source-maps', '--test'];
  if (process.argv[2]) args.push(`--test-name-pattern=${process.argv[2]}`);
  const res = spawnSync(process.execPath, [...args, ...files], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

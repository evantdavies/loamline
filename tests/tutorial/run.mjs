#!/usr/bin/env node
// Runs the skills-park tests: bundles tests/tutorial/*.test.ts with esbuild into a temp directory and
// runs them with node:test. Usage: node tests/tutorial/run.mjs [filter]   (filter matches test names)
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here)
  .filter((f) => f.endsWith('.test.ts'))
  .map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-tutorial-tests-'));
try {
  await build({
    entryPoints: entries,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outdir: out,
    outExtension: { '.js': '.mjs' },
    sourcemap: 'inline',
    logLevel: 'warning',
  });
  const files = readdirSync(out)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => join(out, f));
  const args = ['--enable-source-maps', '--test', '--test-concurrency=4'];
  if (process.argv[2]) args.push(`--test-name-pattern=${process.argv[2]}`);
  const res = spawnSync(process.execPath, [...args, ...files], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

#!/usr/bin/env node
// Saved-data migration tests (src/data/migration.ts): old profile shapes in, expected profile out.
// Bundles tests/migration/*.test.ts with esbuild and runs them with node:test.
// Usage: npm run test:migration   (or node tests/migration/run.mjs)
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-migration-tests-'));
let status = 0;
try {
  await build({ entryPoints: entries, bundle: true, platform: 'node', format: 'esm', target: 'node22', outdir: out, outExtension: { '.js': '.mjs' }, sourcemap: 'inline', logLevel: 'warning' });
  const files = readdirSync(out).filter((f) => f.endsWith('.mjs')).map((f) => join(out, f));
  const res = spawnSync(process.execPath, ['--enable-source-maps', '--test', ...files], { stdio: 'inherit' });
  status = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}
process.exitCode = status;

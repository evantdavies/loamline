// World-board proofs and the server's verifier: bundles tests/verify/*.test.ts with esbuild (with the
// real rules hash baked in, as in a deploy), builds the server bundle (tools/verify/
// build-server-bundle.mjs) next to them, and runs them with node:test.
// Usage: node tests/verify/run.mjs [name filter]
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rulesHash } from '../../tools/verify/rules-hash.mjs';
import { buildServerBundle } from '../../tools/verify/build-server-bundle.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const entries = readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => join(here, f));
const out = mkdtempSync(join(tmpdir(), 'loamline-verify-tests-'));
try {
  const hash = await rulesHash();
  const bundle = join(out, 'server', 'verifier.mjs');
  await buildServerBundle(bundle);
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
    loader: { '.css': 'empty' },
    define: { __LOAMLINE_RULES__: JSON.stringify(hash) },
  });
  const files = readdirSync(out).filter((f) => f.endsWith('.mjs')).map((f) => join(out, f));
  const args = ['--enable-source-maps', '--test', '--test-concurrency=1'];
  if (process.argv[2]) args.push(`--test-name-pattern=${process.argv[2]}`);
  const res = spawnSync(process.execPath, [...args, ...files], { stdio: 'inherit', env: { ...process.env, LOAMLINE_VERIFIER: bundle } });
  process.exitCode = res.status ?? 1;
} finally {
  rmSync(out, { recursive: true, force: true });
}

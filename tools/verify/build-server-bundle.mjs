/**
 * Build the world-board verifier for the server: src/verify/server-entry.ts bundled into
 * relay/dist/verifier.mjs (Node ESM, three.js included, no DOM), with RULES_HASH baked in (see
 * rules-hash.mjs). The relay imports it when LEADERBOARD_DB is set. Run it whenever the site is
 * built for deploying: the site and the server must carry the same hash.
 *
 * Usage: node tools/verify/build-server-bundle.mjs [--out relay/dist/verifier.mjs]
 */
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENTRY, ROOT, rulesHash } from './rules-hash.mjs';

export async function buildServerBundle(out = join(ROOT, 'relay', 'dist', 'verifier.mjs')) {
  const hash = await rulesHash();
  mkdirSync(dirname(out), { recursive: true });
  await build({
    entryPoints: [join(ROOT, ENTRY)],
    absWorkingDir: ROOT,
    outfile: out,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'warning',
    loader: { '.css': 'empty' },
    define: { __LOAMLINE_RULES__: JSON.stringify(hash) },
    banner: { js: `// Loamline world-board verifier, rules ${hash}. Built by tools/verify/build-server-bundle.mjs: do not edit.` },
  });
  return { out, hash };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--out');
  const { out, hash } = await buildServerBundle(i > 0 ? resolve(process.argv[i + 1]) : undefined);
  console.log(`${out} (rules ${hash})`);
}

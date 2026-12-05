/**
 * RULES_HASH: a fingerprint of everything the world-board verifier is built from. It covers every
 * file under src/ that src/verify/server-entry.ts imports (found with an esbuild metafile), hashed in
 * sorted path order (path, then contents), sha-256, first 16 hex characters. The game's build
 * (vite.config.ts) and the server bundle (build-server-bundle.mjs) both bake it in as the define
 * `__LOAMLINE_RULES__`, so a proof is only checked by a server built from the same physics.
 *
 * Usage: node tools/verify/rules-hash.mjs [--files]   (prints the hash, or the hashed files)
 */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ENTRY = 'src/verify/server-entry.ts';

/** The src/ files the verifier bundle is made of, relative to the project root, sorted. */
export async function verifierSources(root = ROOT) {
  const res = await build({
    entryPoints: [join(root, ENTRY)],
    absWorkingDir: root,
    bundle: true,
    write: false,
    metafile: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'silent',
    loader: { '.css': 'empty' },
    outfile: 'verifier.mjs',
  });
  return Object.keys(res.metafile.inputs)
    .map((p) => p.replace(/\\/g, '/'))
    .filter((p) => p.startsWith('src/'))
    .sort();
}

/** The hash (16 hex characters). */
export async function rulesHash(root = ROOT) {
  const h = createHash('sha256');
  for (const p of await verifierSources(root)) {
    h.update(p);
    h.update('\0');
    h.update(readFileSync(join(root, p)));
    h.update('\0');
  }
  return h.digest('hex').slice(0, 16);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--files')) console.log((await verifierSources()).join('\n'));
  else console.log(await rulesHash());
}

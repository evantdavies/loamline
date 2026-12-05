#!/usr/bin/env node
// World-board tests: the service against a stub verifier, then (when the verifier bundle can be
// built) real recorded proofs against the real bundle.
//
//   node tests/leaderboard/run.mjs            both
//   node tests/leaderboard/run.mjs service    stub only
//   node tests/leaderboard/run.mjs real       real bundle only
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const only = process.argv[2];
let failed = 0;
for (const [name, file] of [
  ['service', 'service.test.mjs'],
  ['real', 'real.test.mjs'],
]) {
  if (only && only !== name) continue;
  const res = spawnSync(process.execPath, [path.join(here, file)], { stdio: 'inherit' });
  if (res.status !== 0) failed++;
}
process.exitCode = failed ? 1 : 0;

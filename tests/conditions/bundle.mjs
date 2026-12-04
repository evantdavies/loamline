// Bundle a sim entry into a directory. Usage: node bundle.mjs <outdir> [entry.ts]
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
export async function bundle(outdir, entry = join(here, 'sim-entry.ts'), name = 'sim.mjs') {
  await build({ entryPoints: [entry], outfile: join(outdir, name), bundle: true, format: 'esm', platform: 'node', target: 'node22', logLevel: 'error' });
  return join(outdir, name);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(await bundle(process.argv[2], process.argv[3]));

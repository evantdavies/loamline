// Bundle the simulation entry into a directory. Usage: node bundle.mjs <outdir>
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
export async function bundle(outdir) {
  await build({
    entryPoints: [join(here, 'sim-entry.ts')],
    outfile: join(outdir, 'sim.mjs'),
    bundle: true, format: 'esm', platform: 'node', target: 'node22', logLevel: 'error',
  });
  return join(outdir, 'sim.mjs');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(await bundle(process.argv[2]));
}

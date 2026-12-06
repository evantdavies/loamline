/**
 * Build step for the service worker (Vite plugin, used by vite.config.ts).
 *
 * After the bundle is written it emits `sw.js` next to index.html: the hand-written worker in
 * src/pwa/service-worker.js with the precache list and a version hash prepended. The list is every
 * file of this build (index.html, the hashed JS / CSS including lazy chunks) plus the public files,
 * except the recorded soundtrack under music/ and the theme ambience under sfx/amb_* (both cached
 * on first play instead).
 *
 * Kill switch: LOAMLINE_SW=off builds a worker that deletes Loamline's caches and unregisters itself
 * (and the page unregisters too: see src/pwa/pwa.ts). Ship that once to get every player off a
 * broken worker, then go back to normal builds.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

const KILL_SWITCH = `/* Loamline service worker: kill switch. Removes Loamline's caches and unregisters. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('loamline-')) await caches.delete(key);
    await self.registration.unregister();
  })());
});
`;

function listFiles(dir: string, base = dir): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listFiles(full, base));
    else if (ent.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

export function serviceWorker(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'loamline-service-worker',
    apply: 'build',
    configResolved(c) {
      config = c;
    },
    writeBundle(options, bundle) {
      const outDir = options.dir ?? config.build.outDir;
      const killed = (process.env.LOAMLINE_SW ?? '').toLowerCase() === 'off';
      if (killed) {
        fs.writeFileSync(path.join(outDir, 'sw.js'), KILL_SWITCH);
        return;
      }
      // Theme ambience (sfx/amb_*) is cached on first use, like the music; the bike and weather sounds are precached.
      const skip = (f: string): boolean => f.startsWith('music/') || f.startsWith('sfx/amb_') || f === 'sw.js' || f.endsWith('.map') || f.startsWith('.');
      const built = Object.keys(bundle).filter((f) => !skip(f));
      const pub = config.publicDir ? listFiles(config.publicDir).filter((f) => !skip(f)) : [];
      const files = Array.from(new Set([...built, ...pub])).sort();
      const hash = createHash('sha256');
      for (const f of files) {
        hash.update(f);
        const p = path.join(outDir, f);
        if (fs.existsSync(p)) hash.update(fs.readFileSync(p));
      }
      const src = fs.readFileSync(path.resolve(config.root, 'src/pwa/service-worker.js'), 'utf8');
      hash.update(src);
      const version = hash.digest('hex').slice(0, 12);
      const head = `const LL_VERSION = ${JSON.stringify(version)};\nconst LL_PRECACHE = ${JSON.stringify(files)};\n`;
      fs.writeFileSync(path.join(outDir, 'sw.js'), head + src);
      config.logger.info(`sw.js: ${files.length} files precached, version ${version}`);
    },
  };
}

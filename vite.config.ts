import { defineConfig } from 'vite';
import { serviceWorker } from './tools/pwa/swPlugin';
import { rulesHash } from './tools/verify/rules-hash.mjs';

// Build label (menu corner, update notice) and the service-worker kill switch: see tools/pwa/swPlugin.ts.
process.env.VITE_LOAMLINE_BUILD ||= process.env.LOAMLINE_BUILD || new Date().toISOString().slice(0, 16).replace('T', ' ');
process.env.VITE_LOAMLINE_SW = process.env.LOAMLINE_SW || '';

export default defineConfig(async () => ({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5175,
    host: true,
  },
  // World boards: the fingerprint of the physics this build carries (tools/verify/rules-hash.mjs). A
  // run's proof is only checked by a server bundle with the same one (build-server-bundle.mjs).
  define: {
    __LOAMLINE_RULES__: JSON.stringify(await rulesHash()),
  },
  plugins: [serviceWorker()],
}));

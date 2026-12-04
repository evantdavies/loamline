import { defineConfig } from 'vite';
import { serviceWorker } from './tools/pwa/swPlugin';

// Build label (menu corner, update notice) and the service-worker kill switch: see tools/pwa/swPlugin.ts.
process.env.VITE_LOAMLINE_BUILD ||= process.env.LOAMLINE_BUILD || new Date().toISOString().slice(0, 16).replace('T', ' ');
process.env.VITE_LOAMLINE_SW = process.env.LOAMLINE_SW || '';

export default defineConfig({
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
  plugins: [serviceWorker()],
});

import { defineConfig } from 'vite';

// base './' damit der Build auf GitHub Pages (Unterpfad /<repo>/) ohne weitere Konfiguration läuft.
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: { manualChunks: { phaser: ['phaser'] } },
    },
  },
});

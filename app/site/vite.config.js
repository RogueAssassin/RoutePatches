import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The finished static site is written to ../dist (the app folder's dist),
// so any static web server can serve it.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 },
});

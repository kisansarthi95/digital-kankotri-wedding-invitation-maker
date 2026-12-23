import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Built into public/designs/atelier/ with relative paths, so it works under any folder
// and with the <base href> the builder adds.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../../public/designs/atelier',
    emptyOutDir: true,
    assetsDir: 'build',
  },
  server: { port: 3000, open: false },
});

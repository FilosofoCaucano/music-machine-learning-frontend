import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // The same build works at any address, such as a GitHub Pages folder.
  plugins: [react()],
  worker: { format: 'es' },
  build: { assetsInlineLimit: 0 },
});

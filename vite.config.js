import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src-olivier',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 8192,
    target: 'es2020',
  },
});

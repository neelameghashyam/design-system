import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import { cssLayer } from '../../tools/css-layer.mjs';

export default defineConfig({
  plugins: [vue()],
  css: {
    postcss: { plugins: [cssLayer()] },
    preprocessorOptions: {
      scss: { api: 'modern-compiler' },
    },
  },
 resolve: {
  alias: {
    '@neelameghashyam/ui-kit/styles': resolve(import.meta.dirname, '../ui-kit/src/styles/main.scss'),
    '@neelameghashyam/ui-kit': resolve(import.meta.dirname, '../ui-kit/src/index.ts'),
  },
},
  root: import.meta.dirname,
  build: {
    outDir: resolve(import.meta.dirname, '../../dist/playground'),
    emptyOutDir: true,
  },
});

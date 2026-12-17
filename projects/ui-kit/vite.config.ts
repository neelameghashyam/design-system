import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { cssLayer } from '../../tools/css-layer.mjs';

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: resolve(import.meta.dirname, '../../tsconfig.json'),
      outDir: resolve(import.meta.dirname, 'dist'),
      cleanVueFileName: true,
      exclude: ['**/*.stories.ts', '**/*.spec.ts'],
    }),
  ],
  css: {
    postcss: { plugins: [cssLayer()] },
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    outDir: resolve(import.meta.dirname, 'dist'),
    rollupOptions: {
      external: [/^vue$/, /^reka-ui/, /^@internationalized\//],
      output: {
        // Vite emits the library's single CSS bundle as `index.css` by default —
        // package.json's "./styles" export points there. Rename this fn's output
        // if you want a different file name (keep package.json in sync).
      },
    },
    cssCodeSplit: false,
  },
  resolve: {
    alias: { '@': resolve(import.meta.dirname, 'src') },
  },
});

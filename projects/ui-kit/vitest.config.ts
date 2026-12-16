import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

const BROWSER_TESTS = '**/*.browser.spec.ts';

/** Only matters when something fails. CI machines can be several times slower. */
const SLOW_MACHINE = 60_000;

export default defineConfig({
  root: __dirname,
  plugins: [vue()],
  css: { preprocessorOptions: { scss: { api: 'modern-compiler' } } },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      // For the playground, which is tested as a whole app.
      '@neelameghashyam/ui-kit': resolve(__dirname, 'src/index.ts'),
      // Stories use template strings, which need Vue's runtime compiler.
      vue: 'vue/dist/vue.esm-bundler.js',
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          testTimeout: SLOW_MACHINE,
          include: ['{src,test}/**/*.spec.ts'],
          exclude: [BROWSER_TESTS],
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: [BROWSER_TESTS],
          testTimeout: SLOW_MACHINE,
          expect: { poll: { timeout: 10_000 } },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            viewport: { width: 900, height: 600 },
            screenshotFailures: false,
          },
        },
      },
    ],
  },
});

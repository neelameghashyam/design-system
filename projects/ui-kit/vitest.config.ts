import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import { resolve } from 'path';
import { defineConfig } from 'vitest/config';
import { cssLayer } from '../../tools/css-layer.mjs';
import type { BrowserCommand } from 'vitest/node';

const BROWSER_TESTS = '**/*.browser.spec.ts';

/** Only matters when something fails. CI machines can be several times slower. */
const SLOW_MACHINE = 60_000;

/**
 * Browsers for the browser tests: `BROWSERS=chromium,firefox,webkit`. CI runs all
 * three. Locally Chromium is the default, because it is the quickest.
 */
/** Lets a test switch on high-contrast mode, reduced motion or a colour scheme. */
const emulateMedia: BrowserCommand<[Parameters<import('playwright').Page['emulateMedia']>[0]]> = async ({ page }, media) => {
  await page.emulateMedia(media);
};

/** Moves the mouse, which stays where the last test left it. */
const movePointer: BrowserCommand<[number, number]> = async ({ page }, x, y) => {
  await page.mouse.move(x, y);
};

const BROWSERS = (process.env.BROWSERS ?? 'chromium').split(',').map((name) => ({
  browser: name.trim() as 'chromium' | 'firefox' | 'webkit',
}));

export default defineConfig({
  root: import.meta.dirname,
  plugins: [vue()],
  css: { postcss: { plugins: [cssLayer()] }, preprocessorOptions: { scss: { api: 'modern-compiler' } } },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      // For the playground, which is tested as a whole app.
      '@neelameghashyam/ui-kit': resolve(import.meta.dirname, 'src/index.ts'),
      // Stories use template strings, which need Vue's runtime compiler.
      vue: 'vue/dist/vue.esm-bundler.js',
    },
  },
  test: {
    // Pictures of failed screenshot comparisons, for CI to keep.
    attachmentsDir: resolve(import.meta.dirname, '../../dist/test-attachments'),
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/*.ts'],
      exclude: ['**/*.stories.ts', '**/*.spec.ts'],
      reporter: ['text-summary', 'html'],
      reportsDirectory: resolve(import.meta.dirname, '../../dist/coverage'),
      // Just under today's numbers, so they can only go up. Raise them as tests grow.
      thresholds: { statements: 90, branches: 87, functions: 93, lines: 96 },
    },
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
            instances: BROWSERS,
            commands: { emulateMedia, movePointer },
            viewport: { width: 900, height: 600 },
            screenshotFailures: false,
          },
        },
      },
    ],
  },
});

/**
 * Compares every story, in both themes, with its approved screenshot, so a change that
 * alters how a component looks can't go unnoticed.
 *
 * Fonts render differently on each system, so the approved screenshots come from the
 * Linux machines CI runs on, and the test runs only there. To approve new ones, run the
 * "Update screenshots" workflow on the branch. See CONTRIBUTING.md.
 */
import { composeStories, setProjectAnnotations } from '@storybook/vue3-vite';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import type { Component } from 'vue';
import * as preview from '../.storybook/preview';

type StoryModule = Parameters<typeof composeStories>[0] & { default: { title: string } };

const supported = server.platform === 'linux' && server.browser === 'chromium';

setProjectAnnotations([preview]);

// Runs after Vue has unmounted: hooks after a test run last-registered first.
afterEach(() => {
  document.body.innerHTML = '';
  delete document.documentElement.dataset.theme;
});
enableAutoUnmount(afterEach);

// Still pictures: no motion, no blinking caret, and the same day every time. The
// mouse stays where earlier tests left it, so nothing may show a hover state.
const still = document.createElement('style');
still.textContent = `*, *::before, *::after {
  transition: none !important;
  animation: none !important;
  caret-color: transparent !important;
  pointer-events: none !important;
}`;

beforeAll(async () => {
  document.head.append(still);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-03-16T10:00:00Z'));
  await page.viewport(900, 900);
});
afterAll(() => {
  still.remove();
  vi.useRealTimers();
});

const files = import.meta.glob<StoryModule>('../src/**/*.stories.ts', { eager: true });
const fileName = (text: string) => text.replace(/[^a-z0-9]+/gi, '-').toLowerCase();

describe.skipIf(!supported)('screenshots', () => {
  for (const theme of ['light', 'dark']) {
    for (const module of Object.values(files)) {
      const stories = composeStories(module, { initialGlobals: { theme } });

      describe(`${module.default.title}, ${theme} theme`, () => {
        for (const [name, story] of Object.entries(stories)) {
          it(name, async () => {
            mount(story as Component, { attachTo: document.body });
            document.documentElement.dataset.theme = theme;
            // Makes the browser look again at what is under the mouse: nothing.
            await commands.movePointer(0, 0);
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            await expect(page).toMatchScreenshot(`${fileName(module.default.title)}/${fileName(name)}-${theme}`);
          });
        }
      });
    }
  }
});

it.skipIf(supported)('runs only on Linux in Chromium, where the approved screenshots come from', () => {});

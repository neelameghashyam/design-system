import { composeStories, setProjectAnnotations } from '@storybook/vue3-vite';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import type { Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '../../playground/src/App.vue';
import { routes } from '../../playground/src/routes';
import * as preview from '../.storybook/preview';
import { createCoreUi } from '../src';
import { expectAccessible } from './accessibility';

type StoryModule = Parameters<typeof composeStories>[0] & { default: { title: string } };

/** A small phone. */
const PHONE = { width: 375, height: 700 };

setProjectAnnotations([preview]);
beforeAll(() => page.viewport(PHONE.width, PHONE.height));
// Hooks after a test run last-registered first: this one runs after Vue has unmounted.
afterEach(() => {
  document.body.innerHTML = '';
});
enableAutoUnmount(afterEach);

/** The elements that stick out to the right, if the page scrolls sideways. */
function overflow() {
  if (document.documentElement.scrollWidth <= window.innerWidth) return [];
  return [...document.body.querySelectorAll<HTMLElement>('*')]
    .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
    .map((element) => element.outerHTML.slice(0, 120));
}

const files = import.meta.glob<StoryModule>('../src/**/*.stories.ts', { eager: true });

describe('stories on a phone', () => {
  for (const module of Object.values(files)) {
    const stories = composeStories(module);
    describe(module.default.title, () => {
      for (const [name, story] of Object.entries(stories)) {
        it(`${name} fits the width`, () => {
          mount(story as Component, { attachTo: document.body });
          expect(overflow()).toEqual([]);
        });
      }
    });
  }
});

describe('playground on a phone', () => {
  it.each(routes.map(({ path }) => path.replace(':id', '1')))('%s fits and is accessible', async (path) => {
    // In memory, so the address bar, and the routers of earlier tests, play no part.
    const router = createRouter({ history: createMemoryHistory(), routes });
    await router.push(path);
    mount(App, { attachTo: document.body, global: { plugins: [router, createCoreUi()] } });
    await expect.element(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectAccessible();
    // Components that fit themselves to the width, such as Stepper, hear about it from a
    // ResizeObserver, a frame later. Wait for them; an overflow that stays still fails.
    await expect.poll(overflow).toEqual([]);
  });
});

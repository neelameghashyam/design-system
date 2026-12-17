import { composeStories, setProjectAnnotations } from '@storybook/vue3-vite';
import { mount } from '@vue/test-utils';
import { afterEach, describe, it } from 'vitest';
import type { Component } from 'vue';
import * as preview from '../.storybook/preview';
import { expectAccessible } from './accessibility';

type StoryModule = Parameters<typeof composeStories>[0] & { default: { title: string } };

setProjectAnnotations([preview]);

const files = import.meta.glob<StoryModule>('../src/**/*.stories.ts', { eager: true });

// Colours must not be measured halfway through a transition.
const still = document.createElement('style');
still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
document.head.append(still);

afterEach(() => {
  document.body.innerHTML = '';
  delete document.documentElement.dataset.theme;
});

describe.each(['light', 'dark'])('%s theme', (theme) => {
  for (const module of Object.values(files)) {
    const stories = composeStories(module, { initialGlobals: { theme } });

    describe(module.default.title, () => {
      for (const [name, story] of Object.entries(stories)) {
        it(`${name} is accessible`, async () => {
          const wrapper = mount(story as Component, { attachTo: document.body });
          document.documentElement.dataset.theme = theme;
          await expectAccessible();
          wrapper.unmount();
        });
      }
    });
  }
});

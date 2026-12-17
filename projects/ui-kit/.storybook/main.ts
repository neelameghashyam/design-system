/// <reference types="node" />
import type { StorybookConfig } from '@storybook/vue3-vite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { cssLayer } from '../../../tools/css-layer.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    // Tables in the guides need this plugin.
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-a11y',
  ],
  framework: '@storybook/vue3-vite',
  core: { disableTelemetry: true },
  storySorts: [
    {
      method: 'alphabetical',
      order: ['Getting Started', ['Introduction', 'Theming', 'Forms'], 'Design System', 'Atoms', 'Molecules', 'Organisms', 'Templates'],
    },
  ],
  viteFinal(config) {
    // Shows the components the way apps get them: in the `ui-kit` CSS layer.
    config.css = { ...config.css, postcss: { plugins: [cssLayer()] } };
    config.server = config.server || {};
    config.server.fs = config.server.fs || {};
    config.server.fs.allow = [...(config.server.fs.allow || []), join(here, '../../..')];
    return config;
  },
};

export default config;

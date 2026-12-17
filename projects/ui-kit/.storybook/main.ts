/// <reference types="node" />
import type { StorybookConfig } from '@storybook/vue3-vite';
import { join } from 'node:path';
import remarkGfm from 'remark-gfm';
import { cssLayer } from '../../../tools/css-layer.mjs';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    // Tables in the guides need this plugin.
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-controls',
    '@storybook/addon-toolbars',
    '@storybook/addon-a11y',
  ],
  framework: '@storybook/vue3-vite',
  viteFinal(config) {
    // Shows the components the way apps get them: in the `ui-kit` CSS layer.
    config.css = { ...config.css, postcss: { plugins: [cssLayer()] } };
    config.server = config.server || {};
    config.server.fs = config.server.fs || {};
    config.server.fs.allow = [...(config.server.fs.allow || []), join(__dirname, '../../..')];
    return config;
  },
};

export default config;

import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { icons } from '../internal/icons';
import Icon from './Icon.vue';

const meta: Meta = {
  title: 'Atoms/Icon',
  component: Icon,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { name: 'search', size: 'md' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Icon },
    setup: () => ({ args }),
    template: '<Icon v-bind="args" />',
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { Icon },
    template: '<div style="display:flex; gap:12px; align-items:center;"><Icon name="info" size="sm" /><Icon name="info" /><Icon name="info" size="lg" /></div>',
  }),
};

export const WithLabel: Story = {
  render: () => ({
    components: { Icon },
    template: '<Icon name="warning" label="Warning" />',
  }),
};

export const BuiltIn: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({ names: Object.keys(icons) }),
    template: `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(110px, 1fr)); gap:16px;">
        <div v-for="name in names" :key="name" style="display:grid; justify-items:center; gap:8px; font-size:12px;">
          <Icon :name="name" size="lg" />{{ name }}
        </div>
      </div>
    `,
  }),
};

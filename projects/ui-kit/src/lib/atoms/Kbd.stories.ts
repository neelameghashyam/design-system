import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Kbd from './Kbd.vue';

const meta: Meta = {
  title: 'Atoms/Kbd',
  component: Kbd,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { keys: ['mod', 'K'], size: 'md' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Kbd },
    setup: () => ({ args }),
    template: '<Kbd v-bind="args" />',
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { Kbd },
    template: '<div style="display:flex; gap:12px; align-items:center;"><Kbd keys="A" size="sm" /><Kbd keys="A" /><Kbd keys="A" size="lg" /></div>',
  }),
};

export const InText: Story = {
  render: () => ({
    components: { Kbd },
    template: '<p>Press <Kbd keys="escape" /> to close.</p>',
  }),
};

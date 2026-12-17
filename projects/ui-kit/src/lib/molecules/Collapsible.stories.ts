import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Collapsible from './Collapsible.vue';

const meta: Meta = {
  title: 'Molecules/Collapsible',
  component: Collapsible,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Collapsible },
    setup: () => ({ args }),
    template: '<Collapsible v-bind="args" title="Advanced settings"><p>Most people never need these.</p></Collapsible>',
  }),
};

export const Open: Story = {
  render: () => ({
    components: { Collapsible },
    template: '<Collapsible :open="true" title="Advanced settings"><p>Most people never need these.</p></Collapsible>',
  }),
};

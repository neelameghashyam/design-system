import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Breadcrumb from './Breadcrumb.vue';

const meta: Meta = {
  title: 'Molecules/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'Apollo', href: '#apollo' },
  { label: 'Documents', href: '#documents' },
  { label: 'Contract' },
];

export const Default: Story = {
  render: (args) => ({
    components: { Breadcrumb },
    setup: () => ({ args, items }),
    template: '<Breadcrumb v-bind="args" :items="items" />',
  }),
};

export const Collapsed: Story = {
  render: () => ({
    components: { Breadcrumb },
    setup: () => ({ items }),
    template: '<Breadcrumb :items="items" :max="3" />',
  }),
};

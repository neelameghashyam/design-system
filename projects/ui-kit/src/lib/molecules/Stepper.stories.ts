import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Stepper from './Stepper.vue';

const meta: Meta = {
  title: 'Molecules/Stepper',
  component: Stepper,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
};

export default meta;
type Story = StoryObj;

const items = [
  { title: 'Account', description: 'Your details' },
  { title: 'Plan', description: 'What you need' },
  { title: 'Payment', description: 'How you pay' },
];

export const Default: Story = {
  render: (args) => ({
    components: { Stepper },
    setup: () => ({ args, items, step: ref(1) }),
    template: '<Stepper v-bind="args" v-model="step" :items="items" />',
  }),
};

export const Vertical: Story = {
  render: () => ({
    components: { Stepper },
    setup: () => ({ items, step: ref(1) }),
    template: '<Stepper v-model="step" :items="items" orientation="vertical" />',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { Stepper },
    setup: () => ({ step: ref(2), items: items.map((item, i) => ({ ...item, error: i === 1 })) }),
    template: '<Stepper v-model="step" :items="items" :linear="false" />',
  }),
};

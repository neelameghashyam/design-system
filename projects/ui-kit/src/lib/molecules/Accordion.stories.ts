import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Accordion from './Accordion.vue';

const meta: Meta = {
  title: 'Molecules/Accordion',
  component: Accordion as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items = [
  { value: 'cancel', title: 'Can I cancel at any time?', content: 'Yes. You keep access until the end of the month.' },
  { value: 'team', title: 'Can I add my team?', content: 'Yes, up to ten people.' },
  { value: 'old', title: 'Is there an offline version?', content: 'Not any more.', disabled: true },
];

export const Default: Story = {
  render: (args) => ({
    components: { Accordion },
    setup: () => ({ args, items, value: ref('cancel'), several: ref(['cancel', 'team']) }),
    template: '<Accordion v-bind="args" v-model="value" :items="items" />',
  }),
};

export const Multiple: Story = {
  render: () => ({
    components: { Accordion },
    setup: () => ({ items, value: ref('cancel'), several: ref(['cancel', 'team']) }),
    template: '<Accordion v-model="several" :items="items" multiple />',
  }),
};

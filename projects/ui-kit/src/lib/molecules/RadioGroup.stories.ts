import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import RadioGroup from './RadioGroup.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/RadioGroup',
  component: RadioGroup as object,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    variant: { control: 'select', options: ['list', 'card'] },
  },
};

export default meta;
type Story = StoryObj;

const plans = [
  { value: 'free', label: 'Free', description: 'For trying things out.' },
  { value: 'team', label: 'Team', description: 'For up to ten people.' },
  { value: 'company', label: 'Company', description: 'For everyone else.', disabled: true },
];

export const Default: Story = {
  render: (args) => ({
    components: { RadioGroup, FormField },
    setup: () => ({ args, items: plans, value: ref('free') }),
    template: '<FormField label="Plan"><RadioGroup v-bind="args" v-model="value" :items="items" /></FormField>',
  }),
};

export const Cards: Story = {
  render: () => ({
    components: { RadioGroup, FormField },
    setup: () => ({ items: plans, value: ref('free') }),
    template: '<FormField label="Plan"><RadioGroup v-model="value" :items="items" variant="card" /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { RadioGroup, FormField },
    setup: () => ({ items: plans, value: ref('free') }),
    template: '<FormField label="Plan" error="Choose a plan" required><RadioGroup :items="items" /></FormField>',
  }),
};

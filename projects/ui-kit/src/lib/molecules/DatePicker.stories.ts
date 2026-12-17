import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import DatePicker from './DatePicker.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/DatePicker',
  component: DatePicker as object,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { DatePicker, FormField },
    setup: () => ({ args, value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<FormField label="Date of birth"><DatePicker v-bind="args" v-model="value" /></FormField>',
  }),
};

export const Empty: Story = {
  render: () => ({
    components: { DatePicker, FormField },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<FormField label="Date of birth"><DatePicker /></FormField>',
  }),
};

export const Range: Story = {
  render: () => ({
    components: { DatePicker, FormField },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<FormField label="Stay"><DatePicker v-model="range" range /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { DatePicker, FormField },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<FormField label="Date" error="Choose a date"><DatePicker /></FormField>',
  }),
};

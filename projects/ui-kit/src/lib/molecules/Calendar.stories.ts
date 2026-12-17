import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Calendar from './Calendar.vue';

const meta: Meta = {
  title: 'Molecules/Calendar',
  component: Calendar as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Calendar },
    setup: () => ({ args, value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<Calendar v-bind="args" v-model="value" />',
  }),
};

export const Range: Story = {
  render: () => ({
    components: { Calendar },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<Calendar v-model="range" range :months="2" />',
  }),
};

export const Limited: Story = {
  render: () => ({
    components: { Calendar },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<Calendar v-model="value" min="2026-03-05" max="2026-03-25" :is-disabled="(date) => date.endsWith(\'-15\')" />',
  }),
};

export const German: Story = {
  render: () => ({
    components: { Calendar },
    setup: () => ({ value: ref('2026-03-12'), range: ref({ start: '2026-03-10', end: '2026-03-18' }) }),
    template: '<Calendar v-model="value" locale="de-DE" label="Datum" />',
  }),
};

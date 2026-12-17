import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Select from './Select.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/Select',
  component: Select as object,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

const items = [
  { label: 'Fruit', items: [{ value: 'apple', label: 'Apple' }, { value: 'pear', label: 'Pear' }] },
  {
    label: 'Vegetables',
    items: [
      { value: 'carrot', label: 'Carrot' },
      { value: 'leek', label: 'Leek', disabled: true },
    ],
  },
];

export const Default: Story = {
  render: (args) => ({
    components: { Select, FormField },
    setup: () => ({ args, items, value: ref('pear'), several: ref(['apple', 'carrot']) }),
    template: '<FormField label="Food"><Select v-bind="args" v-model="value" :items="items" /></FormField>',
  }),
};

export const Placeholder: Story = {
  render: () => ({
    components: { Select, FormField },
    setup: () => ({ items, value: ref('pear'), several: ref(['apple', 'carrot']) }),
    template: '<FormField label="Food"><Select :items="items" placeholder="Choose one" /></FormField>',
  }),
};

export const Multiple: Story = {
  render: () => ({
    components: { Select, FormField },
    setup: () => ({ items, value: ref('pear'), several: ref(['apple', 'carrot']) }),
    template: '<FormField label="Food"><Select v-model="several" :items="items" multiple /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { Select, FormField },
    setup: () => ({ items, value: ref('pear'), several: ref(['apple', 'carrot']) }),
    template: '<FormField label="Food" error="Choose one" required><Select :items="items" /></FormField>',
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Select, FormField },
    setup: () => ({ items, value: ref('pear'), several: ref(['apple', 'carrot']) }),
    template: '<FormField label="Food"><Select model-value="pear" :items="items" disabled /></FormField>',
  }),
};

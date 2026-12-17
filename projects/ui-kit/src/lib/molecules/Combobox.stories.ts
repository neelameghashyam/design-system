import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Combobox from './Combobox.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/Combobox',
  component: Combobox as object,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

const countries = ['Austria', 'Belgium', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'São Tomé'].map(
  (label) => ({ value: label.toLowerCase(), label })
);

const loadItems = async (search: string) => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return countries.filter(({ label }) => label.toLowerCase().includes(search.toLowerCase()));
};

const many = Array.from({ length: 5000 }, (_, i) => ({ value: i, label: `Item ${i + 1}` }));

export const Default: Story = {
  render: (args) => ({
    components: { Combobox, FormField },
    setup: () => ({ args, countries, loadItems, many, value: ref('finland'), several: ref(['finland', 'france']), number: ref(42) }),
    template: '<FormField label="Country"><Combobox v-bind="args" v-model="value" :items="countries" /></FormField>',
  }),
};

export const Multiple: Story = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ countries, loadItems, many, value: ref('finland'), several: ref(['finland', 'france']), number: ref(42) }),
    template: '<FormField label="Countries"><Combobox v-model="several" :items="countries" multiple /></FormField>',
  }),
};

export const Remote: Story = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ countries, loadItems, many, value: ref('finland'), several: ref(['finland', 'france']), number: ref(42) }),
    template: '<FormField label="Country"><Combobox :load-items="loadItems" placeholder="Type to search" /></FormField>',
  }),
};

export const LongList: Story = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ countries, loadItems, many, value: ref('finland'), several: ref(['finland', 'france']), number: ref(42) }),
    template: '<FormField label="One of 5,000"><Combobox v-model="number" :items="many" /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ countries, loadItems, many, value: ref('finland'), several: ref(['finland', 'france']), number: ref(42) }),
    template: '<FormField label="Country" error="Choose a country"><Combobox :items="countries" /></FormField>',
  }),
};

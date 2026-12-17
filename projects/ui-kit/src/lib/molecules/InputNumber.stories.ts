import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import InputNumber from './InputNumber.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/InputNumber',
  component: InputNumber,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { InputNumber, FormField },
    setup: () => ({ args, value: ref(2), price: ref(1250) }),
    template: '<FormField label="Guests"><InputNumber v-bind="args" v-model="value" :min="0" :max="10" /></FormField>',
  }),
};

export const Currency: Story = {
  render: () => ({
    components: { InputNumber, FormField },
    setup: () => ({ value: ref(2), price: ref(1250) }),
    template: '<FormField label="Price"><InputNumber v-model="price" :step="50" :format="{ style: \'currency\', currency: \'EUR\' }" /></FormField>',
  }),
};

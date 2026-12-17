import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import PinInput from './PinInput.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/PinInput',
  component: PinInput,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    type: { control: 'select', options: ['number', 'text'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { PinInput, FormField },
    setup: () => ({ args, value: ref('12') }),
    template: '<FormField label="Code from your email"><PinInput v-bind="args" v-model="value" /></FormField>',
  }),
};

export const Masked: Story = {
  render: () => ({
    components: { PinInput, FormField },
    setup: () => ({ value: ref('12') }),
    template: '<FormField label="PIN"><PinInput v-model="value" :length="4" mask /></FormField>',
  }),
};

export const WithError: Story = {
  render: () => ({
    components: { PinInput, FormField },
    setup: () => ({ value: ref('12') }),
    template: '<FormField label="Code" error="That code has expired"><PinInput v-model="value" /></FormField>',
  }),
};

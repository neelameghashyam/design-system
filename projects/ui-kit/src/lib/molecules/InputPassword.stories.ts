import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import InputPassword from './InputPassword.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/InputPassword',
  component: InputPassword,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { InputPassword, FormField },
    setup: () => ({ args, value: ref('correct horse') }),
    template: '<FormField label="Password"><InputPassword v-bind="args" v-model="value" autocomplete="current-password" /></FormField>',
  }),
};

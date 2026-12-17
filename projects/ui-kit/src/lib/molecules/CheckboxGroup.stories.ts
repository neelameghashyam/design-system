import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import CheckboxGroup from './CheckboxGroup.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/CheckboxGroup',
  component: CheckboxGroup as object,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

const items = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'Text message', description: 'Charges may apply.' },
  { value: 'post', label: 'Post', disabled: true },
];

export const Default: Story = {
  render: (args) => ({
    components: { CheckboxGroup, FormField },
    setup: () => ({ args, items, value: ref(['email']) }),
    template: '<FormField label="How may we contact you?"><CheckboxGroup v-bind="args" v-model="value" :items="items" /></FormField>',
  }),
};

export const Horizontal: Story = {
  render: () => ({
    components: { CheckboxGroup, FormField },
    setup: () => ({ items, value: ref(['email']) }),
    template: '<FormField label="How may we contact you?"><CheckboxGroup v-model="value" :items="items" orientation="horizontal" /></FormField>',
  }),
};

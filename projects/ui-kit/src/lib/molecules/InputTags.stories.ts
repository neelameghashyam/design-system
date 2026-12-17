import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import InputTags from './InputTags.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/InputTags',
  component: InputTags,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { InputTags, FormField },
    setup: () => ({ args, value: ref(['vue', 'design']) }),
    template: '<FormField label="Topics"><InputTags v-bind="args" v-model="value" placeholder="Add a topic" /></FormField>',
  }),
};

export const Empty: Story = {
  render: () => ({
    components: { InputTags, FormField },
    setup: () => ({ value: ref(['vue', 'design']) }),
    template: '<FormField label="Topics"><InputTags placeholder="Add a topic" /></FormField>',
  }),
};

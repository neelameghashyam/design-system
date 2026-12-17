import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Textarea from './Textarea.vue';

const meta: Meta<typeof Textarea> = {
  title: 'Atoms/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: { placeholder: 'Write something…', rows: 4 },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  render: (args) => ({
    components: { Textarea },
    setup: () => ({ args }),
    template: '<Textarea v-bind="args" aria-label="Notes" style="max-width:320px;" />',
  }),
};

export const WithError: Story = {
  args: { error: 'This field cannot be empty' },
  render: (args) => ({
    components: { Textarea },
    setup: () => ({ args }),
    template: '<Textarea v-bind="args" aria-label="Notes" style="max-width:320px;" />',
  }),
};

export const Autoresize: Story = {
  render: () => ({
    components: { Textarea },
    setup: () => ({ text: ref('Type more lines.\nIt grows until six.') }),
    template: `
      <Textarea v-model="text" aria-label="Notes" autoresize :rows="2" :max-rows="6" style="max-width:320px;" />
    `,
  }),
};

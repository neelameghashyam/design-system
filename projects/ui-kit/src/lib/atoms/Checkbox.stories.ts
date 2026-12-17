import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Checkbox from './Checkbox.vue';

const meta: Meta<typeof Checkbox> = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { label: 'Accept terms and conditions' },
};

export default meta;
type Story = StoryObj<typeof Checkbox>
export const Default: Story = {
  render: (args) => ({
    components: { Checkbox },
    setup() {
      const checked = ref(false);
      return { args, checked };
    },
    template: '<Checkbox v-bind="args" v-model="checked" />',
  }),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { Checkbox },
    setup: () => ({ args }),
    template: '<Checkbox v-bind="args" />',
  }),
};

export const WithError: Story = {
  args: { error: 'You must accept to continue' },
  render: (args) => ({
    components: { Checkbox },
    setup: () => ({ args }),
    template: '<Checkbox v-bind="args" />',
  }),
};

export const States: Story = {
  render: () => ({
    components: { Checkbox },
    template: `
      <div style="display:grid; gap:12px;">
        <Checkbox indeterminate label="Some selected" />
        <Checkbox model-value label="With a description" description="More about this choice." />
        <Checkbox size="sm" label="Small" />
        <Checkbox size="lg" label="Large" />
      </div>
    `,
  }),
};

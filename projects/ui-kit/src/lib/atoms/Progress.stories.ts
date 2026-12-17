import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Progress from './Progress.vue';

const meta: Meta = {
  title: 'Atoms/Progress',
  component: Progress,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    variant: { control: 'select', options: ['primary', 'success', 'warning', 'danger'] },
  },
  args: { modelValue: 40, label: 'Uploading photos' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Progress },
    setup: () => ({ args }),
    template: '<Progress v-bind="args" />',
  }),
};

export const WithValue: Story = {
  render: (args) => ({
    components: { Progress },
    setup: () => ({ args }),
    template: '<Progress v-bind="args" show-value />',
  }),
};

export const Indeterminate: Story = {
  render: () => ({
    components: { Progress },
    template: '<Progress label="Loading" />',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { Progress },
    template: `
      <div style="display:grid; gap:12px;">
        <Progress v-for="variant in ['primary', 'success', 'warning', 'danger']" :key="variant" :variant="variant" :model-value="60" :label="variant" />
      </div>
    `,
  }),
};

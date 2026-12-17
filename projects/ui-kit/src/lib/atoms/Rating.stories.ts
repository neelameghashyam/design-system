import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import FormField from '../molecules/FormField.vue';
import Rating from './Rating.vue';

const meta: Meta = {
  title: 'Atoms/Rating',
  component: Rating,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    max: { control: { type: 'number', min: 1, max: 10 } },
  },
  args: { label: 'Rating', max: 5, size: 'md' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Rating },
    setup: () => ({ args, value: ref(3) }),
    template: '<Rating v-bind="args" v-model="value" />',
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { Rating },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem">
        <Rating size="sm" :model-value="4" label="Small" />
        <Rating size="md" :model-value="4" label="Medium" />
        <Rating size="lg" :model-value="4" label="Large" />
      </div>`,
  }),
};

/** For showing a score, such as an average of many ratings. */
export const ReadOnly: Story = {
  render: () => ({
    components: { Rating },
    template: '<Rating readonly :model-value="3.5" />',
  }),
};

export const InAFormField: Story = {
  render: () => ({
    components: { Rating, FormField },
    setup: () => ({ value: ref(0) }),
    template: `
      <FormField label="How was your stay?" required :error="value ? undefined : 'Choose a rating.'">
        <Rating v-model="value" :max="10" />
      </FormField>`,
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Rating },
    template: '<Rating disabled :model-value="2" label="Rating" />',
  }),
};

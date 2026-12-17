import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Slider from './Slider.vue';

const meta: Meta = {
  title: 'Atoms/Slider',
  component: Slider,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Slider },
    setup: () => ({ args, value: ref(40) }),
    template: '<Slider v-bind="args" v-model="value" aria-label="Volume" />',
  }),
};

export const WithValue: Story = {
  render: () => ({
    components: { Slider },
    setup: () => ({ value: ref(40) }),
    template: '<Slider v-model="value" aria-label="Distance" show-value :format="(v) => v + \' km\'" />',
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Slider },
    setup: () => ({ value: ref(40) }),
    template: '<Slider :model-value="30" aria-label="Volume" disabled />',
  }),
};

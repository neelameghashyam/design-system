import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Toggle from './Toggle.vue';

const meta: Meta = {
  title: 'Atoms/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { icon: 'panel' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Toggle },
    setup: () => ({ args, pressed: ref(true) }),
    template: '<Toggle v-bind="args" v-model:pressed="pressed" aria-label="Show sidebar" />',
  }),
};

export const WithText: Story = {
  render: () => ({
    components: { Toggle },
    setup: () => ({ pressed: ref(true) }),
    template: '<Toggle v-model:pressed="pressed" icon="eye">Preview</Toggle>',
  }),
};

export const Off: Story = {
  render: () => ({
    components: { Toggle },
    setup: () => ({ pressed: ref(true) }),
    template: '<Toggle icon="panel" aria-label="Show sidebar" />',
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Toggle },
    setup: () => ({ pressed: ref(true) }),
    template: '<Toggle icon="panel" aria-label="Show sidebar" disabled />',
  }),
};

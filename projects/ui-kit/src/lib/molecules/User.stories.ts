import type { Meta, StoryObj } from '@storybook/vue3-vite';
import User from './User.vue';

const meta: Meta = {
  title: 'Molecules/User',
  component: User,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { name: 'Ada Lovelace', description: 'Engineer' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { User },
    setup: () => ({ args }),
    template: '<User v-bind="args" />',
  }),
};

export const Link: Story = {
  render: (args) => ({
    components: { User },
    setup: () => ({ args }),
    template: '<User v-bind="args" href="#ada" />',
  }),
};

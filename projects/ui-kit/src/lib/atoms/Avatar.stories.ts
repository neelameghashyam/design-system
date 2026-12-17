import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Avatar from './Avatar.vue';

const meta: Meta<typeof Avatar> = {
  title: 'Atoms/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: { name: 'Ada Lovelace', size: 'md' },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
  render: (args) => ({
    components: { Avatar },
    setup: () => ({ args }),
    template: '<Avatar v-bind="args" />',
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { Avatar },
    template: `
      <div style="display:flex; gap:8px; align-items:center;">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Grace Hopper" size="md" />
        <Avatar name="Alan Turing" size="lg" />
      </div>
    `,
  }),
};

export const Fallbacks: Story = {
  render: () => ({
    components: { Avatar },
    template: `
      <div style="display:flex; gap:12px; align-items:center;">
        <Avatar name="Ada Lovelace" src="data:image/png;base64,broken" />
        <Avatar icon="user" alt="Unknown user" />
        <Avatar name="Ada Lovelace" size="xl" />
      </div>
    `,
  }),
};

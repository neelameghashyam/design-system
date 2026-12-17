import type { Meta, StoryObj } from '@storybook/vue3-vite';
import AvatarGroup from './AvatarGroup.vue';

const meta: Meta = {
  title: 'Molecules/AvatarGroup',
  component: AvatarGroup,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Joan Clarke', 'Mary Jackson'].map((name) => ({ name }));

export const Default: Story = {
  render: (args) => ({
    components: { AvatarGroup },
    setup: () => ({ args, people }),
    template: '<AvatarGroup v-bind="args" :people="people" :max="3" label="Members" />',
  }),
};

import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Chip from './Chip.vue';
import Avatar from './Avatar.vue';
import Button from './Button.vue';

const meta: Meta = {
  title: 'Atoms/Chip',
  component: Chip,
  tags: ['autodocs'],
  argTypes: {
    color: { control: 'select', options: ['primary', 'success', 'warning', 'danger', 'neutral'] },
    position: { control: 'select', options: ['top-end', 'top-start', 'bottom-end', 'bottom-start'] },
  },
  args: { text: 3, label: '3 unread messages', color: 'danger' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Chip, Avatar, Button },
    setup: () => ({ args }),
    template: '<div style="padding:16px;"><Chip v-bind="args"><Button icon="inbox" variant="outline">Inbox</Button></Chip></div>',
  }),
};

export const Dot: Story = {
  render: () => ({
    components: { Chip, Avatar, Button },
    template: '<div style="padding:16px;"><Chip color="success" position="bottom-end" label="Online"><Avatar name="Ada Lovelace" /></Chip></div>',
  }),
};

export const Colors: Story = {
  render: () => ({
    components: { Chip, Avatar, Button },
    template: `
      <div style="display:flex; flex-wrap:wrap; gap:40px; padding:16px;">
        <Chip v-for="color in ['primary', 'success', 'warning', 'danger', 'neutral']" :key="color" :color="color" :text="120">
          <Avatar name="Ada Lovelace" />
        </Chip>
      </div>
    `,
  }),
};

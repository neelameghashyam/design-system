import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Drawer from './Drawer.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Molecules/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  argTypes: {
    side: { control: 'select', options: ['start', 'end', 'top', 'bottom'] },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
  },
  args: { title: 'Filters', description: 'Show only what you need.' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Drawer, Button },
    setup: () => ({ args }),
    template: `
      <Drawer v-bind="args">
        <template #trigger><Button>Open drawer</Button></template>
        <p>Anything goes here.</p>
        <template #footer="{ close }"><Button @click="close">Apply</Button></template>
      </Drawer>
    `,
  }),
};

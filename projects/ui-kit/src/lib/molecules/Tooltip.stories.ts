import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Tooltip from './Tooltip.vue';
import Button from '../atoms/Button.vue';
import Kbd from '../atoms/Kbd.vue';

const meta: Meta = {
  title: 'Molecules/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
  args: { text: 'Copy the link' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Tooltip, Button, Kbd },
    setup: () => ({ args }),
    template: '<Tooltip v-bind="args"><Button icon="file" square variant="ghost" aria-label="Copy" /></Tooltip>',
  }),
};

export const WithShortcut: Story = {
  render: () => ({
    components: { Tooltip, Button, Kbd },
    template: `
      <Tooltip>
        <Button variant="outline">Save</Button>
        <template #content>Save <Kbd size="sm" :keys="['mod', 'S']" /></template>
      </Tooltip>
    `,
  }),
};

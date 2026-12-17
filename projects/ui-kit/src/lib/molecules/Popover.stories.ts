import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Popover from './Popover.vue';
import Button from '../atoms/Button.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/Popover',
  component: Popover,
  tags: ['autodocs'],
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Popover, Button, FormField },
    setup: () => ({ args }),
    template: `
      <Popover v-bind="args">
        <template #trigger><Button variant="outline">Rename</Button></template>
        <template #default="{ close }">
          <FormField label="Project name" model-value="Apollo" />
          <Button size="sm" style="margin-top:12px;" @click="close">Save</Button>
        </template>
      </Popover>
    `,
  }),
};

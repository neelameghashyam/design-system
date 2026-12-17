import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Label from './Label.vue';

const meta: Meta = {
  title: 'Atoms/Label',
  component: Label,
  tags: ['autodocs'],
  args: { required: false },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Label },
    setup: () => ({ args }),
    template: '<Label v-bind="args">Full name</Label>',
  }),
};

export const Required: Story = {
  render: () => ({
    components: { Label },
    template: '<Label required>Full name</Label>',
  }),
};

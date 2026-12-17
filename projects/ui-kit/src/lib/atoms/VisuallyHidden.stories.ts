import type { Meta, StoryObj } from '@storybook/vue3-vite';
import VisuallyHidden from './VisuallyHidden.vue';

const meta: Meta = {
  title: 'Atoms/VisuallyHidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    components: { VisuallyHidden },
    template: '<p>This text has more for screen readers.<VisuallyHidden> You found it.</VisuallyHidden></p>',
  }),
};

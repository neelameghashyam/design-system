import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { useToast } from '../composables/use-toast';
import Toaster from './Toaster.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Organisms/Toaster',
  component: Toaster,
  tags: ['autodocs'],
  argTypes: {
    position: { control: 'select', options: ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Toaster, Button },
    setup: () => ({ args, toast: useToast() }),
    template: `
      <div style="display:flex;gap:8px;">
        <Toaster v-bind="args" />
        <Button @click="toast.add({ title: 'Saved', variant: 'success' })">Success</Button>
        <Button variant="outline" @click="toast.add({ title: 'Could not save', description: 'Check your connection.', variant: 'danger' })">Error</Button>
        <Button variant="outline" @click="toast.add({ title: 'Message deleted', action: { label: 'Undo', onClick: () => {} } })">With an action</Button>
      </div>
    `,
  }),
};

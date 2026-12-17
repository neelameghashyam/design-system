import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { useConfirm } from '../composables/use-confirm';
import ConfirmDialog from './ConfirmDialog.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    components: { ConfirmDialog, Button },
    setup: () => ({ open: ref(false) }),
    template: `
      <div>
        <Button variant="danger" @click="open = true">Delete project</Button>
        <ConfirmDialog
          v-model:open="open"
          title="Delete this project?"
          description="This can't be undone."
          confirm-label="Delete"
          danger
          @confirm="open = false"
        />
      </div>
    `,
  }),
};

export const WithUseConfirm: Story = {
  render: () => ({
    components: { ConfirmDialog, Button },
    setup: () => ({ confirm: useConfirm(), answer: ref('') }),
    template: `
      <div>
        <Button @click="confirm({ title: 'Publish now?' }).then((yes) => (answer = yes ? 'Published' : 'Cancelled'))">Publish</Button>
        <p>{{ answer }}</p>
      </div>
    `,
  }),
};

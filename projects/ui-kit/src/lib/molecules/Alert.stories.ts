import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Alert from './Alert.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Molecules/Alert',
  component: Alert,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
  },
  args: { title: 'Your trial ends in 3 days', description: 'Choose a plan to keep your projects.' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Alert, Button },
    setup: () => ({ args }),
    template: '<Alert v-bind="args" />',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { Alert, Button },
    template: `
      <div style="display:grid;gap:12px;">
        <Alert variant="neutral" title="Neutral" description="Something to know." />
        <Alert variant="info" title="Info" description="Something to know." />
        <Alert variant="success" title="Success" description="That worked." />
        <Alert variant="warning" title="Warning" description="Have a look at this." />
        <Alert variant="danger" title="Error" description="That didn't work." />
      </div>
    `,
  }),
};

export const WithActions: Story = {
  render: () => ({
    components: { Alert, Button },
    template: `
      <Alert variant="warning" title="Your card has expired" closable>
        Update it before 1 March to keep your plan.
        <template #actions><Button size="sm" variant="outline">Update card</Button></template>
      </Alert>
    `,
  }),
};

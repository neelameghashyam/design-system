import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { TimelineItem } from './Timeline.vue';
import Timeline from './Timeline.vue';

const meta: Meta = {
  title: 'Organisms/Timeline',
  component: Timeline,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items: TimelineItem[] = [
  { title: 'Order placed', time: '9 March', dateTime: '2026-03-09', status: 'success', statusLabel: 'Done' },
  { title: 'Payment failed', description: 'The card has expired.', time: '10 March', status: 'danger', statusLabel: 'Failed' },
  { title: 'Delivery', description: 'Waiting for the payment.' },
];

export const Default: Story = {
  render: (args) => ({
    components: { Timeline },
    setup: () => ({ args, items }),
    template: '<Timeline v-bind="args" :items="items" />',
  }),
};

import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Button from './Button.vue';
import Card from './Card.vue';

const meta: Meta<typeof Card> = {
  title: 'Atoms/Card',
  component: Card,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => ({
    components: { Card },
    template: `<Card style="max-width:320px;"><h3>Card title</h3><p>Some supporting content goes here.</p></Card>`,
  }),
};

export const WithHeaderAndFooter: Story = {
  render: () => ({
    components: { Card, Button },
    template: `
      <div style="display:grid; gap:16px; max-width:360px;">
        <Card v-for="variant in ['elevated', 'outline', 'soft']" :key="variant" :variant="variant" title="Team plan" description="For up to ten people.">
          Everything in the free plan, and more storage.
          <template #footer><Button size="sm">Choose</Button></template>
        </Card>
      </div>
    `,
  }),
};

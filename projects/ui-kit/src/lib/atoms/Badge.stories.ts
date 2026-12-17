import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Badge from './Badge.vue';

const meta: Meta<typeof Badge> = {
  title: 'Atoms/Badge',
  component: Badge,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const AllVariants: Story = {
  render: () => ({
    components: { Badge },
    template: `
      <div style="display:flex; gap:8px;">
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="danger">Danger</Badge>
      </div>
    `,
  }),
};

export const SizesAndIcons: Story = {
  render: () => ({
    components: { Badge },
    template: `
      <div style="display:flex; gap:12px; align-items:center;">
        <Badge size="sm" variant="primary">Small</Badge>
        <Badge variant="info" icon="info">With icon</Badge>
        <Badge size="lg" variant="success" icon="success">Large</Badge>
      </div>
    `,
  }),
};

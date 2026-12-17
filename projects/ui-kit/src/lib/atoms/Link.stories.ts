import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Link from './Link.vue';

const meta: Meta = {
  title: 'Atoms/Link',
  component: Link,
  tags: ['autodocs'],
  argTypes: {
    underline: { control: 'select', options: ['always', 'hover', 'none'] },
  },
  args: { href: '#', underline: 'hover' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Link },
    setup: () => ({ args }),
    template: '<Link v-bind="args">Read the guide</Link>',
  }),
};

export const InText: Story = {
  render: () => ({
    components: { Link },
    template: '<p>Before you start, <Link href="#" underline="always">read the guide</Link>.</p>',
  }),
};

export const External: Story = {
  render: () => ({
    components: { Link },
    template: '<Link href="https://example.com" external>Example site</Link>',
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Link },
    template: '<Link href="#" disabled>Not available</Link>',
  }),
};

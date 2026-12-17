import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Container from './Container.vue';

const meta: Meta = {
  title: 'Atoms/Container',
  component: Container,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
  },
  args: { size: 'sm' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Container },
    setup: () => ({ args }),
    template: '<Container v-bind="args"><div style="padding:24px; border:1px dashed var(--color-border-strong);">Content</div></Container>',
  }),
};

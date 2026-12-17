import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Skeleton from './Skeleton.vue';

const meta: Meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  argTypes: {
    shape: { control: 'select', options: ['text', 'rect', 'circle'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Skeleton },
    setup: () => ({ args }),
    template: '<Skeleton v-bind="args" />',
  }),
};

export const Person: Story = {
  render: () => ({
    components: { Skeleton },
    template: `
      <div style="display:flex; gap:12px; align-items:center; max-width:320px;" aria-busy="true">
        <Skeleton shape="circle" />
        <div style="flex:1; display:grid; gap:8px;"><Skeleton width="60%" /><Skeleton /></div>
      </div>
    `,
  }),
};

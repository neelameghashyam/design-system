import type { Meta, StoryObj } from '@storybook/vue3-vite';
import DescriptionList from './DescriptionList.vue';
import Badge from '../atoms/Badge.vue';

const meta: Meta = {
  title: 'Organisms/DescriptionList',
  component: DescriptionList as object,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
};

export default meta;
type Story = StoryObj;

const items = [
  { label: 'Name', value: 'Ada Lovelace' },
  { label: 'Status', value: 'Active', key: 'status' },
  { label: 'Phone', value: null },
  { label: 'Projects', value: 12 },
];

export const Default: Story = {
  render: (args) => ({
    components: { DescriptionList, Badge },
    setup: () => ({ args, items }),
    template: `
      <DescriptionList v-bind="args" :items="items">
        <template #value-status="{ item }"><Badge variant="success">{{ item.value }}</Badge></template>
      </DescriptionList>
    `,
  }),
};

export const TwoColumns: Story = {
  render: () => ({
    components: { DescriptionList, Badge },
    setup: () => ({ items }),
    template: '<DescriptionList :items="items" :columns="2" orientation="vertical" />',
  }),
};

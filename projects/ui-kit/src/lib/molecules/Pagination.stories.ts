import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Pagination from './Pagination.vue';

const meta: Meta = {
  title: 'Molecules/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (args) => ({
    components: { Pagination },
    setup: () => ({ args, page: ref(5) }),
    template: '<Pagination v-bind="args" v-model:page="page" :total="240" />',
  }),
};

export const Links: Story = {
  render: () => ({
    components: { Pagination },
    setup: () => ({ page: ref(5) }),
    template: '<Pagination :page="2" :total="45" :to="(page) => `#page-${page}`" />',
  }),
};

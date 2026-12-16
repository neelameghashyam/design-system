import type { Meta, StoryObj } from '@storybook/vue3';
import Sidebar from './Sidebar.vue';

const meta: Meta<typeof Sidebar> = {
  title: 'Organisms/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  args: { title: 'Navigation' },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

export const Default: Story = {
  render: (args) => ({
    components: { Sidebar },
    setup: () => ({ args }),
    template: `
      <div style="height:320px;">
        <Sidebar v-bind="args">
          <a href="#">Dashboard</a>
          <a href="#">Projects</a>
          <a href="#">Settings</a>
        </Sidebar>
      </div>
    `,
  }),
};
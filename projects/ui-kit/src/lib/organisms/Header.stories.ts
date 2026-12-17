import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { NavigationItem } from '../internal/navigation';
import Header from './Header.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Organisms/Header',
  component: Header,
  tags: ['autodocs'],
  args: { productName: 'Core UI', userName: 'Ada Lovelace' },
};

export default meta;
type Story = StoryObj;

const items: NavigationItem[] = [
  { label: 'Dashboard', icon: 'panel', href: '#dashboard', active: true },
  { label: 'Inbox', icon: 'inbox', href: '#inbox', badge: 4 },
  {
    label: 'Team',
    icon: 'user',
    children: [
      { label: 'Members', href: '#members' },
      { label: 'Invitations', href: '#invitations' },
    ],
  },
  { label: 'Archive', icon: 'file', disabled: true },
];

export const Default: Story = {
  render: (args) => ({
    components: { Header, Button },
    setup: () => ({ args, items }),
    template: '<Header v-bind="args" :items="items" />',
  }),
};

export const OwnLinks: Story = {
  render: (args) => ({
    components: { Header, Button },
    setup: () => ({ args, items }),
    template: `
      <Header v-bind="args">
        <template #nav>
          <a href="#overview">Overview</a>
          <a href="#components">Components</a>
        </template>
        <template #actions><Button size="sm">Sign in</Button></template>
      </Header>
    `,
  }),
};

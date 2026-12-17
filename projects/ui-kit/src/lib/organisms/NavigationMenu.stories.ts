import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { NavigationItem } from '../internal/navigation';
import NavigationMenu from './NavigationMenu.vue';

const meta: Meta = {
  title: 'Organisms/NavigationMenu',
  component: NavigationMenu,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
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
    components: { NavigationMenu },
    setup: () => ({ args, items }),
    template: '<NavigationMenu v-bind="args" :items="items" />',
  }),
};

export const Vertical: Story = {
  render: () => ({
    components: { NavigationMenu },
    setup: () => ({ items }),
    template: '<div style="width:240px;"><NavigationMenu :items="items" orientation="vertical" /></div>',
  }),
};

export const Collapsed: Story = {
  render: () => ({
    components: { NavigationMenu },
    setup: () => ({ items }),
    template: '<NavigationMenu :items="items" orientation="vertical" collapsed />',
  }),
};

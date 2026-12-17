import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import type { NavigationItem } from '../internal/navigation';
import Sidebar from './Sidebar.vue';
import User from '../molecules/User.vue';

const meta: Meta = {
  title: 'Organisms/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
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
    components: { Sidebar, User },
    setup: () => ({ args, items, collapsed: ref(false) }),
    template: `
      <div style="height:420px;">
        <Sidebar v-bind="args" v-model:collapsed="collapsed" :items="items" title="Workspace">
          <template #footer="{ collapsed }"><User v-if="!collapsed" name="Ada Lovelace" size="sm" /></template>
        </Sidebar>
      </div>
    `,
  }),
};

export const Collapsed: Story = {
  render: () => ({
    components: { Sidebar, User },
    setup: () => ({ items, collapsed: ref(false) }),
    template: '<div style="height:320px;"><Sidebar :items="items" :collapsed="true" /></div>',
  }),
};

export const OwnLinks: Story = {
  render: () => ({
    components: { Sidebar, User },
    setup: () => ({ items, collapsed: ref(false) }),
    template: `
      <div style="height:320px;">
        <Sidebar title="Navigation">
          <a href="#dashboard" aria-current="page">Dashboard</a>
          <a href="#projects">Projects</a>
        </Sidebar>
      </div>
    `,
  }),
};

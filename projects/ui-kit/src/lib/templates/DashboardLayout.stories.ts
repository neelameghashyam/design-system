import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { NavigationItem } from '../internal/navigation';
import DashboardLayout from './DashboardLayout.vue';
import Header from '../organisms/Header.vue';
import Sidebar from '../organisms/Sidebar.vue';
import Footer from '../organisms/Footer.vue';
import PageLayout from './PageLayout.vue';

const meta: Meta = {
  title: 'Templates/DashboardLayout',
  component: DashboardLayout,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items: NavigationItem[] = [
  { label: 'Dashboard', icon: 'panel', href: '#dashboard' },
  { label: 'People', icon: 'user', href: '#people', active: true },
  { label: 'Inbox', icon: 'inbox', href: '#inbox', badge: 4 },
];

export const Default: Story = {
  render: (args) => ({
    components: { DashboardLayout, Header, Sidebar, Footer, PageLayout },
    setup: () => ({ args, items }),
    template: `
      <DashboardLayout v-bind="args">
        <template #header><Header product-name="Acme" user-name="Ada Lovelace" /></template>
        <template #sidebar><Sidebar :items="items" title="Workspace" /></template>
        <PageLayout title="People">Everyone in your workspace.</PageLayout>
        <template #aside>Tips and recent changes.</template>
        <template #footer><Footer company-name="Acme" /></template>
      </DashboardLayout>
    `,
  }),
};

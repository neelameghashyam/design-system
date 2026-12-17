import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import Tabs from './Tabs.vue';
import FormField from './FormField.vue';

const meta: Meta = {
  title: 'Molecules/Tabs',
  component: Tabs as object,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: ['line', 'pill'] },
  },
};

export default meta;
type Story = StoryObj;

const items = [
  { value: 'profile', label: 'Profile', icon: 'user' },
  { value: 'messages', label: 'Messages', badge: 3 },
  { value: 'billing', label: 'Billing', disabled: true },
];

export const Default: Story = {
  render: (args) => ({
    components: { Tabs, FormField },
    setup: () => ({ args, items, value: ref('profile') }),
    template: `
      <Tabs v-bind="args" v-model="value" :items="items" label="Account">
        <template #panel-profile><FormField label="Name" model-value="Ada" /></template>
        <template #panel-messages>Three new messages.</template>
      </Tabs>
    `,
  }),
};

export const Pill: Story = {
  render: () => ({
    components: { Tabs, FormField },
    setup: () => ({ items, value: ref('profile') }),
    template: '<Tabs :items="items" variant="pill" label="Account"><template #default="{ item }">{{ item.label }}</template></Tabs>',
  }),
};

export const Vertical: Story = {
  render: () => ({
    components: { Tabs, FormField },
    setup: () => ({ items, value: ref('profile') }),
    template: '<Tabs :items="items" orientation="vertical" label="Account"><template #default="{ item }">{{ item.label }}</template></Tabs>',
  }),
};

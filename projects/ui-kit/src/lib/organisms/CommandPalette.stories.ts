import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import type { CommandGroup } from './CommandPalette.vue';
import CommandPalette from './CommandPalette.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Organisms/CommandPalette',
  component: CommandPalette as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const groups: CommandGroup[] = [
  {
    label: 'Go to',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'panel', href: '#dashboard' },
      { id: 'members', label: 'Members', icon: 'user', href: '#members', keywords: ['people', 'team'] },
    ],
  },
  {
    label: 'Actions',
    items: [
      { id: 'new', label: 'New project', icon: 'plus', shortcut: ['mod', 'N'] },
      { id: 'upload', label: 'Upload a file', icon: 'upload', description: 'PDF or image' },
    ],
  },
];

export const Default: Story = {
  render: (args) => ({
    components: { CommandPalette, Button },
    setup: () => ({ args, groups, open: ref(false) }),
    template: `
      <div>
        <Button variant="outline" icon="search" @click="open = true">Search</Button>
        <CommandPalette v-bind="args" v-model:open="open" :groups="groups" recent-key="story-recent" />
      </div>
    `,
  }),
};

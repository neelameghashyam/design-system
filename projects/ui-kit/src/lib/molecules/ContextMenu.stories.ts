import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { MenuItems } from '../internal/menu';
import ContextMenu from './ContextMenu.vue';

const meta: Meta = {
  title: 'Molecules/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const items: MenuItems = [
  { label: 'Edit', icon: 'file', shortcut: ['mod', 'E'] },
  { label: 'View online', icon: 'external', href: 'https://example.com', external: true },
  {
    label: 'Share with',
    children: [{ label: 'Ada Lovelace' }, { label: 'Grace Hopper' }, { label: 'Everyone', disabled: true }],
  },
  { label: 'Danger zone', items: [{ label: 'Delete', icon: 'close', danger: true }] },
];

export const Default: Story = {
  render: () => ({
    components: { ContextMenu },
    setup: () => ({ items }),
    template: `
      <ContextMenu :items="items">
        <div tabindex="0" role="group" aria-label="File" style="padding:48px;border:1px dashed var(--color-border-strong);text-align:center;color:var(--color-text);">
          Right-click here, or press Shift+F10
        </div>
      </ContextMenu>
    `,
  }),
};

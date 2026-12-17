import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import type { MenuItems } from '../internal/menu';
import DropdownMenu from './DropdownMenu.vue';
import Button from '../atoms/Button.vue';

const meta: Meta = {
  title: 'Molecules/DropdownMenu',
  component: DropdownMenu,
  tags: ['autodocs'],
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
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

const columns = ref([
  { label: 'Name', checked: true },
  { label: 'Email', checked: false },
]);
const columnItems = () =>
  columns.value.map((column) => ({ ...column, onSelect: (checked: boolean) => (column.checked = checked) }));

export const Default: Story = {
  render: (args) => ({
    components: { DropdownMenu, Button },
    setup: () => ({ args, items, columnItems }),
    template: '<DropdownMenu v-bind="args" :items="items"><Button trailing-icon="chevron-down">Actions</Button></DropdownMenu>',
  }),
};

export const Checkboxes: Story = {
  render: () => ({
    components: { DropdownMenu, Button },
    setup: () => ({ items, columnItems }),
    template: '<DropdownMenu :items="columnItems()"><Button variant="outline">Columns</Button></DropdownMenu>',
  }),
};

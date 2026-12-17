import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import DataTable from './DataTable.vue';
import Badge from '../atoms/Badge.vue';
import Button from '../atoms/Button.vue';
import DropdownMenu from '../molecules/DropdownMenu.vue';

const meta: Meta = {
  title: 'Organisms/DataTable',
  component: DataTable as object,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'projects', label: 'Projects', sortable: true, align: 'end' },
  { key: 'status', label: 'Status', width: '120px' },
];

const rows = [
  { id: 1, name: 'Ada Lovelace', role: 'Engineer', projects: 12, status: 'Active' },
  { id: 2, name: 'Grace Hopper', role: 'Admiral', projects: 8, status: 'Active' },
  { id: 3, name: 'Alan Turing', role: 'Researcher', projects: 21, status: 'Invited' },
  { id: 4, name: 'Joan Clarke', role: 'Analyst', projects: 5, status: 'Active' },
  { id: 5, name: 'Mary Jackson', role: 'Engineer', projects: 9, status: 'Invited' },
];

const actions = [{ label: 'Edit' }, { label: 'Remove', danger: true }];

export const Default: Story = {
  render: (args) => ({
    components: { DataTable, Badge, Button, DropdownMenu },
    setup: () => ({ args, columns, rows, selected: ref([2]), actions }),
    template: '<DataTable v-bind="args" :columns="columns" :rows="rows" row-key="id" />',
  }),
};

export const Empty: Story = {
  render: () => ({
    components: { DataTable, Badge, Button, DropdownMenu },
    setup: () => ({ columns, rows, selected: ref([2]), actions }),
    template: '<DataTable :columns="columns" :rows="[]" />',
  }),
};

export const Loading: Story = {
  render: () => ({
    components: { DataTable, Badge, Button, DropdownMenu },
    setup: () => ({ columns, rows, selected: ref([2]), actions }),
    template: '<DataTable :columns="columns" :rows="[]" loading />',
  }),
};

export const CustomCells: Story = {
  render: () => ({
    components: { DataTable, Badge, Button, DropdownMenu },
    setup: () => ({ columns, rows, selected: ref([2]), actions }),
    template: `
      <DataTable :columns="columns" :rows="rows" row-key="id">
        <template #cell-status="{ value }">
          <Badge :variant="value === 'Active' ? 'success' : 'neutral'">{{ value }}</Badge>
        </template>
      </DataTable>
    `,
  }),
};

export const Everything: Story = {
  render: () => ({
    components: { DataTable, Badge, Button, DropdownMenu },
    setup: () => ({ columns, rows, selected: ref([2]), actions }),
    template: `
      <DataTable
        v-model:selected="selected"
        :columns="columns"
        :rows="rows"
        row-key="id"
        caption="People"
        :page-size="3"
        max-height="320px"
      >
        <template #expanded="{ row }">{{ row.name }} works on {{ row.projects }} projects.</template>
        <template #actions="{ row }">
          <DropdownMenu :items="actions" align="end">
            <Button icon="more" variant="ghost" size="sm" square :aria-label="'Actions for ' + row.name" />
          </DropdownMenu>
        </template>
      </DataTable>
    `,
  }),
};

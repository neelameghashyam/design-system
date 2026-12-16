<script setup lang="ts">
import { computed, ref } from 'vue';

export interface DataTableColumn {
  key: string;
  label: string;
  /** Lets people sort by this column by clicking its heading. */
  sortable?: boolean;
}

export type DataTableRow = Record<string, unknown>;

const props = withDefaults(
  defineProps<{
    columns: DataTableColumn[];
    rows: DataTableRow[];
    /** Field that identifies a row. Set it when rows can be added, removed or sorted. */
    rowKey?: string;
    emptyText?: string;
  }>(),
  { emptyText: 'No data to display' }
);

defineSlots<{
  [name: `cell-${string}`]: (props: { row: DataTableRow; value: unknown }) => unknown;
}>();

const sort = ref<{ key: string; descending: boolean } | null>(null);

const activeSort = computed(() => {
  const column = props.columns.find((col) => col.key === sort.value?.key);
  return column?.sortable ? sort.value : null;
});

const sortedRows = computed(() => {
  const active = activeSort.value;
  if (!active) return props.rows;

  return [...props.rows].sort((rowA, rowB) => {
    const a = rowA[active.key];
    const b = rowB[active.key];
    // Missing values go last in either direction.
    if (a == null || b == null) return Number(a == null) - Number(b == null);
    return active.descending ? compare(b, a) : compare(a, b);
  });
});

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/** Ascending, then descending, then back to the original order. */
function toggleSort(key: string) {
  if (activeSort.value?.key !== key) sort.value = { key, descending: false };
  else if (!activeSort.value.descending) sort.value = { key, descending: true };
  else sort.value = null;
}

function ariaSort(column: DataTableColumn) {
  if (!column.sortable) return undefined;
  if (activeSort.value?.key !== column.key) return 'none';
  return activeSort.value.descending ? 'descending' : 'ascending';
}

const SORT_ICONS = { none: '↕', ascending: '↑', descending: '↓' };
</script>

<template>
  <div class="cu-table-wrap">
    <table class="cu-table">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key" scope="col" :aria-sort="ariaSort(col)">
            <button
              v-if="col.sortable"
              type="button"
              class="cu-table__sort"
              @click="toggleSort(col.key)"
            >
              {{ col.label }}
              <span aria-hidden="true">{{ SORT_ICONS[ariaSort(col) ?? 'none'] }}</span>
            </button>
            <template v-else>{{ col.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="rows.length === 0">
          <td :colspan="columns.length" class="cu-table__empty">{{ emptyText }}</td>
        </tr>
        <tr v-for="(row, i) in sortedRows" :key="rowKey ? String(row[rowKey]) : i">
          <td v-for="col in columns" :key="col.key">
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">{{ row[col.key] }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.cu-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--font-size-sm);
  color: var(--color-text);

  th, td {
    text-align: left;
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  th {
    background: var(--color-surface);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover { background: var(--color-surface); }
}

.cu-table__empty {
  text-align: center;
  color: var(--color-text-muted);
  padding: var(--space-6);
}

.cu-table__sort {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:hover { color: var(--color-text); }
  &:focus-visible { @include focus-ring; }
}
</style>

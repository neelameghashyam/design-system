<script lang="ts">
/** Identifies a row: the value of its `rowKey` field. */
export type RowKey = string | number;
export type DataTableRow = Record<string, unknown>;

export interface DataTableColumn {
  key: string;
  label: string;
  /** Lets people sort by this column by clicking its heading. */
  sortable?: boolean;
  /** Any CSS width. */
  width?: string;
  align?: 'start' | 'center' | 'end';
  hidden?: boolean;
}

export interface DataTableSort {
  key: string;
  descending: boolean;
}

/** Texts for screen readers. Each one defaults to the app's messages. */
export interface DataTableLabels {
  selectAll: string;
  select: (row: string) => string;
  expand: (row: string) => string;
  actions: string;
  loading: string;
}
</script>

<script setup lang="ts" generic="Row extends object = DataTableRow">
import { computed, ref, useId, useSlots, watch } from 'vue';
import Checkbox from '../atoms/Checkbox.vue';
import Icon from '../atoms/Icon.vue';
import Skeleton from '../atoms/Skeleton.vue';
import VisuallyHidden from '../atoms/VisuallyHidden.vue';
import { useMessages } from '../internal/messages';
import { warn } from '../internal/warn';
import Pagination from '../molecules/Pagination.vue';

const props = withDefaults(
  defineProps<{
    columns: DataTableColumn[];
    rows: Row[];
    /** Field that identifies a row. Needed for selecting and expanding. */
    rowKey?: keyof Row & string;
    emptyText?: string;
    /** What the table shows. */
    caption?: string;
    loading?: boolean;
    /** The app sorts and pages, usually on a server. `rows` is then one page. */
    manual?: boolean;
    /** Optional. The table keeps track by itself without `v-model:sort`. */
    sort?: DataTableSort | null;
    /** Splits the rows into pages. */
    pageSize?: number;
    /** Starts at 1. Optional, like `sort`. */
    page?: number;
    /** How many rows there are in all, when `manual`. */
    total?: number;
    /** Keys of the selected rows. Adds checkboxes: `v-model:selected`. */
    selected?: RowKey[];
    /** Any CSS height. The rows scroll under a fixed heading when they don't fit. */
    maxHeight?: string;
    labels?: Partial<DataTableLabels>;
  }>(),
  { loading: false, manual: false, sort: undefined }
);

const emit = defineEmits<{
  (e: 'update:sort', value: DataTableSort | null): void;
  (e: 'update:page', value: number): void;
  (e: 'update:selected', value: RowKey[]): void;
}>();

defineSlots<
  {
    /** Buttons or a menu at the end of each row. */
    actions?: (props: { row: Row }) => unknown;
    /** More about a row. Adds a button that shows and hides it. */
    expanded?: (props: { row: Row }) => unknown;
    /** Replaces `emptyText`. */
    empty?: () => unknown;
  } & {
    [K in keyof Row & string as `cell-${K}`]?: (props: { row: Row; value: Row[K] }) => unknown;
  }
>();

const slots = useSlots();
const baseId = useId();
const messages = useMessages();
const text = computed<DataTableLabels>(() => ({
  selectAll: messages.value.selectAllRows,
  select: messages.value.selectRow,
  expand: messages.value.rowDetails,
  actions: messages.value.actions,
  loading: messages.value.loadingRows,
  ...props.labels,
}));
const visible = computed(() => props.columns.filter((column) => !column.hidden));

const value = (row: Row, key: string) => row[key as keyof Row];

// Sorting ---------------------------------------------------------------------

const localSort = ref<DataTableSort | null>(null);

const activeSort = computed(() => {
  const sort = props.sort === undefined ? localSort.value : props.sort;
  return props.columns.find((column) => column.key === sort?.key)?.sortable ? sort : null;
});

const sortedRows = computed(() => {
  const sort = activeSort.value;
  if (!sort || props.manual) return props.rows;

  return [...props.rows].sort((rowA, rowB) => {
    const a = value(rowA, sort.key);
    const b = value(rowB, sort.key);
    // Missing values go last in either direction.
    if (a == null || b == null) return Number(a == null) - Number(b == null);
    return sort.descending ? compare(b, a) : compare(a, b);
  });
});

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/** Ascending, then descending, then back to the original order. */
function toggleSort(key: string) {
  const current = activeSort.value?.key === key ? activeSort.value : null;
  const next = current?.descending ? null : { key, descending: !!current };
  localSort.value = next;
  emit('update:sort', next);
  if (props.pageSize) setPage(1);
}

function ariaSort(column: DataTableColumn) {
  if (!column.sortable) return undefined;
  if (activeSort.value?.key !== column.key) return 'none';
  return activeSort.value.descending ? 'descending' : 'ascending';
}

const SORT_ICONS = { none: 'sort', ascending: 'arrow-up', descending: 'arrow-down' } as const;

// Paging ----------------------------------------------------------------------

const localPage = ref(1);
const total = computed(() => (props.manual ? (props.total ?? props.rows.length) : props.rows.length));
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / (props.pageSize ?? Infinity))));
// Rows can disappear, and the page people are on with them.
const currentPage = computed(() => Math.min(props.page ?? localPage.value, pageCount.value));

function setPage(page: number) {
  if (page === (props.page ?? localPage.value)) return;
  localPage.value = page;
  emit('update:page', page);
}

const shownRows = computed(() => {
  if (!props.pageSize || props.manual) return sortedRows.value;
  const start = (currentPage.value - 1) * props.pageSize;
  return sortedRows.value.slice(start, start + props.pageSize);
});

// Rows ------------------------------------------------------------------------

const keyOf = (row: Row, index: number) => (props.rowKey ? (row[props.rowKey] as RowKey) : index);
/** The first column usually names the row. */
const nameOf = (row: Row) => String(value(row, visible.value[0]?.key) ?? '');

const selectable = computed(() => props.selected !== undefined);
const expandable = computed(() => !!slots.expanded);
const columnCount = computed(
  () => visible.value.length + Number(selectable.value) + Number(expandable.value) + Number(!!slots.actions)
);

if (!props.rowKey && (selectable.value || expandable.value)) {
  warn('DataTable', 'set `rowKey`, or a row loses its selection and details when the rows change.');
}

const selectedKeys = computed(() => new Set(props.selected));
const shownKeys = computed(() => shownRows.value.map(keyOf));
const selectedCount = computed(() => shownKeys.value.filter((key) => selectedKeys.value.has(key)).length);
const allSelected = computed(() => selectedCount.value > 0 && selectedCount.value === shownKeys.value.length);

function setSelected(keys: RowKey[], on: boolean) {
  const next = new Set(selectedKeys.value);
  for (const key of keys) {
    if (on) next.add(key);
    else next.delete(key);
  }
  emit('update:selected', [...next]);
}

// Shift selects everything between this row and the last one clicked.
let lastKey: RowKey | undefined;
let withShift = false as boolean;

function selectRow(index: number, on: boolean) {
  const last = withShift && lastKey !== undefined ? shownKeys.value.indexOf(lastKey) : -1;
  const [from, to] = last < 0 ? [index, index] : [Math.min(last, index), Math.max(last, index)];
  lastKey = shownKeys.value[index];
  setSelected(shownKeys.value.slice(from, to + 1), on);
}

const expandedKeys = ref(new Set<RowKey>());

function toggleExpanded(key: RowKey) {
  if (!expandedKeys.value.delete(key)) expandedKeys.value.add(key);
}

// Without a key, rows are known by position, which means another row by now.
watch(
  () => [props.rows, activeSort.value, currentPage.value],
  () => {
    if (!props.rowKey) expandedKeys.value.clear();
  }
);
</script>

<template>
  <div class="cu-data-table">
    <!-- Scrolls, so it has to be reachable with the keyboard. -->
    <div
      class="cu-table-wrap"
      :class="{ 'cu-table-wrap--fixed': maxHeight }"
      :style="{ maxHeight }"
      v-bind="maxHeight ? { tabindex: 0, role: caption && 'region', 'aria-label': caption } : {}"
    >
      <table class="cu-table" :class="{ 'cu-table--loading': loading }" :aria-busy="loading || undefined">
        <caption v-if="caption">{{ caption }}</caption>
        <thead>
          <tr>
            <th v-if="selectable" scope="col" class="cu-table__control">
              <Checkbox
                :model-value="allSelected"
                :indeterminate="selectedCount > 0 && !allSelected"
                :disabled="!shownRows.length"
                :aria-label="text.selectAll"
                @update:model-value="(on) => setSelected(shownKeys, on)"
              />
            </th>
            <td v-if="expandable" class="cu-table__control" />
            <th
              v-for="col in visible"
              :key="col.key"
              scope="col"
              :class="`cu-table__cell--${col.align ?? 'start'}`"
              :style="{ width: col.width }"
              :aria-sort="ariaSort(col)"
            >
              <button v-if="col.sortable" type="button" class="cu-table__sort" @click="toggleSort(col.key)">
                {{ col.label }}
                <Icon :name="SORT_ICONS[ariaSort(col) ?? 'none']" size="sm" />
              </button>
              <template v-else>{{ col.label }}</template>
            </th>
            <th v-if="$slots.actions" scope="col" class="cu-table__control">
              <VisuallyHidden>{{ text.actions }}</VisuallyHidden>
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-if="loading && !rows.length">
            <tr v-for="i in pageSize ?? 5" :key="i">
              <td v-for="j in columnCount" :key="j"><Skeleton /></td>
            </tr>
          </template>
          <tr v-else-if="!rows.length">
            <td :colspan="columnCount" class="cu-table__empty"><slot name="empty">{{ emptyText ?? messages.noData }}</slot></td>
          </tr>
          <template v-for="(row, i) in shownRows" :key="keyOf(row, i)">
            <tr :class="{ 'cu-table__row--selected': selectedKeys.has(shownKeys[i]) }">
              <td v-if="selectable" class="cu-table__control" @click.capture="withShift = $event.shiftKey">
                <Checkbox
                  :model-value="selectedKeys.has(shownKeys[i])"
                  :aria-label="text.select(nameOf(row))"
                  @update:model-value="(on) => selectRow(i, on)"
                />
              </td>
              <td v-if="expandable" class="cu-table__control">
                <button
                  type="button"
                  class="cu-control__button"
                  :aria-label="text.expand(nameOf(row))"
                  :aria-expanded="expandedKeys.has(shownKeys[i])"
                  :aria-controls="expandedKeys.has(shownKeys[i]) ? `${baseId}-${shownKeys[i]}` : undefined"
                  @click="toggleExpanded(shownKeys[i])"
                >
                  <Icon class="cu-table__chevron" name="chevron-down" size="sm" />
                </button>
              </td>
              <td v-for="col in visible" :key="col.key" :class="`cu-table__cell--${col.align ?? 'start'}`">
                <slot :name="(`cell-${col.key}` as never)" :row="row" :value="value(row, col.key)">
                  {{ value(row, col.key) }}
                </slot>
              </td>
              <td v-if="$slots.actions" class="cu-table__control"><slot name="actions" :row="row" /></td>
            </tr>
            <tr v-if="expandedKeys.has(shownKeys[i])" :id="`${baseId}-${shownKeys[i]}`" class="cu-table__details">
              <td :colspan="columnCount"><slot name="expanded" :row="row" /></td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <VisuallyHidden role="status">{{ loading ? text.loading : '' }}</VisuallyHidden>
    <Pagination
      v-if="pageSize && pageCount > 1"
      class="cu-data-table__pages"
      :page="currentPage"
      :page-size="pageSize"
      :total="total"
      @update:page="setPage"
    />
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-data-table { min-width: 0; }
.cu-data-table__pages { display: flex; justify-content: flex-end; margin-top: var(--space-3); }

.cu-table-wrap {
  // Holds text hidden for screen readers too, which would otherwise widen the page.
  position: relative;
  overflow: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  &:focus-visible { @include focus-ring; }
}

.cu-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);

  caption {
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
    font-weight: var(--font-weight-medium);
    text-align: start;
  }

  th,
  td {
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
    text-align: start;
  }

  thead :is(th, td) {
    background: var(--color-surface);
    color: var(--color-text-muted);
    font-weight: var(--font-weight-medium);
    white-space: nowrap;
  }

  .cu-table-wrap--fixed & thead :is(th, td) {
    position: sticky;
    top: 0;
    z-index: var(--z-sticky);
  }

  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover { background: var(--color-surface); }

  &--loading tbody { opacity: 0.6; }

  // After the rules for all cells, so these win.
  .cu-table__cell--center { text-align: center; }
  .cu-table__cell--end { text-align: end; }
  .cu-table__control { width: 1px; padding-inline-end: 0; white-space: nowrap; user-select: none; }
  .cu-table__control:last-child { padding-inline-end: var(--space-4); }
  .cu-table__control :deep(.cu-checkbox) { min-height: 0; } // level with the text next to it
  .cu-table__empty { padding: var(--space-6); color: var(--color-text-muted); text-align: center; }
  .cu-table__row--selected { background: var(--color-primary-light); }
  .cu-table__details { background: var(--color-surface); }
}

.cu-table__chevron {
  transition: transform var(--duration-base) var(--ease-standard);

  [aria-expanded='true'] > & { transform: rotate(180deg); }
}

.cu-table__sort {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  min-height: 1.5rem;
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

<script lang="ts">
import type { IconSource } from '../internal/types';

export interface TreeNode {
  /** Has to be unique in the whole tree. */
  value: string;
  label: string;
  icon?: IconSource;
  disabled?: boolean;
  children?: TreeNode[];
  /** The children still have to be loaded, with `loadChildren`. */
  lazy?: boolean;
}
</script>

<script setup lang="ts" generic="M extends boolean = false">
import { TreeItem, TreeRoot } from 'reka-ui';
import { computed, reactive, ref } from 'vue';
import Icon from '../atoms/Icon.vue';
import Spinner from '../atoms/Spinner.vue';

const props = defineProps<{
  items: TreeNode[];
  /** Value of the selected item, or an array with `multiple`. */
  modelValue?: M extends true ? string[] : string;
  multiple?: M & boolean;
  /** Values of the open items. Optional: the tree keeps track without `v-model:expanded`. */
  expanded?: string[];
  /** Called once, the first time a `lazy` item opens. It closes again when this fails. */
  loadChildren?: (item: TreeNode) => Promise<TreeNode[]>;
  /** What the tree contains, for screen readers. */
  label?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: M extends true ? string[] : string): void;
  (e: 'update:expanded', value: string[]): void;
  (e: 'load-error', error: unknown, item: TreeNode): void;
}>();
defineSlots<{
  /** Content of one item. */
  item?: (props: { item: TreeNode; expanded: boolean; selected: boolean }) => unknown;
}>();

// The tree underneath compares items by key, so an object with only that will do.
const asItem = (value: string) => ({ value }) as TreeNode;
const selected = computed(() => {
  const values = [props.modelValue ?? []].flat() as string[];
  return props.multiple ? values.map(asItem) : values.map(asItem)[0];
});

function select(value: unknown) {
  if (props.multiple) emit('update:modelValue', (value as TreeNode[]).map((item) => item.value) as never);
  // Choosing the same item again keeps it, like a radio button.
  else if (value) emit('update:modelValue', (value as TreeNode).value as never);
}

const loaded = reactive(new Map<string, TreeNode[]>());
const loading = reactive(new Set<string>());

/** Undefined for an item that can't open. */
function childrenOf(item: TreeNode): TreeNode[] | undefined {
  const children = item.children ?? (item.lazy ? loaded.get(item.value) : undefined);
  if (children) return children.length ? children : undefined;
  return item.lazy ? [] : undefined;
}

const localExpanded = ref<string[]>([]);
const open = computed(() => props.expanded ?? localExpanded.value);

function setOpen(values: string[]) {
  localExpanded.value = values;
  emit('update:expanded', values);
}

async function onToggle(item: TreeNode) {
  const { value } = item;
  if (!item.lazy || item.children || loaded.has(value) || loading.has(value) || open.value.includes(value)) return;
  loading.add(value);
  try {
    loaded.set(value, (await props.loadChildren?.(item)) ?? []);
  } catch (error) {
    setOpen(open.value.filter((other) => other !== value));
    emit('load-error', error, item);
  } finally {
    loading.delete(value);
  }
}
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    class="cu-tree"
    :items="items"
    :get-key="(item) => item.value"
    :get-children="childrenOf"
    :model-value="(selected as never)"
    :multiple="multiple"
    :expanded="open"
    :aria-label="label"
    @update:model-value="select"
    @update:expanded="setOpen"
  >
    <TreeItem
      v-for="node in flattenItems"
      v-slot="{ isExpanded, isSelected }"
      :key="node._id"
      v-bind="node.bind"
      class="cu-tree__item"
      :style="{ '--cu-tree-level': node.level - 1 }"
      :disabled="node.value.disabled"
      :aria-busy="loading.has(node.value.value) || undefined"
      @toggle="onToggle(node.value)"
    >
      <Spinner v-if="loading.has(node.value.value)" class="cu-tree__toggle" size="sm" />
      <Icon
        v-else-if="node.hasChildren"
        class="cu-tree__toggle cu-icon--flip"
        :class="{ 'cu-tree__toggle--open': isExpanded }"
        name="chevron-right"
        size="sm"
      />
      <span v-else class="cu-tree__toggle" />
      <slot name="item" :item="node.value" :expanded="isExpanded" :selected="isSelected">
        <Icon v-if="node.value.icon" :name="node.value.icon" size="sm" />
        <span class="cu-tree__label">{{ node.value.label }}</span>
      </slot>
    </TreeItem>
  </TreeRoot>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-tree {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

.cu-tree__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 2rem;
  padding: var(--space-1) var(--space-2);
  padding-inline-start: calc(var(--space-2) + var(--cu-tree-level) * var(--space-5));
  border-radius: var(--radius-sm);
  outline: none;
  cursor: pointer;
  user-select: none;

  &:hover { background: var(--color-surface); }
  &:focus-visible { @include focus-ring; }
  &[data-selected] { background: var(--color-primary-light); color: var(--color-primary-dark); }
  &[data-disabled] { opacity: 0.5; cursor: not-allowed; }
}

.cu-tree__toggle {
  flex-shrink: 0;
  width: 0.875rem;
  height: 0.875rem;

  &--open,
  [dir='rtl'] &--open { transform: rotate(90deg); }
}

.cu-tree__label { min-width: 0; overflow-wrap: anywhere; }
</style>

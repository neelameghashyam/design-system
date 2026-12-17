<script setup lang="ts">
import { computed } from 'vue';
import Button from '../atoms/Button.vue';
import { pageList } from '../internal/pages';
import type { LinkTarget, Size } from '../internal/types';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    /** Starts at 1. */
    page: number;
    /** How many items there are in total, not pages. */
    total: number;
    pageSize?: number;
    /** How many pages to show on each side of the current one. */
    siblings?: number;
    /** Makes links of the buttons: gets a page, returns where it goes. */
    to?: (page: number) => LinkTarget;
    size?: Size;
    label?: string;
    previousLabel?: string;
    nextLabel?: string;
    pageLabel?: (page: number) => string;
  }>(),
  {
    pageSize: 10,
    siblings: 1,
    size: 'sm',
  }
);

const text = useText(props, { label: 'pages', previousLabel: 'previousPage', nextLabel: 'nextPage', pageLabel: 'page' });

/** Only sent by buttons. With `to`, the new address decides the page. */
const emit = defineEmits<{ (e: 'update:page', page: number): void }>();

const count = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
const pages = computed(() => pageList(props.page, count.value, props.siblings));

function target(page: number) {
  const enabled = page >= 1 && page <= count.value;
  return {
    size: props.size,
    square: true,
    disabled: !enabled,
    ...(props.to && enabled ? { to: props.to(page) } : { onClick: () => emit('update:page', page) }),
  };
}
</script>

<template>
  <nav :aria-label="text.label">
    <ul class="cu-pagination">
      <li>
        <Button class="cu-icon--flip" variant="ghost" icon="chevron-left" :aria-label="text.previousLabel" v-bind="target(page - 1)" />
      </li>
      <li v-for="(item, i) in pages" :key="i">
        <Button
          v-if="item"
          class="cu-pagination__page"
          :variant="item === page ? 'primary' : 'ghost'"
          :aria-label="text.pageLabel(item)"
          :aria-current="item === page ? 'page' : undefined"
          v-bind="target(item)"
        >
          {{ item }}
        </Button>
        <span v-else class="cu-pagination__gap" aria-hidden="true">…</span>
      </li>
      <li>
        <Button class="cu-icon--flip" variant="ghost" icon="chevron-right" :aria-label="text.nextLabel" v-bind="target(page + 1)" />
      </li>
    </ul>
  </nav>
</template>

<style scoped lang="scss">
.cu-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
}

// Grows for long numbers instead of cutting them off.
.cu-pagination__page { aspect-ratio: auto; min-width: var(--control-height-sm); padding-inline: var(--space-1); }
.cu-pagination__gap { display: inline-block; min-width: var(--control-height-sm); text-align: center; }
</style>

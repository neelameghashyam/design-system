<script setup lang="ts" generic="K extends string = string">
export interface DescriptionItem<Key extends string = string> {
  label: string;
  value?: string | number | null;
  /** Names the slot for this value: `value-<key>`. */
  key?: Key;
}

withDefaults(
  defineProps<{
    items: DescriptionItem<K>[];
    columns?: 1 | 2;
    /** Puts the value next to its label, or under it. */
    orientation?: 'horizontal' | 'vertical';
    /** Stands in for a missing value. */
    emptyText?: string;
  }>(),
  { columns: 1, orientation: 'horizontal', emptyText: '–' }
);

defineSlots<{ [Name in `value-${K}`]?: (props: { item: DescriptionItem<K> }) => unknown }>();

const isEmpty = (value: unknown) => value === undefined || value === null || value === '';
</script>

<template>
  <dl class="cu-description-list" :class="[`cu-description-list--${orientation}`, `cu-description-list--columns-${columns}`]">
    <div v-for="(item, i) in items" :key="item.key ?? i" class="cu-description-list__item">
      <dt>{{ item.label }}</dt>
      <dd>
        <slot :name="(`value-${item.key}` as never)" :item="item">{{ isEmpty(item.value) ? emptyText : item.value }}</slot>
      </dd>
    </div>
  </dl>
</template>

<style scoped lang="scss">
.cu-description-list {
  display: grid;
  column-gap: var(--space-6);
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);

  // Back to one column when there is no room for two.
  &--columns-2 { grid-template-columns: repeat(auto-fit, minmax(min(100%, max(16.25rem, 40%)), 1fr)); }
}

.cu-description-list__item {
  display: flex;
  gap: var(--space-1) var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);

  .cu-description-list--vertical > & { flex-direction: column; }
}

dt {
  flex: 0 0 35%;
  color: var(--color-text-muted);

  .cu-description-list--vertical & { flex: none; }
}

dd { flex: 1; min-width: 0; margin: 0; overflow-wrap: anywhere; }
</style>

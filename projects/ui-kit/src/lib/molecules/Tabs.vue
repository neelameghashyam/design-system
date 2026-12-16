<script setup lang="ts" generic="T extends string = string">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { computed, ref } from 'vue';
import Badge from '../atoms/Badge.vue';
import Icon from '../atoms/Icon.vue';
import type { IconSource } from '../internal/types';

export interface TabItem<V extends string = string> {
  value: V;
  label: string;
  icon?: IconSource;
  /** A short text after the label, such as a count. */
  badge?: string | number;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: TabItem<T>[];
    /** The open tab. Starts with the first one that isn't disabled. */
    modelValue?: T;
    orientation?: 'horizontal' | 'vertical';
    variant?: 'line' | 'pill';
    /** Keeps closed panels on the page, so what people typed there isn't lost. */
    keepMounted?: boolean;
    /** What the tabs are about, for screen readers. */
    label?: string;
  }>(),
  { orientation: 'horizontal', variant: 'line', keepMounted: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', value: T): void }>();
defineSlots<
  {
    /** The panel of every tab that has no slot of its own. */
    default?: (props: { item: TabItem<T> }) => unknown;
  } & {
    /** The panel of one tab. */
    [K in `panel-${T}`]?: (props: { item: TabItem<T> }) => unknown;
  }
>();

const local = ref<string>();
const active = computed(
  () => props.modelValue ?? local.value ?? props.items.find((item) => !item.disabled)?.value
);

function select(value: string | number) {
  local.value = value as T;
  emit('update:modelValue', value as T);
}
</script>

<template>
  <TabsRoot
    class="cu-tabs"
    :class="[`cu-tabs--${orientation}`, `cu-tabs--${variant}`]"
    :model-value="active"
    :orientation="orientation"
    :unmount-on-hide="!keepMounted"
    @update:model-value="select"
  >
    <TabsList class="cu-tabs__list" :aria-label="label">
      <TabsTrigger v-for="item in items" :key="item.value" class="cu-tabs__tab" :value="item.value" :disabled="item.disabled">
        <Icon v-if="item.icon" :name="item.icon" size="sm" />
        {{ item.label }}
        <Badge v-if="item.badge !== undefined" size="sm">{{ item.badge }}</Badge>
      </TabsTrigger>
    </TabsList>
    <TabsContent v-for="item in items" :key="item.value" class="cu-tabs__panel" :value="item.value">
      <slot v-if="$slots[`panel-${item.value}`]" :name="`panel-${item.value}`" :item="item" />
      <slot v-else :item="item" />
    </TabsContent>
  </TabsRoot>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-tabs {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  color: var(--color-text);

  &--vertical { flex-direction: row; gap: var(--space-5); }
}

.cu-tabs__list {
  display: flex;
  gap: var(--space-1);
  // Scrolls sideways when the tabs don't fit.
  overflow-x: auto;
  scrollbar-width: thin;

  .cu-tabs--vertical > & { flex-direction: column; flex-shrink: 0; }
  .cu-tabs--line.cu-tabs--horizontal > & { box-shadow: inset 0 -1px var(--color-border); }
  .cu-tabs--line.cu-tabs--vertical > & { border-inline-start: 1px solid var(--color-border); }

  .cu-tabs--pill > & {
    align-self: flex-start;
    max-width: 100%;
    padding: var(--space-1);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
}

.cu-tabs__tab {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
  min-height: var(--control-height-md);
  padding: 0 var(--space-3);
  border: 0 solid transparent;
  background: none;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--duration-base) var(--ease-standard);

  &:hover:not(:disabled) { color: var(--color-text); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  // Inside the tab, because the list clips what sticks out.
  &:focus-visible { outline: 2px solid var(--color-primary); outline-offset: -2px; border-radius: var(--radius-sm); }

  .cu-tabs--line.cu-tabs--horizontal > .cu-tabs__list > & { border-bottom-width: 2px; }
  .cu-tabs--line.cu-tabs--vertical > .cu-tabs__list > & { border-inline-start-width: 2px; }
  .cu-tabs--line > .cu-tabs__list > &[data-state='active'] { border-color: var(--color-primary); color: var(--color-primary); }

  .cu-tabs--pill > .cu-tabs__list > & { min-height: var(--control-height-sm); border-radius: var(--radius-sm); }
  .cu-tabs--pill > .cu-tabs__list > &[data-state='active'] {
    background: var(--color-bg);
    color: var(--color-text);
    box-shadow: var(--shadow-sm);
  }
}

.cu-tabs__panel {
  flex: 1;
  min-width: 0;

  &:focus-visible { @include focus-ring; border-radius: var(--radius-sm); }
}
</style>

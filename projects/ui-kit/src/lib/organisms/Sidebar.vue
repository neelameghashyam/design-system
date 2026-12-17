<script setup lang="ts">
import { useId } from 'vue';
import Icon from '../atoms/Icon.vue';
import type { NavigationItem } from '../internal/navigation';
import Tooltip from '../molecules/Tooltip.vue';
import NavigationMenu from './NavigationMenu.vue';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    title?: string;
    /** Links. Use the default slot for your own. */
    items?: NavigationItem[];
    /** Adds a button that narrows the sidebar to its icons: `v-model:collapsed`. Needs `items`. */
    collapsed?: boolean;
    collapseLabel?: string;
  }>(),
  { collapsed: undefined }
);

const text = useText(props, { title: 'navigation', collapseLabel: 'showOnlyIcons' });

defineEmits<{ (e: 'update:collapsed', value: boolean): void }>();
defineSlots<{
  header?: (props: { collapsed: boolean }) => unknown;
  default?: () => unknown;
  footer?: (props: { collapsed: boolean }) => unknown;
}>();

const titleId = useId();
</script>

<template>
  <aside class="cu-sidebar" :class="{ 'cu-sidebar--collapsed': collapsed }" :aria-labelledby="titleId">
    <div v-if="$slots.header" class="cu-sidebar__header"><slot name="header" :collapsed="!!collapsed" /></div>
    <h4 v-show="!collapsed" :id="titleId" class="cu-sidebar__title">{{ text.title }}</h4>
    <div class="cu-sidebar__content">
      <NavigationMenu v-if="items" :items="items" orientation="vertical" :collapsed="collapsed" :label="text.title" />
      <nav v-if="$slots.default" class="cu-sidebar__nav" :aria-labelledby="titleId"><slot /></nav>
    </div>
    <div v-if="$slots.footer" class="cu-sidebar__footer"><slot name="footer" :collapsed="!!collapsed" /></div>
    <Tooltip v-if="collapsed !== undefined" :text="text.collapseLabel" side="right">
      <button
        type="button"
        class="cu-control__button cu-sidebar__toggle"
        :aria-label="text.collapseLabel"
        :aria-pressed="collapsed"
        @click="$emit('update:collapsed', !collapsed)"
      >
        <Icon class="cu-icon--flip" name="panel" />
      </button>
    </Tooltip>
  </aside>
</template>

<style scoped lang="scss">
.cu-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  box-sizing: border-box;
  width: 240px;
  height: 100%;
  padding: var(--space-5) var(--space-4);
  border-inline-end: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);

  &--collapsed { align-items: center; width: 64px; padding-inline: var(--space-2); }
}

.cu-sidebar__title {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.cu-sidebar__content { flex: 1; min-height: 0; overflow-y: auto; }
.cu-sidebar__toggle { align-self: flex-start; width: var(--control-height-md); height: var(--control-height-md); }

.cu-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  :deep(a) {
    display: block;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--color-text);
    font-size: var(--font-size-sm);
    text-decoration: none;

    &:hover,
    &[aria-current='page'] { background: var(--color-primary-light); color: var(--color-primary-dark); }
    &[aria-current='page'] { font-weight: var(--font-weight-medium); }
  }
}
</style>

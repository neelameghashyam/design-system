<script setup lang="ts">
import Breadcrumb, { type BreadcrumbItem } from '../molecules/Breadcrumb.vue';

/** The inside of one page: where you are, what it's called and what you can do. */
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    breadcrumb?: BreadcrumbItem[];
    /** Keeps lines of text short enough to read. */
    narrow?: boolean;
  }>(),
  { narrow: false }
);

defineSlots<{
  /** Replaces the text of the title. It stays the main heading of the page. */
  title?: () => unknown;
  breadcrumb?: () => unknown;
  /** Buttons for the whole page. */
  actions?: () => unknown;
  default: () => unknown;
}>();
</script>

<template>
  <div class="cu-page" :class="{ 'cu-page--narrow': narrow }">
    <div class="cu-page__header">
      <slot name="breadcrumb"><Breadcrumb v-if="breadcrumb" :items="breadcrumb" /></slot>
      <div class="cu-page__heading">
        <div>
          <h1 v-if="title || $slots.title" class="cu-page__title"><slot name="title">{{ title }}</slot></h1>
          <p v-if="description" class="cu-page__description">{{ description }}</p>
        </div>
        <div v-if="$slots.actions" class="cu-page__actions"><slot name="actions" /></div>
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.cu-page {
  width: 100%;
  color: var(--color-text);

  &--narrow { max-width: 720px; margin-inline: auto; }
}

.cu-page__header { display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-5); }

.cu-page__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
}

.cu-page__title { margin: 0; font-size: var(--font-size-xl); line-height: var(--line-height-tight); }
.cu-page__description { margin: var(--space-1) 0 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }
.cu-page__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>

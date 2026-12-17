<script setup lang="ts">
import Icon from '../atoms/Icon.vue';
import type { IconSource, Size } from '../internal/types';

withDefaults(
  defineProps<{ title: string; description?: string; icon?: IconSource; size?: Size }>(),
  { icon: 'inbox', size: 'md' }
);
</script>

<template>
  <div class="cu-empty-state" :class="`cu-empty-state--${size}`">
    <div class="cu-empty-state__icon">
      <slot name="icon"><Icon :name="icon" size="lg" /></slot>
    </div>
    <h3 class="cu-empty-state__title">{{ title }}</h3>
    <p v-if="description" class="cu-empty-state__description">{{ description }}</p>
    <div v-if="$slots.action" class="cu-empty-state__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.cu-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-7) var(--space-5);
  color: var(--color-text-muted);

  &--sm { padding: var(--space-4); }
  &--lg { padding: calc(var(--space-7) * 2) var(--space-5); }
}

.cu-empty-state__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  margin-bottom: var(--space-3);
  border-radius: 50%;
  background: var(--color-surface);
  font-size: 2rem;
}

.cu-empty-state__title {
  font-size: var(--font-size-lg);
  color: var(--color-text);
  margin: 0 0 var(--space-2);
}

.cu-empty-state__description {
  font-size: var(--font-size-sm);
  max-width: 20rem;
  margin: 0 0 var(--space-4);
}
</style>

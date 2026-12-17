<script setup lang="ts">
import type { IconSource, Size } from '../internal/types';
import Icon from './Icon.vue';

withDefaults(
  defineProps<{
    variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
    size?: Size;
    icon?: IconSource;
  }>(),
  { variant: 'neutral', size: 'md' }
);
</script>

<template>
  <span class="cu-badge" :class="[`cu-badge--${variant}`, `cu-badge--${size}`]">
    <Icon v-if="icon" :name="icon" size="sm" />
    <slot />
  </span>
</template>

<style scoped lang="scss">
.cu-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;

  &--sm { padding: 0 0.375rem; }
  &--lg { padding: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }

  &--neutral { background: var(--color-surface); color: var(--color-text-muted); }
  &--primary { background: var(--color-primary-light); color: var(--color-primary-dark); }
  &--success { background: var(--color-success-light); color: var(--color-success-dark); }
  &--warning { background: var(--color-warning-light); color: var(--color-warning-dark); }
  &--danger { background: var(--color-danger-light); color: var(--color-danger-dark); }
  &--info { background: var(--color-info-light); color: var(--color-info-dark); }
}
</style>

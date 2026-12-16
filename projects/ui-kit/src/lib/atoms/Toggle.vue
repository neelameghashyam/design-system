<script setup lang="ts">
import type { IconSource, Size } from '../internal/types';
import Icon from './Icon.vue';

const pressed = defineModel<boolean>('pressed', { default: false });

withDefaults(defineProps<{ icon?: IconSource; size?: Size; disabled?: boolean }>(), {
  size: 'md',
  disabled: false,
});
</script>

<template>
  <button
    type="button"
    class="cu-toggle"
    :class="`cu-toggle--${size}`"
    :aria-pressed="pressed"
    :disabled="disabled"
    @click="pressed = !pressed"
  >
    <Icon v-if="icon" :name="icon" />
    <slot />
  </button>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-width: var(--control-height-md);
  min-height: var(--control-height-md);
  padding: 0 var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;

  &--sm { min-width: var(--control-height-sm); min-height: var(--control-height-sm); font-size: var(--font-size-xs); }
  &--lg { min-width: var(--control-height-lg); min-height: var(--control-height-lg); font-size: var(--font-size-md); }

  &:hover:not(:disabled) { background: var(--color-surface); color: var(--color-text); }
  &:focus-visible { @include focus-ring; border-color: var(--color-primary); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }

  &[aria-pressed='true'],
  &[aria-pressed='true']:hover:not(:disabled) {
    border-color: var(--color-primary);
    background: var(--color-primary-light);
    color: var(--color-primary-dark);
  }
}
</style>

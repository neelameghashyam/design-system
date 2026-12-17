<script setup lang="ts">
import { useText } from '../internal/messages';

const props = withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg'; color?: string; label?: string }>(), {
  size: 'md',
});

const text = useText(props, { label: 'loading' });
</script>

<template>
  <span
    class="cu-spinner"
    :class="`cu-spinner--${size}`"
    :style="color ? { borderTopColor: color, borderRightColor: color } : {}"
    role="status"
    :aria-label="text.label"
  />
</template>

<style scoped lang="scss">
.cu-spinner {
  display: inline-block;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-right-color: var(--color-primary); // physical on purpose: the arc spins
  border-radius: 50%;
  animation: cu-spin 0.7s linear infinite;

  &--sm { width: 0.875rem; height: 0.875rem; }
  &--md { width: 1.5rem; height: 1.5rem; }
  &--lg { width: 2.25rem; height: 2.25rem; }
}

@keyframes cu-spin {
  to { transform: rotate(360deg); }
}
</style>

<script setup lang="ts">
import { icons } from '../internal/icons';
import type { IconSource, Size } from '../internal/types';

withDefaults(
  defineProps<{
    name: IconSource;
    size?: Size;
    /** Describes the icon to screen readers. Leave out when text next to it says the same. */
    label?: string;
  }>(),
  { size: 'md' }
);
</script>

<template>
  <svg
    v-if="typeof name === 'string'"
    class="cu-icon"
    :class="`cu-icon--${size}`"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  >
    <component :is="tag" v-for="([tag, shape], i) in icons[name]" :key="i" v-bind="shape" />
  </svg>
  <component
    :is="name"
    v-else
    class="cu-icon"
    :class="`cu-icon--${size}`"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  />
</template>

<style lang="scss">
.cu-icon {
  flex-shrink: 0;

  &--sm { width: 0.875rem; height: 0.875rem; }
  &--md { width: 1.125rem; height: 1.125rem; }
  &--lg { width: 1.5rem; height: 1.5rem; }
}

// Arrows that mean "back" or "forward" follow the reading direction.
[dir='rtl'] .cu-icon--flip { transform: scaleX(-1); }
</style>

<script setup lang="ts">
withDefaults(
  defineProps<{ width?: string; height?: string; shape?: 'text' | 'rect' | 'circle' }>(),
  { shape: 'text' }
);
</script>

<template>
  <!-- Hidden from screen readers. Put `aria-busy` on the region that is loading. -->
  <span class="cu-skeleton" :class="`cu-skeleton--${shape}`" :style="{ width, height }" aria-hidden="true" />
</template>

<style scoped lang="scss">
.cu-skeleton {
  display: block;
  width: 100%;
  background: var(--color-border);
  animation: cu-pulse 1.5s ease-in-out infinite;

  &--text { height: 1em; border-radius: var(--radius-sm); }
  &--rect { height: 96px; border-radius: var(--radius-md); }
  &--circle { width: 40px; height: 40px; border-radius: 50%; }
}

@keyframes cu-pulse { 50% { opacity: 0.45; } }
</style>

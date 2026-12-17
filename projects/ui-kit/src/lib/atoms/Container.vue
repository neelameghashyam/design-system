<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg' | 'full'; as?: string }>(), {
  size: 'lg',
  as: 'div',
});
</script>

<template>
  <component :is="as" class="cu-container" :class="`cu-container--${size}`"><slot /></component>
</template>

<style scoped lang="scss">
.cu-container {
  width: 100%;
  margin-inline: auto;
  padding-inline: clamp(var(--space-4), 4vw, var(--space-6));

  &--sm { max-width: 40rem; }
  &--md { max-width: 60rem; }
  &--lg { max-width: 80rem; }
}
</style>

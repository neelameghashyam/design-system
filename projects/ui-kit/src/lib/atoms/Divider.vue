<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical';
    /** Text in the middle of a horizontal divider, such as "or". */
    label?: string;
    /** Hides it from screen readers when it's only visual. */
    decorative?: boolean;
  }>(),
  { orientation: 'horizontal', decorative: false }
);
</script>

<template>
  <div v-if="label" class="cu-divider-labelled" :aria-hidden="decorative || undefined">{{ label }}</div>
  <hr
    v-else
    class="cu-divider"
    :class="`cu-divider--${orientation}`"
    :aria-orientation="orientation === 'vertical' ? 'vertical' : undefined"
    :aria-hidden="decorative || undefined"
  />
</template>

<style scoped lang="scss">
.cu-divider {
  border: none;
  background: var(--color-border);
  flex-shrink: 0;

  &--horizontal { width: 100%; height: 1px; margin: var(--space-4) 0; }
  &--vertical { width: 1px; height: 100%; margin: 0 var(--space-4); align-self: stretch; }
}

.cu-divider-labelled {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: var(--space-4) 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--color-border);
  }
}
</style>

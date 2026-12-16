<script setup lang="ts">
withDefaults(
  defineProps<{
    padded?: boolean;
    title?: string;
    description?: string;
    variant?: 'elevated' | 'outline' | 'soft';
  }>(),
  { padded: true, variant: 'elevated' }
);
</script>

<template>
  <div class="cu-card" :class="[`cu-card--${variant}`, { 'cu-card--padded': padded }]">
    <div v-if="title || description || $slots.header" class="cu-card__header">
      <slot name="header">
        <h3 v-if="title" class="cu-card__title">{{ title }}</h3>
        <p v-if="description" class="cu-card__description">{{ description }}</p>
      </slot>
    </div>
    <slot />
    <div v-if="$slots.footer" class="cu-card__footer"><slot name="footer" /></div>
  </div>
</template>

<style scoped lang="scss">
.cu-card {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  &--padded { padding: var(--space-5); }
  &--elevated { box-shadow: var(--shadow-sm); }
  &--soft { background: var(--color-surface); border-color: transparent; }
}

.cu-card__header { margin-bottom: var(--space-4); }
.cu-card__title { margin: 0; font-size: var(--font-size-md); line-height: var(--line-height-tight); }

.cu-card__description {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.cu-card__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-5);
}
</style>

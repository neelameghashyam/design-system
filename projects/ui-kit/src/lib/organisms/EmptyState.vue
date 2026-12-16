<script setup lang="ts">
withDefaults(
  defineProps<{ title: string; description?: string }>(),
  {}
);
</script>

<template>
  <div class="cu-empty-state">
    <div class="cu-empty-state__icon">
      <slot name="icon">📭</slot>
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
}

.cu-empty-state__icon {
  font-size: 40px;
  margin-bottom: var(--space-3);
}

.cu-empty-state__title {
  font-size: var(--font-size-lg);
  color: var(--color-text);
  margin: 0 0 var(--space-2);
}

.cu-empty-state__description {
  font-size: var(--font-size-sm);
  max-width: 320px;
  margin: 0 0 var(--space-4);
}
</style>
<script setup lang="ts">
withDefaults(defineProps<{ title?: string }>(), { title: 'Navigation' });
</script>

<template>
  <aside class="cu-sidebar">
    <h4 class="cu-sidebar__title">{{ title }}</h4>
    <nav class="cu-sidebar__nav">
      <slot />
    </nav>
  </aside>
</template>

<style scoped lang="scss">
.cu-sidebar {
  width: 240px;
  height: 100%;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  padding: var(--space-5) var(--space-4);
  box-sizing: border-box;
}

.cu-sidebar__title {
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  margin: 0 0 var(--space-4);
}

.cu-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  :deep(a) {
    display: block;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--color-text);
    text-decoration: none;
    font-size: var(--font-size-sm);

    &:hover { background: var(--color-primary-light); color: var(--color-primary-dark); }
  }
}
</style>
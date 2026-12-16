<script setup lang="ts">
withDefaults(defineProps<{ companyName?: string; year?: number }>(), {
  companyName: 'Your Company',
  year: () => new Date().getFullYear(),
});
</script>

<template>
  <footer class="cu-footer">
    <slot><span>© {{ year }} {{ companyName }}. All rights reserved.</span></slot>
    <div v-if="$slots.links" class="cu-footer__links">
      <slot name="links" />
    </div>
  </footer>
</template>

<style scoped lang="scss">
.cu-footer {
  display: flex;
  flex-wrap: wrap; // stacks on small screens
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.cu-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);

  :deep(a:not(.cu-link)) { color: inherit; }
}
</style>

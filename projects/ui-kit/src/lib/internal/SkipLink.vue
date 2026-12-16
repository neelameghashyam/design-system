<script setup lang="ts">
/** The first thing Tab reaches on a page. Jumps over the navigation. */
const props = defineProps<{ target: string; label: string }>();

// Moves focus by itself instead of through the address, which belongs to the router.
function skip() {
  document.getElementById(props.target)?.focus();
}
</script>

<template>
  <a class="cu-skip-link" :href="`#${target}`" @click.prevent="skip">{{ label }}</a>
</template>

<style scoped lang="scss">
.cu-skip-link {
  position: fixed;
  top: var(--space-2);
  inset-inline-start: var(--space-2);
  z-index: var(--z-tooltip);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-on-solid);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  text-decoration: none;

  &:not(:focus) { transform: translateY(-200%); }
}
</style>

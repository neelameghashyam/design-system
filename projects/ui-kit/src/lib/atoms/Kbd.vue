<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { Size } from '../internal/types';

const props = withDefaults(
  defineProps<{
    /** One or more keys. `mod` is ⌘ on a Mac and Ctrl elsewhere. */
    keys?: string | string[];
    size?: Size;
  }>(),
  { size: 'md' }
);

// Unknown while rendering on a server, so start with the common case.
const isMac = ref(false);
onMounted(() => (isMac.value = /Mac|iPhone|iPad/.test(navigator.platform)));

const SYMBOLS: Record<string, string> = {
  shift: '⇧',
  enter: '↵',
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  escape: 'Esc',
};

const shown = computed(() =>
  [props.keys ?? []].flat().map((key) => {
    const name = key.toLowerCase();
    if (name === 'mod') return isMac.value ? '⌘' : 'Ctrl';
    if (name === 'alt') return isMac.value ? '⌥' : 'Alt';
    return SYMBOLS[name] ?? (key.length === 1 ? key.toUpperCase() : key);
  })
);
</script>

<template>
  <span class="cu-kbd-group">
    <kbd v-for="(key, i) in shown" :key="i" class="cu-kbd" :class="`cu-kbd--${size}`">{{ key }}</kbd>
    <kbd v-if="$slots.default" class="cu-kbd" :class="`cu-kbd--${size}`"><slot /></kbd>
  </span>
</template>

<style scoped lang="scss">
.cu-kbd-group { display: inline-flex; gap: 2px; }

.cu-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 var(--space-1);
  border: 1px solid var(--color-border);
  border-bottom-width: 2px;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: var(--font-weight-medium);

  &--sm { min-width: 1rem; height: 1rem; font-size: 0.625rem; }
  &--lg { min-width: 1.625rem; height: 1.625rem; font-size: var(--font-size-sm); }
}
</style>

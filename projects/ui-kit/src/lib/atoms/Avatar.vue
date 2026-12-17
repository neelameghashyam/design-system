<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { IconSource, Size } from '../internal/types';
import Icon from './Icon.vue';

const props = withDefaults(
  defineProps<{
    name?: string;
    src?: string;
    /** Defaults to `name`. Pass an empty string when the name is shown next to it. */
    alt?: string;
    /** Shown when there is no image and no name. */
    icon?: IconSource;
    size?: Size | 'xl';
  }>(),
  { size: 'md' }
);

const failed = ref(false);
watch(() => props.src, () => (failed.value = false));

const label = computed(() => props.alt ?? props.name);
const initials = computed(() =>
  props.name
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => [...part][0])
    .join('')
    .toUpperCase()
);
</script>

<template>
  <span class="cu-avatar" :class="`cu-avatar--${size}`">
    <img v-if="src && !failed" :src="src" :alt="label ?? ''" @error="failed = true" />
    <span
      v-else
      class="cu-avatar__fallback"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : true"
    >
      <template v-if="initials">{{ initials }}</template>
      <Icon v-else-if="icon" :name="icon" />
      <template v-else>?</template>
    </span>
  </span>
</template>

<style scoped lang="scss">
.cu-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--color-primary-light);
  color: var(--color-primary-dark);
  font-weight: var(--font-weight-bold);
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }

  &--sm { width: 1.75rem; height: 1.75rem; font-size: var(--font-size-xs); }
  &--md { width: 2.5rem; height: 2.5rem; font-size: var(--font-size-sm); }
  &--lg { width: 3.5rem; height: 3.5rem; font-size: var(--font-size-md); }
  &--xl { width: 5rem; height: 5rem; font-size: var(--font-size-xl); }
}

.cu-avatar__fallback { display: inline-flex; }
</style>

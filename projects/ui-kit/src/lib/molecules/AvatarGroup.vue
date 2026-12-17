<script setup lang="ts">
import { computed } from 'vue';
import Avatar from '../atoms/Avatar.vue';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    people: { name: string; src?: string }[];
    /** How many to show before "+3". */
    max?: number;
    size?: Size;
    label?: string;
    moreLabel?: (count: number) => string;
  }>(),
  { max: 4, size: 'md' }
);

const text = useText(props, { moreLabel: 'moreAvatars' });

const shown = computed(() => props.people.slice(0, props.max));
const more = computed(() => props.people.length - shown.value.length);
</script>

<template>
  <ul class="cu-avatar-group" :class="`cu-avatar-group--${size}`" :aria-label="label">
    <li v-for="(person, i) in shown" :key="i"><Avatar :name="person.name" :src="person.src" :size="size" /></li>
    <li v-if="more > 0">
      <span class="cu-avatar-group__more" role="img" :aria-label="text.moreLabel(more)">+{{ more }}</span>
    </li>
  </ul>
</template>

<style scoped lang="scss">
.cu-avatar-group {
  --cu-avatar-group-size: 2.5rem;

  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;

  &--sm { --cu-avatar-group-size: 1.75rem; }
  &--lg { --cu-avatar-group-size: 3.5rem; }

  li {
    display: flex;
    border-radius: 50%;
    // Looks like a gap where avatars overlap.
    box-shadow: 0 0 0 2px var(--color-bg);
  }

  li + li { margin-inline-start: calc(var(--cu-avatar-group-size) * -0.2); }
}

.cu-avatar-group__more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--cu-avatar-group-size);
  height: var(--cu-avatar-group-size);
  border-radius: 50%;
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
}
</style>

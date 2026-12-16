<script setup lang="ts">
import { computed } from 'vue';
import Avatar from '../atoms/Avatar.vue';
import Link from '../atoms/Link.vue';
import type { LinkTarget, Size } from '../internal/types';

const props = withDefaults(
  defineProps<{
    name: string;
    /** A second line, such as a role or an email address. */
    description?: string;
    /** Address of a picture. Shows initials without it. */
    avatar?: string;
    size?: Size;
    to?: LinkTarget;
    href?: string;
  }>(),
  { size: 'md' }
);

const isLink = computed(() => props.to !== undefined || props.href !== undefined);
</script>

<template>
  <component :is="isLink ? Link : 'span'" class="cu-user" v-bind="isLink ? { to, href, unstyled: true } : {}">
    <Avatar :name="name" alt="" :src="avatar" :size="size" />
    <span class="cu-user__text">
      <span class="cu-user__name">{{ name }}</span>
      <span v-if="description || $slots.description" class="cu-user__description">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
  </component>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-user {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  max-width: 100%;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-tight);
  text-decoration: none;

  &:focus-visible { @include focus-ring; }
}

a.cu-user:hover .cu-user__name { text-decoration: underline; }
.cu-user__text { min-width: 0; text-align: start; }
.cu-user__name { @include truncate; display: block; font-weight: var(--font-weight-medium); }
.cu-user__description { @include truncate; display: block; color: var(--color-text-muted); font-size: var(--font-size-xs); }
</style>

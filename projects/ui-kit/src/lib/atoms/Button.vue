<script setup lang="ts">
import { computed, onMounted, useAttrs, useTemplateRef } from 'vue';
import type { IconSource, LinkTarget, Size } from '../internal/types';
import { warn } from '../internal/warn';
import Icon from './Icon.vue';
import Link from './Link.vue';
import Spinner from './Spinner.vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'soft' | 'ghost' | 'link' | 'danger';
    size?: Size;
    disabled?: boolean;
    loading?: boolean;
    icon?: IconSource;
    trailingIcon?: IconSource;
    /** Fills the width of its container. */
    block?: boolean;
    /** Equal width and height, for a button with only an icon. Needs an `aria-label`. */
    square?: boolean;
    /** Renders a link that looks like a button. */
    to?: LinkTarget;
    href?: string;
    external?: boolean;
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    block: false,
    square: false,
    external: false,
  }
);

defineEmits<{ (e: 'click', evt: MouseEvent): void }>();

const isLink = computed(() => props.to !== undefined || props.href !== undefined);
const inactive = computed(() => props.disabled || props.loading);

const attrs = useAttrs();
const root = useTemplateRef<HTMLElement | { $el: HTMLElement }>('root');

onMounted(() => {
  const element = root.value && '$el' in root.value ? root.value.$el : root.value;
  const named = attrs['aria-label'] || attrs['aria-labelledby'] || attrs.title;
  if (props.icon && !named && !element?.textContent?.trim()) {
    warn('Button', 'a button with only an icon needs an `aria-label`.');
  }
});
</script>

<template>
  <component
    :is="isLink ? Link : 'button'"
    ref="root"
    class="cu-button"
    :class="[
      `cu-button--${variant}`,
      `cu-button--${size}`,
      {
        'cu-button--loading': loading,
        'cu-button--block': block,
        'cu-button--square': square,
        'cu-button--inactive': inactive,
      },
    ]"
    v-bind="isLink ? { to, href, external, unstyled: true } : {}"
    :disabled="inactive"
    :aria-busy="loading || undefined"
    @click="(e: MouseEvent) => $emit('click', e)"
  >
    <Spinner
      v-if="loading"
      class="cu-button__spinner"
      size="sm"
      color="currentColor"
      aria-hidden="true"
    />
    <Icon v-else-if="icon" :name="icon" :size="size === 'lg' ? 'md' : 'sm'" />
    <slot />
    <Icon v-if="trailingIcon" :name="trailingIcon" :size="size === 'lg' ? 'md' : 'sm'" />
  </component>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: var(--control-height-md);
  padding: var(--space-1) var(--space-4);
  font-family: var(--font-family-base);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-tight);
  text-decoration: none;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  cursor: pointer;
  transition:
    background-color var(--duration-base) ease,
    border-color var(--duration-base) ease,
    opacity var(--duration-base) ease;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--sm { min-height: var(--control-height-sm); padding: var(--space-1) var(--space-3); font-size: var(--font-size-xs); }
  &--lg { min-height: var(--control-height-lg); padding: var(--space-2) var(--space-5); font-size: var(--font-size-md); }

  &--block { display: flex; width: 100%; }
  &--square { aspect-ratio: 1; padding: 0; }

  &--primary { background: var(--color-primary); color: var(--color-on-solid); }
  &--secondary { background: var(--color-secondary); color: var(--color-on-solid); }
  &--danger { background: var(--color-danger); color: var(--color-on-solid); }
  &--outline { background: transparent; border-color: var(--color-primary); color: var(--color-primary); }
  &--soft { background: var(--color-primary-light); color: var(--color-primary-dark); }
  &--ghost { background: transparent; color: var(--color-primary); }

  &--link {
    min-height: 1.5rem;
    padding: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-primary);
    text-underline-offset: 2px;
  }

  &--inactive { opacity: 0.5; cursor: not-allowed; }

  &:hover:not(.cu-button--inactive) {
    &.cu-button--primary { background: var(--color-primary-dark); }
    &.cu-button--secondary,
    &.cu-button--danger { filter: brightness(0.9); }
    &.cu-button--outline { background: var(--color-primary-light); color: var(--color-primary-dark); }
    &.cu-button--soft { filter: brightness(0.96); }
    &.cu-button--ghost { background: var(--color-surface); }
    &.cu-button--link { text-decoration: underline; }
  }
}

// The spinner's grey track is hard to tell from its arc on a filled button.
.cu-button .cu-button__spinner {
  border-bottom-color: transparent;
  border-left-color: transparent; // physical on purpose: the arc spins
}
</style>

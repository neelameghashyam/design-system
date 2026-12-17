<script setup lang="ts">
import { computed } from 'vue';
import VisuallyHidden from './VisuallyHidden.vue';

const props = withDefaults(
  defineProps<{
    /** A count or short text. Without it, the chip is a dot. */
    text?: string | number;
    /** Numbers above this show as "99+". */
    max?: number;
    color?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
    position?: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';
    show?: boolean;
    /** What the chip means to a screen reader, such as "3 unread messages". */
    label?: string;
  }>(),
  { max: 99, color: 'danger', position: 'top-end', show: true }
);

const content = computed(() =>
  typeof props.text === 'number' && props.text > props.max ? `${props.max}+` : props.text
);
</script>

<template>
  <span class="cu-chip">
    <slot />
    <template v-if="show">
      <span
        class="cu-chip__mark"
        :class="[
          `cu-chip__mark--${color}`,
          `cu-chip__mark--${position}`,
          { 'cu-chip__mark--dot': content === undefined },
        ]"
        :aria-hidden="label ? true : undefined"
      >{{ content }}</span>
      <VisuallyHidden v-if="label">{{ label }}</VisuallyHidden>
    </template>
  </span>
</template>

<style scoped lang="scss">
.cu-chip { position: relative; display: inline-flex; }

.cu-chip__mark {
  --shift-x: 40%;

  position: absolute;
  z-index: 1;
  min-width: 1.125rem;
  height: 1.125rem;
  padding: 0 var(--space-1);
  border: 2px solid var(--color-bg);
  border-radius: var(--radius-pill);
  box-sizing: content-box;
  font-size: 0.6875rem;
  font-weight: var(--font-weight-bold);
  line-height: 1.125rem;
  text-align: center;
  color: var(--color-on-solid);

  [dir='rtl'] & { --shift-x: -40%; }

  &--dot { min-width: 0.5rem; width: 0.5rem; height: 0.5rem; padding: 0; }

  &--primary { background: var(--color-primary); }
  &--success { background: var(--color-success-dark); }
  &--warning { background: var(--color-warning-dark); }
  &--danger { background: var(--color-danger); }
  &--neutral { background: var(--color-text-muted); color: var(--color-bg); }

  &--top-end { top: 0; inset-inline-end: 0; translate: var(--shift-x) -40%; }
  &--top-start { top: 0; inset-inline-start: 0; translate: calc(var(--shift-x) * -1) -40%; }
  &--bottom-end { bottom: 0; inset-inline-end: 0; translate: var(--shift-x) 40%; }
  &--bottom-start { bottom: 0; inset-inline-start: 0; translate: calc(var(--shift-x) * -1) 40%; }
}
</style>

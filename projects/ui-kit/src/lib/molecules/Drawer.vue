<script setup lang="ts">
import DialogBase from '../internal/DialogBase.vue';
import type { Size } from '../internal/types';

withDefaults(
  defineProps<{
    /** Use with `v-model:open`, or leave out and use the `trigger` slot. */
    open?: boolean;
    title?: string;
    description?: string;
    /** `start` and `end` follow the reading direction. */
    side?: 'start' | 'end' | 'top' | 'bottom';
    size?: Size | 'full';
    /** Allows closing with Escape, the backdrop and the close button. */
    dismissible?: boolean;
    closeLabel?: string;
  }>(),
  { open: undefined, side: 'end', size: 'md', dismissible: true, closeLabel: 'Close' }
);

defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'close'): void;
}>();
</script>

<template>
  <DialogBase
    base="cu-drawer"
    :modifiers="[`cu-drawer--${side}`, `cu-drawer--${size}`]"
    :open="open"
    :title="title"
    :description="description"
    :dismissible="dismissible"
    :close-label="closeLabel"
    @update:open="$emit('update:open', $event)"
    @close="$emit('close')"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DialogBase>
</template>

<style lang="scss">
.cu-drawer {
  --cu-drawer-size: 400px;
  --cu-drawer-from: 100%, 0;

  position: absolute;
  display: flex;
  flex-direction: column;
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  outline: none;

  &--sm { --cu-drawer-size: 280px; }
  &--lg { --cu-drawer-size: 640px; }
  &--full { --cu-drawer-size: 100%; }

  &--start,
  &--end { inset-block: 0; width: min(100%, var(--cu-drawer-size)); }
  &--top,
  &--bottom { inset-inline: 0; max-height: min(100%, var(--cu-drawer-size)); }

  &--start { inset-inline-start: 0; --cu-drawer-from: -100%, 0; }
  &--end { inset-inline-end: 0; }
  &--top { top: 0; --cu-drawer-from: 0, -100%; }
  &--bottom { bottom: 0; --cu-drawer-from: 0, 100%; }

  &[data-state='open'] { animation: cu-drawer-in var(--duration-slow) var(--ease-standard); }
  &[data-state='closed'] { animation: cu-drawer-out var(--duration-base) var(--ease-standard) forwards; }
}

[dir='rtl'] .cu-drawer {
  &--start { --cu-drawer-from: 100%, 0; }
  &--end { --cu-drawer-from: -100%, 0; }
}

@keyframes cu-drawer-in { from { transform: translate(var(--cu-drawer-from)); } }
@keyframes cu-drawer-out { to { transform: translate(var(--cu-drawer-from)); } }
</style>

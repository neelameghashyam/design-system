<script setup lang="ts">
import type { Size } from '../internal/types';
import DialogBase from '../internal/DialogBase.vue';

withDefaults(
  defineProps<{
    /** Use with `v-model:open`, or leave out and use the `trigger` slot. */
    open?: boolean;
    title?: string;
    description?: string;
    size?: Size | 'full';
    /** Allows closing with Escape, the backdrop and the close button. */
    dismissible?: boolean;
    closeLabel?: string;
  }>(),
  { open: undefined, size: 'md', dismissible: true, closeLabel: 'Close' }
);

defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'close'): void;
}>();
</script>

<template>
  <DialogBase
    base="cu-modal"
    :modifiers="[`cu-modal--${size}`]"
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
.cu-modal-overlay {
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.cu-modal {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 480px;
  max-height: 85vh;
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  outline: none;

  &--sm { max-width: 360px; }
  &--lg { max-width: 720px; }
  &--full { max-width: none; height: 100%; max-height: none; }

  &[data-state='open'] { animation: cu-modal-in var(--duration-slow) var(--ease-standard); }
}

@keyframes cu-modal-in { from { transform: translateY(8px) scale(0.98); } }

.cu-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);

  h3 { margin: 0; font-size: var(--font-size-lg); line-height: var(--line-height-tight); }
}

.cu-modal__description {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.cu-modal__close { margin-inline-start: auto; }
.cu-modal__body { flex: 1; padding: var(--space-5); overflow-y: auto; }

.cu-modal__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-border);
}
</style>

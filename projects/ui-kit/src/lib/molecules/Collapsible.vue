<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import Icon from '../atoms/Icon.vue';

withDefaults(
  defineProps<{
    /** Optional. It opens from its trigger without it. */
    open?: boolean;
    /** Text of the button. Use the `trigger` slot for your own. */
    title?: string;
    disabled?: boolean;
  }>(),
  { open: undefined, disabled: false }
);

defineEmits<{ (e: 'update:open', value: boolean): void }>();
defineSlots<{
  /** One button, which replaces the built-in one. */
  trigger?: (props: { open: boolean }) => unknown;
  default: () => unknown;
}>();
</script>

<template>
  <CollapsibleRoot
    v-slot="{ open: isOpen }"
    class="cu-collapsible"
    :open="open"
    :disabled="disabled"
    @update:open="$emit('update:open', $event)"
  >
    <CollapsibleTrigger v-if="$slots.trigger" as-child><slot name="trigger" :open="isOpen" /></CollapsibleTrigger>
    <CollapsibleTrigger v-else class="cu-disclosure">
      {{ title }}
      <Icon class="cu-disclosure__icon" name="chevron-down" size="sm" />
    </CollapsibleTrigger>
    <CollapsibleContent class="cu-collapsible__content"><slot /></CollapsibleContent>
  </CollapsibleRoot>
</template>

<style lang="scss">
.cu-collapsible { color: var(--color-text); }

.cu-collapsible__content {
  overflow: hidden;

  &[data-state='open'] { animation: cu-collapsible-in var(--duration-slow) var(--ease-standard); }
  &[data-state='closed'] { animation: cu-collapsible-out var(--duration-base) var(--ease-standard); }
}

@keyframes cu-collapsible-in { from { height: 0; } to { height: var(--reka-collapsible-content-height); } }
@keyframes cu-collapsible-out { from { height: var(--reka-collapsible-content-height); } to { height: 0; } }
</style>

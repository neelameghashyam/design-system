<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import type { Align, Side } from '../internal/types';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    /** Optional. The panel opens from its trigger without it. */
    open?: boolean;
    side?: Side;
    align?: Align;
  }>(),
  { open: undefined, side: 'bottom', align: 'center' }
);

defineEmits<{ (e: 'update:open', value: boolean): void }>();
defineSlots<{
  /** One button, which opens the panel and gives it its name. */
  trigger: () => unknown;
  default: (props: { close: () => void }) => unknown;
}>();
</script>

<template>
  <PopoverRoot v-slot="{ close }" :open="open" @update:open="$emit('update:open', $event)">
    <PopoverTrigger as-child><slot name="trigger" /></PopoverTrigger>
    <PopoverPortal>
      <PopoverContent class="cu-popover" :side="side" :align="align" :side-offset="4" :collision-padding="8" v-bind="$attrs">
        <slot :close="close" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss">
.cu-popover {
  z-index: var(--z-dropdown);
  max-width: min(25rem, calc(100vw - var(--space-4)));
  max-height: var(--reka-popper-available-height);
  overflow-y: auto;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-md);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
  outline: none;

  &[data-state='open'] { animation: cu-fade-in var(--duration-fast) var(--ease-standard); }
}
</style>

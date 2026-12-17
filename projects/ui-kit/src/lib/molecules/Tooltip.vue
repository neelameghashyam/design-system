<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui';
import type { Align, Side } from '../internal/types';

// Attributes go to the trigger, so a Tooltip can wrap the button of a menu.
defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    /** Read after the name of the trigger. An icon button still needs an `aria-label`. */
    text?: string;
    side?: Side;
    align?: Align;
    /** Milliseconds before it opens on hover. Focus opens it right away. */
    delay?: number;
    disabled?: boolean;
  }>(),
  { side: 'top', align: 'center', delay: 500, disabled: false }
);

defineSlots<{
  /** One focusable element. */
  default: () => unknown;
  /** Replaces `text`. Nothing to click in here: use Popover for that. */
  content?: () => unknown;
}>();
</script>

<template>
  <TooltipProvider>
    <TooltipRoot :delay-duration="delay" :disabled="disabled || (!text && !$slots.content)">
      <TooltipTrigger as-child v-bind="$attrs"><slot /></TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="cu-tooltip" :side="side" :align="align" :side-offset="6">
          <slot name="content">{{ text }}</slot>
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<style lang="scss">
.cu-tooltip {
  z-index: var(--z-tooltip);
  max-width: 17.5rem;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-text);
  color: var(--color-bg);
  box-shadow: var(--shadow-md);
  font-size: var(--font-size-xs);
  line-height: var(--line-height-base);
  animation: cu-fade-in var(--duration-fast) var(--ease-standard);
}
</style>

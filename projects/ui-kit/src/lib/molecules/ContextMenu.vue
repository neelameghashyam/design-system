<script setup lang="ts">
import { ContextMenuContent, ContextMenuPortal, ContextMenuRoot, ContextMenuTrigger } from 'reka-ui';
import type { MenuItems } from '../internal/menu';
import MenuList from '../internal/MenuList.vue';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    items: MenuItems;
    disabled?: boolean;
  }>(),
  { disabled: false }
);

defineEmits<{ (e: 'update:open', value: boolean): void }>();
defineSlots<{
  /**
   * One element, the area that has the menu. Make it focusable, so Shift+F10
   * works, and offer the same actions somewhere visible too.
   */
  default: () => unknown;
}>();
</script>

<template>
  <ContextMenuRoot :modal="false" @update:open="$emit('update:open', $event)">
    <ContextMenuTrigger as-child :disabled="disabled"><slot /></ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent class="cu-menu" v-bind="$attrs"><MenuList :items="items" /></ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>

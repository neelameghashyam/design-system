<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui';
import type { MenuItems } from '../internal/menu';
import MenuList from '../internal/MenuList.vue';
import type { Align, Side } from '../internal/types';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    items: MenuItems;
    /** Optional. The menu opens from its trigger without it. */
    open?: boolean;
    side?: Side;
    align?: Align;
    disabled?: boolean;
  }>(),
  { open: undefined, side: 'bottom', align: 'start', disabled: false }
);

defineEmits<{ (e: 'update:open', value: boolean): void }>();
defineSlots<{
  /** One button, which opens the menu. */
  default: () => unknown;
}>();
</script>

<template>
  <DropdownMenuRoot :open="open" :modal="false" @update:open="$emit('update:open', $event)">
    <DropdownMenuTrigger as-child :disabled="disabled"><slot /></DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="cu-menu" :side="side" :align="align" :side-offset="4" v-bind="$attrs">
        <MenuList :items="items" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

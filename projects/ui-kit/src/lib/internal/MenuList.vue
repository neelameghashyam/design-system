<script setup lang="ts">
/** The items of a DropdownMenu or ContextMenu, and of their submenus. */
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from 'reka-ui';
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import Link from '../atoms/Link.vue';
import { toMenuGroups, type MenuItem, type MenuItems } from './menu';
import MenuItemContent from './MenuItemContent.vue';

const props = defineProps<{ items: MenuItems }>();

const groups = computed(() => toMenuGroups(props.items));
// Labels line up when one item has a checkbox and the next doesn't.
const hasChecks = computed(() => groups.value.some(({ items }) => items.some(isCheckbox)));

function isCheckbox(item: MenuItem) {
  return item.checked !== undefined;
}

function isLink(item: MenuItem) {
  return !item.disabled && (item.to !== undefined || item.href !== undefined);
}

function toggle(item: MenuItem, event: Event) {
  event.preventDefault(); // keeps the menu open
  item.onSelect?.(!item.checked);
}
</script>

<template>
  <template v-for="(group, i) in groups" :key="i">
    <DropdownMenuSeparator v-if="i > 0" class="cu-menu__separator" />
    <DropdownMenuGroup>
      <DropdownMenuLabel v-if="group.label" class="cu-menu__label">{{ group.label }}</DropdownMenuLabel>
      <template v-for="(item, j) in group.items" :key="j">
        <DropdownMenuSub v-if="item.children">
          <DropdownMenuSubTrigger class="cu-menu__item" :disabled="item.disabled" :text-value="item.label">
            <span v-if="hasChecks" class="cu-menu__check" />
            <MenuItemContent :item="item" />
            <Icon class="cu-icon--flip" name="chevron-right" size="sm" />
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent class="cu-menu" :side-offset="4" :align-offset="-5">
              <MenuList :items="item.children" />
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuCheckboxItem
          v-else-if="isCheckbox(item)"
          class="cu-menu__item"
          :model-value="item.checked"
          :disabled="item.disabled"
          :text-value="item.label"
          @select="(event: Event) => toggle(item, event)"
        >
          <span class="cu-menu__check">
            <DropdownMenuItemIndicator><Icon name="check" size="sm" /></DropdownMenuItemIndicator>
          </span>
          <MenuItemContent :item="item" />
        </DropdownMenuCheckboxItem>

        <DropdownMenuItem
          v-else
          class="cu-menu__item"
          :class="{ 'cu-menu__item--danger': item.danger }"
          :disabled="item.disabled"
          :text-value="item.label"
          :as="isLink(item) ? Link : 'div'"
          v-bind="isLink(item) ? { to: item.to, href: item.href, external: item.external, unstyled: true } : {}"
          @select="item.onSelect?.(false)"
        >
          <span v-if="hasChecks" class="cu-menu__check" />
          <MenuItemContent :item="item" />
        </DropdownMenuItem>
      </template>
    </DropdownMenuGroup>
  </template>
</template>

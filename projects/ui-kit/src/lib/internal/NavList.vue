<script setup lang="ts">
/** A vertical list of links. Items with children open and close in place. */
import { reactive, useId, watch } from 'vue';
import Badge from '../atoms/Badge.vue';
import Icon from '../atoms/Icon.vue';
import Link from '../atoms/Link.vue';
import DropdownMenu from '../molecules/DropdownMenu.vue';
import Tooltip from '../molecules/Tooltip.vue';
import { useActive, type NavigationItem } from './navigation';

const props = defineProps<{
  items: NavigationItem[];
  /** Shows only icons, with the label in a tooltip. */
  collapsed?: boolean;
}>();

const active = useActive();
const baseId = useId();

// Opens the part of the list that has the current page.
const open = reactive(new Set<string>());
watch(
  () => props.items.filter((item) => item.children && active(item)).map((item) => item.label),
  (labels) => labels.forEach((label) => open.add(label)),
  { immediate: true }
);

function toggle(label: string) {
  if (!open.delete(label)) open.add(label);
}

const initial = (label: string) => [...label][0];
</script>

<template>
  <ul class="cu-nav__list">
    <li v-for="(item, i) in items" :key="i">
      <template v-if="item.children && !collapsed">
        <button
          type="button"
          class="cu-nav__link"
          :class="{ 'cu-nav__link--section': active(item) }"
          :disabled="item.disabled"
          :aria-expanded="open.has(item.label)"
          :aria-controls="open.has(item.label) ? `${baseId}-${i}` : undefined"
          @click="toggle(item.label)"
        >
          <Icon v-if="item.icon" :name="item.icon" size="sm" />
          <span class="cu-nav__label">{{ item.label }}</span>
          <Badge v-if="item.badge !== undefined" size="sm">{{ item.badge }}</Badge>
          <Icon class="cu-nav__chevron" name="chevron-down" size="sm" />
        </button>
        <NavList v-if="open.has(item.label)" :id="`${baseId}-${i}`" class="cu-nav__list--nested" :items="item.children" />
      </template>

      <DropdownMenu v-else-if="item.children" :items="item.children" side="right">
        <Tooltip :text="item.label" side="right" :delay="0">
          <button
            type="button"
            class="cu-nav__link"
            :class="{ 'cu-nav__link--section': active(item) }"
            :disabled="item.disabled"
            :aria-label="item.label"
          >
            <Icon v-if="item.icon" :name="item.icon" size="sm" />
            <span v-else aria-hidden="true">{{ initial(item.label) }}</span>
          </button>
        </Tooltip>
      </DropdownMenu>

      <Tooltip v-else :text="item.label" side="right" :delay="0" :disabled="!collapsed">
        <Link
          class="cu-nav__link"
          :class="{ 'cu-nav__link--section': active(item) === 'section' }"
          unstyled
          :to="item.to"
          :href="item.href"
          :external="item.external"
          :disabled="item.disabled"
          :aria-current="active(item) === 'page' ? 'page' : undefined"
          :aria-label="collapsed ? item.label : undefined"
        >
          <Icon v-if="item.icon" :name="item.icon" size="sm" />
          <span v-else-if="collapsed" aria-hidden="true">{{ initial(item.label) }}</span>
          <template v-if="!collapsed">
            <span class="cu-nav__label">{{ item.label }}</span>
            <Badge v-if="item.badge !== undefined" size="sm">{{ item.badge }}</Badge>
          </template>
        </Link>
      </Tooltip>
    </li>
  </ul>
</template>

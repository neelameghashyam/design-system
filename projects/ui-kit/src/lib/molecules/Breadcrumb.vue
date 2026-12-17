<script setup lang="ts">
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import Link from '../atoms/Link.vue';
import type { IconSource, LinkTarget } from '../internal/types';
import DropdownMenu from './DropdownMenu.vue';
import { useText } from '../internal/messages';

export interface BreadcrumbItem {
  label: string;
  to?: LinkTarget;
  href?: string;
  icon?: IconSource;
}

const props = withDefaults(
  defineProps<{
    /** From the top of the site down. The last one is the current page. */
    items: BreadcrumbItem[];
    /** How many to show. The ones after the first collapse into a menu. */
    max?: number;
    label?: string;
    moreLabel?: string;
  }>(),
  { max: Infinity }
);

const text = useText(props, { label: 'breadcrumb', moreLabel: 'showHiddenPages' });

const hidden = computed(() => {
  const extra = props.items.length - Math.max(props.max, 2);
  return extra > 0 ? props.items.slice(1, extra + 1) : [];
});
const shown = computed(() => props.items.filter((item) => !hidden.value.includes(item)));
</script>

<template>
  <nav :aria-label="text.label">
    <ol class="cu-breadcrumb">
      <template v-for="(item, i) in shown" :key="i">
        <li class="cu-breadcrumb__item">
          <Icon v-if="i > 0" class="cu-breadcrumb__separator cu-icon--flip" name="chevron-right" size="sm" />
          <Icon v-if="item.icon" :name="item.icon" size="sm" />
          <span v-if="i === shown.length - 1" class="cu-breadcrumb__current" aria-current="page">{{ item.label }}</span>
          <Link v-else-if="item.to !== undefined || item.href !== undefined" :to="item.to" :href="item.href">{{ item.label }}</Link>
          <template v-else>{{ item.label }}</template>
        </li>
        <li v-if="i === 0 && hidden.length" class="cu-breadcrumb__item">
          <Icon class="cu-breadcrumb__separator cu-icon--flip" name="chevron-right" size="sm" />
          <DropdownMenu :items="hidden">
            <button type="button" class="cu-control__button" :aria-label="text.moreLabel"><Icon name="more" size="sm" /></button>
          </DropdownMenu>
        </li>
      </template>
    </ol>
  </nav>
</template>

<style scoped lang="scss">
.cu-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

.cu-breadcrumb__item { display: inline-flex; align-items: center; gap: var(--space-1); min-width: 0; }
.cu-breadcrumb__current { color: var(--color-text); font-weight: var(--font-weight-medium); overflow-wrap: anywhere; }
</style>

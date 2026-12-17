<script setup lang="ts">
import Badge from '../atoms/Badge.vue';
import Icon from '../atoms/Icon.vue';
import Link from '../atoms/Link.vue';
import { useActive, type NavigationItem } from '../internal/navigation';
import NavList from '../internal/NavList.vue';
import DropdownMenu from '../molecules/DropdownMenu.vue';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    items: NavigationItem[];
    orientation?: 'horizontal' | 'vertical';
    /** Shows only icons, with the label in a tooltip. Only when vertical. */
    collapsed?: boolean;
    /** Tells this navigation apart from others on the page, for screen readers. */
    label?: string;
  }>(),
  { orientation: 'horizontal', collapsed: false }
);

const text = useText(props, { label: 'mainNavigation' });

const active = useActive();
</script>

<template>
  <nav class="cu-nav" :class="{ 'cu-nav--collapsed': collapsed }" :aria-label="text.label">
    <NavList v-if="orientation === 'vertical'" :items="items" :collapsed="collapsed" />
    <ul v-else class="cu-nav__list cu-nav__list--horizontal">
      <li v-for="(item, i) in items" :key="i">
        <DropdownMenu v-if="item.children" :items="item.children">
          <button type="button" class="cu-nav__link" :class="{ 'cu-nav__link--section': active(item) }" :disabled="item.disabled">
            <Icon v-if="item.icon" :name="item.icon" size="sm" />
            {{ item.label }}
            <Icon class="cu-nav__chevron" name="chevron-down" size="sm" />
          </button>
        </DropdownMenu>
        <Link
          v-else
          class="cu-nav__link"
          :class="{ 'cu-nav__link--section': active(item) === 'section' }"
          unstyled
          :to="item.to"
          :href="item.href"
          :external="item.external"
          :disabled="item.disabled"
          :aria-current="active(item) === 'page' ? 'page' : undefined"
        >
          <Icon v-if="item.icon" :name="item.icon" size="sm" />
          {{ item.label }}
          <Badge v-if="item.badge !== undefined" size="sm">{{ item.badge }}</Badge>
        </Link>
      </li>
    </ul>
  </nav>
</template>

<style lang="scss">
.cu-nav__list--horizontal { flex-flow: row wrap; gap: var(--space-1); }
.cu-nav--collapsed .cu-nav__link { justify-content: center; width: var(--control-height-md); min-height: var(--control-height-md); padding: 0; }
</style>

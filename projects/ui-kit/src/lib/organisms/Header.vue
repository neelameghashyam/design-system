<script setup lang="ts">
import { ref } from 'vue';
import Avatar from '../atoms/Avatar.vue';
import Icon from '../atoms/Icon.vue';
import type { NavigationItem } from '../internal/navigation';
import Drawer from '../molecules/Drawer.vue';
import NavigationMenu from './NavigationMenu.vue';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    productName?: string;
    userName?: string;
    /** Links, which move into a menu on small screens. Use the `nav` slot for your own. */
    items?: NavigationItem[];
    /** Stays at the top while the page scrolls. */
    sticky?: boolean;
    menuLabel?: string;
  }>(),
  { productName: 'Core UI', sticky: false }
);

const text = useText(props, { menuLabel: 'menu' });

defineSlots<{
  /** Replaces the product name, such as a logo that links home. */
  brand?: () => unknown;
  nav?: () => unknown;
  actions?: () => unknown;
}>();

const open = ref(false);

/** The menu has done its work once a link is followed. */
function closeOnLink(event: MouseEvent) {
  if ((event.target as Element).closest('a')) open.value = false;
}
</script>

<template>
  <header class="cu-header" :class="{ 'cu-header--sticky': sticky }">
    <button
      v-if="items || $slots.nav"
      type="button"
      class="cu-control__button cu-header__menu"
      :aria-label="text.menuLabel"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open = true"
    >
      <Icon name="menu" />
    </button>
    <div class="cu-header__brand">
      <slot name="brand"><strong>{{ productName }}</strong></slot>
    </div>
    <NavigationMenu v-if="items" class="cu-header__nav" :items="items" />
    <nav v-else-if="$slots.nav" class="cu-header__nav"><slot name="nav" /></nav>
    <div class="cu-header__actions">
      <slot name="actions">
        <Avatar v-if="userName" :name="userName" size="sm" />
      </slot>
    </div>

    <Drawer v-if="items || $slots.nav" v-model:open="open" side="start" size="sm" :title="productName" @click="closeOnLink">
      <NavigationMenu v-if="items" :items="items" orientation="vertical" />
      <nav v-else class="cu-header__drawer-nav"><slot name="nav" /></nav>
    </Drawer>
  </header>
</template>

<style scoped lang="scss">
.cu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
  color: var(--color-text);

  &--sticky { position: sticky; top: 0; z-index: var(--z-sticky); }
}

.cu-header__brand { color: var(--color-primary-dark); font-size: var(--font-size-lg); }
.cu-header__nav { display: flex; gap: var(--space-4); }
.cu-header__drawer-nav { display: flex; flex-direction: column; gap: var(--space-3); }
.cu-header__actions { display: flex; align-items: center; gap: var(--space-3); }
.cu-header__menu { display: none; }

@media (max-width: 768px) {
  .cu-header { justify-content: flex-start; padding-inline: var(--space-4); }
  .cu-header__nav { display: none; }
  .cu-header__menu { display: inline-flex; width: var(--control-height-md); height: var(--control-height-md); }
  .cu-header__actions { margin-inline-start: auto; }
}
</style>

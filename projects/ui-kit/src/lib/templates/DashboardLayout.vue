<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue';
import Icon from '../atoms/Icon.vue';
import SkipLink from '../internal/SkipLink.vue';
import Drawer from '../molecules/Drawer.vue';
import { useText } from '../internal/messages';

const props = defineProps<{
  skipLabel?: string;
  /** Names the menu that holds the sidebar on small screens. */
  menuLabel?: string;
}>();

const text = useText(props, { skipLabel: 'skipToContent', menuLabel: 'menu' });

defineSlots<{
  /** Usually a Header. */
  header?: () => unknown;
  /** Usually a Sidebar. Moves into a menu on small screens, where `inMenu` is true. */
  sidebar?: (props: { inMenu: boolean }) => unknown;
  default: () => unknown;
  /** Extra information next to the content, and below it on small screens. */
  aside?: () => unknown;
  footer?: () => unknown;
}>();

const mainId = useId();
const open = ref(false);

// The sidebar fills the window below the header, whatever height that has.
const top = useTemplateRef('top');
const topHeight = ref(0);
let observer: ResizeObserver | undefined;

onMounted(() => {
  if (!top.value || typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(() => (topHeight.value = top.value?.offsetHeight ?? 0));
  observer.observe(top.value);
});
onBeforeUnmount(() => observer?.disconnect());

/** The menu has done its work once a link is followed. */
function closeOnLink(event: MouseEvent) {
  if ((event.target as Element).closest('a')) open.value = false;
}
</script>

<template>
  <div class="cu-dashboard" :style="{ '--cu-dashboard-top': `${topHeight}px` }">
    <SkipLink :target="mainId" :label="text.skipLabel" />
    <div v-if="$slots.header || $slots.sidebar" ref="top" class="cu-dashboard__top" :class="{ 'cu-dashboard__top--menu-only': !$slots.header }">
      <button
        v-if="$slots.sidebar"
        type="button"
        class="cu-control__button cu-dashboard__menu"
        :aria-label="text.menuLabel"
        aria-haspopup="dialog"
        :aria-expanded="open"
        @click="open = true"
      >
        <Icon name="menu" />
      </button>
      <div v-if="$slots.header" class="cu-dashboard__header"><slot name="header" /></div>
    </div>
    <div class="cu-dashboard__body">
      <div v-if="$slots.sidebar" class="cu-dashboard__sidebar"><slot name="sidebar" :in-menu="false" /></div>
      <div class="cu-dashboard__page">
        <div class="cu-dashboard__content">
          <main :id="mainId" class="cu-dashboard__main" tabindex="-1"><slot /></main>
          <aside v-if="$slots.aside" class="cu-dashboard__aside"><slot name="aside" /></aside>
        </div>
        <slot name="footer" />
      </div>
    </div>
    <Drawer
      v-if="$slots.sidebar"
      v-model:open="open"
      class="cu-dashboard__drawer"
      side="start"
      size="sm"
      :title="text.menuLabel"
      @click="closeOnLink"
    >
      <slot name="sidebar" :in-menu="true" />
    </Drawer>
  </div>
</template>

<style lang="scss">
.cu-dashboard {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-bg);
  color: var(--color-text);
}

.cu-dashboard__top {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);

  &--menu-only { display: none; }

  // This bar already has a line and stays in place.
  .cu-header { position: static; border-bottom: none; }
}

.cu-dashboard__header { flex: 1; min-width: 0; }
.cu-dashboard__menu { display: none; }
.cu-dashboard__body { display: flex; flex: 1; align-items: stretch; }

.cu-dashboard__sidebar {
  position: sticky;
  top: var(--cu-dashboard-top);
  flex-shrink: 0;
  align-self: flex-start;
  height: calc(100vh - var(--cu-dashboard-top));
}

.cu-dashboard__page { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.cu-dashboard__content { display: flex; flex: 1; gap: var(--space-5); padding: var(--space-5); }
.cu-dashboard__main { flex: 1; min-width: 0; outline: none; }
.cu-dashboard__aside { flex: 0 0 17.5rem; }

// A Sidebar without its own frame, because the menu has one.
.cu-dashboard__drawer .cu-sidebar { width: auto; height: auto; padding: 0; border: none; background: none; }
.cu-dashboard__drawer .cu-sidebar__toggle { display: none; }

@media (max-width: 768px) {
  .cu-dashboard__top--menu-only { display: flex; padding-block: var(--space-2); }
  .cu-dashboard__menu { display: inline-flex; width: var(--control-height-md); height: var(--control-height-md); margin-inline-start: var(--space-2); }
  .cu-dashboard__sidebar { display: none; }
  .cu-dashboard__content { flex-direction: column; padding: var(--space-4); }
  .cu-dashboard__aside { flex: none; }
}
</style>

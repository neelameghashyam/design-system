<script setup lang="ts">
import { computed, nextTick, ref, watch, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import {
  Badge,
  Button,
  CommandPalette,
  DashboardLayout,
  Footer,
  Header,
  Kbd,
  Link,
  Switch,
  Toaster,
} from '@neelameghashyam/ui-kit';
import { version } from '../../ui-kit/package.json';
import { anchor, layers, REPOSITORY, STORYBOOK } from './catalog';

const route = useRoute();

/** The sections, as tabs. Examples also covers the pages it links to. */
const tabs = [
  { label: 'Overview', to: '/' },
  ...layers.map((layer) => ({ label: layer.title, to: `/${layer.id}`, count: layer.entries.length })),
  { label: 'Examples', to: '/examples', covers: ['/people', '/form'] },
];

const isCurrent = (tab: (typeof tabs)[number]) => {
  const path = route.path;
  const within = (base: string) => path === base || path.startsWith(`${base}/`);
  return tab.to === '/' ? path === '/' : within(tab.to) || ('covers' in tab && !!tab.covers?.some(within));
};

// Every section and component is a search away.
const commands = computed(() => [
  { label: 'Sections', items: tabs.map(({ label, to }) => ({ id: to, label, to })) },
  ...layers.map((layer) => ({
    label: layer.title,
    items: layer.entries.map(({ name, description }) => ({
      id: `${layer.id}-${name}`,
      label: name,
      description,
      keywords: [layer.title],
      to: `/${layer.id}#${anchor(name)}`,
    })),
  })),
  {
    label: 'Settings',
    items: [{ id: 'theme', label: dark.value ? 'Use the light theme' : 'Use the dark theme', onSelect: () => (dark.value = !dark.value) }],
  },
]);

// The theme people chose last time, else the one their system prefers.
const saved = typeof localStorage === 'undefined' ? null : localStorage.getItem('playground-theme');
const dark = ref(
  saved ? saved === 'dark' : typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
);
const searching = ref(false);

// On a phone the tabs scroll sideways: keep the current one in view. This scrolls the
// tab bar only, as scrollIntoView would also move where the next Tab key starts from.
watch(
  () => route.path,
  async () => {
    await nextTick();
    const tab = document.querySelector<HTMLElement>('.app__tab--current');
    const bar = tab?.parentElement;
    if (!tab || !bar) return;
    const start = tab.offsetLeft - bar.offsetLeft;
    if (start < bar.scrollLeft || start + tab.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollLeft = start - (bar.clientWidth - tab.offsetWidth) / 2;
    }
  },
  { immediate: true }
);

watchEffect(() => {
  const theme = dark.value ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  if (typeof localStorage !== 'undefined') localStorage.setItem('playground-theme', theme);
});
</script>

<template>
  <router-view v-if="$route.meta.bare" />
  <DashboardLayout v-else class="app">
    <template #header>
      <Header class="app__header">
        <template #brand>
          <Link to="/" unstyled class="app__brand">
            <span class="app__logo" aria-hidden="true">C</span>
            <span>Core UI</span>
          </Link>
          <Badge class="app__version">v{{ version }}</Badge>
        </template>
        <template #actions>
          <Button variant="outline" size="sm" icon="search" class="app__search" aria-keyshortcuts="Control+K Meta+K" @click="searching = true">
            <span class="app__search-text">Search components</span>
            <Kbd :keys="['mod', 'K']" size="sm" class="app__search-keys" aria-hidden="true" />
          </Button>
          <Switch v-model="dark" label="Dark" size="sm" />
          <Link :href="STORYBOOK" external class="app__external">Storybook</Link>
          <Link :href="REPOSITORY" external class="app__external">GitHub</Link>
        </template>
      </Header>
      <nav class="app__tabs" aria-label="Sections">
        <RouterLink
          v-for="tab in tabs"
          :key="tab.to"
          :to="tab.to"
          class="app__tab"
          :class="{ 'app__tab--current': isCurrent(tab) }"
          :aria-current="isCurrent(tab) ? 'page' : undefined"
        >
          {{ tab.label }}
          <span v-if="'count' in tab" class="app__tab-count">{{ tab.count }}</span>
        </RouterLink>
      </nav>
    </template>

    <router-view />

    <template #footer>
      <Footer company-name="Core UI">
        <span>Core UI {{ version }}, made with Vue 3.</span>
        <template #links>
          <Link :href="STORYBOOK" external>Storybook</Link>
          <Link :href="`${REPOSITORY}/blob/main/projects/ui-kit/CHANGELOG.md`" external>Changelog</Link>
          <Link :href="REPOSITORY" external>GitHub</Link>
        </template>
      </Footer>
    </template>
  </DashboardLayout>
  <CommandPalette v-model:open="searching" :groups="commands" recent-key="playground-recent" />
  <Toaster />
</template>

<style>
body {
  margin: 0;
  font-family: var(--font-family-base);
  color: var(--color-text);
  background: var(--color-bg);
}
</style>

<style scoped>
.app :deep(.cu-dashboard__content) {
  width: 100%;
  max-width: 80rem;
  margin-inline: auto;
  padding-block: var(--space-6);
  box-sizing: border-box;
}

.app__header { gap: var(--space-4); }
.app__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  text-decoration: none;
}
.app__logo {
  display: inline-grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-on-solid);
  font-size: var(--font-size-sm);
}
.app__version { margin-inline-start: var(--space-2); }
.app__external { color: var(--color-text-muted); font-size: var(--font-size-sm); }
.app__external:hover { color: var(--color-text); }
.app__search { min-width: 14rem; justify-content: flex-start; color: var(--color-text-muted); }
.app__search-keys { margin-inline-start: auto; }

/* The tabs: one per section, under the header. They scroll sideways on small screens. */
.app__tabs {
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
  padding-inline: var(--space-5);
  scrollbar-width: none;
}
.app__tab {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-3);
  border-bottom: 2px solid transparent;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  text-decoration: none;
  white-space: nowrap;
}
.app__tab:hover { color: var(--color-text); }
.app__tab:focus-visible { outline: 2px solid var(--color-primary); outline-offset: -2px; border-radius: var(--radius-sm); }
.app__tab--current { border-bottom-color: var(--color-primary); color: var(--color-text); }
.app__tab-count {
  padding: 0 var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}
.app__tab--current .app__tab-count { background: var(--color-primary-light); color: var(--color-primary-dark); }

@media (max-width: 768px) {
  .app__search { min-width: 0; }
  .app__search-keys,
  .app__external,
  .app__version { display: none; }
  /* Still names the button, which shows only its icon here. */
  .app__search-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .app__tabs { padding-inline: var(--space-3); }
}
</style>

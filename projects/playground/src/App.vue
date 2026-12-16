<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import {
  Button,
  CommandPalette,
  DashboardLayout,
  Header,
  Link,
  Sidebar,
  Switch,
  Toaster,
  type NavigationItem,
} from '@neelameghashyam/ui-kit';

const items: NavigationItem[] = [
  { label: 'Home', icon: 'panel', to: '/' },
  { label: 'People', icon: 'user', to: '/people' },
  { label: 'Form', icon: 'file', to: '/form' },
  {
    label: 'Components',
    icon: 'menu',
    children: [
      { label: 'Atoms', to: '/atoms' },
      { label: 'Molecules', to: '/molecules' },
      { label: 'Organisms', to: '/organisms' },
    ],
  },
  { label: 'Sign in', icon: 'arrow-right', to: '/sign-in' },
];

const pages = items.flatMap((item) => item.children ?? item).map(({ label, to }) => ({ id: label, label, to }));
const commands = [
  { label: 'Pages', items: pages },
  { label: 'Settings', items: [{ id: 'theme', label: 'Switch theme', onSelect: () => (dark.value = !dark.value) }] },
];

const dark = ref(false);
const collapsed = ref(false);
const searching = ref(false);

watchEffect(() => {
  document.documentElement.dataset.theme = dark.value ? 'dark' : 'light';
});
</script>

<template>
  <router-view v-if="$route.meta.bare" />
  <DashboardLayout v-else>
    <template #header>
      <Header>
        <template #brand><Link to="/" underline="none"><strong>Playground</strong></Link></template>
        <template #actions>
          <Button icon="search" variant="ghost" size="sm" square aria-label="Search" @click="searching = true" />
          <Switch v-model="dark" label="Dark" />
        </template>
      </Header>
    </template>
    <template #sidebar="{ inMenu }">
      <Sidebar v-if="inMenu" :items="items" />
      <Sidebar v-else v-model:collapsed="collapsed" :items="items" />
    </template>
    <router-view />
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

/* For the pages that show one component after another. */
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 32px; }
.gallery > * { min-width: 0; }
.gallery h2 { margin: 0 0 12px; font-size: 16px; }
.gallery .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.gallery .wide { grid-column: 1 / -1; }
</style>

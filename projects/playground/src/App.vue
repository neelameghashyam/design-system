<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { Switch } from '@neelameghashyam/ui-kit';

const dark = ref(false);

watchEffect(() => {
  document.documentElement.dataset.theme = dark.value ? 'dark' : 'light';
});
</script>

<template>
  <div class="playground">
    <nav class="playground__nav">
      <router-link to="/atoms">Atoms</router-link>
      <router-link to="/molecules">Molecules</router-link>
      <router-link to="/organisms">Organisms</router-link>
      <Switch v-model="dark" label="Dark theme" class="playground__theme" />
    </nav>
    <main class="playground__content">
      <router-view />
    </main>
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: var(--font-family-base);
  color: var(--color-text);
  background: var(--color-bg);
}
.playground__nav {
  display: flex;
  gap: 16px;
  padding: 16px 24px;
  border-bottom: 1px solid var(--color-border);
}
.playground__nav a { text-decoration: none; color: var(--color-primary); font-weight: 600; }
.playground__theme { margin-left: auto; }
.playground__content { padding: 24px; }
</style>

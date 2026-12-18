import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { routes, scrollBehavior } from './routes';
import { createCoreUi } from '@neelameghashyam/ui-kit';
import '@neelameghashyam/ui-kit/styles';

const router = createRouter({
  // The path the playground is served under: "/" locally, its folder on GitHub Pages.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior,
});

const app = createApp(App);
app.use(router);
app.use(createCoreUi());
app.mount('#app');

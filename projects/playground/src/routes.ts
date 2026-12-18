import type { RouteRecordRaw, RouterScrollBehavior } from 'vue-router';
import OverviewPage from './pages/OverviewPage.vue';

// Each tab loads when it is first opened, so the first visit downloads only the overview.
export const routes: RouteRecordRaw[] = [
  { path: '/', component: OverviewPage },
  { path: '/atoms', component: () => import('./pages/AtomsPage.vue') },
  { path: '/molecules', component: () => import('./pages/MoleculesPage.vue') },
  { path: '/organisms', component: () => import('./pages/OrganismsPage.vue') },
  { path: '/templates', component: () => import('./pages/TemplatesPage.vue') },
  { path: '/examples', component: () => import('./pages/ExamplesPage.vue') },
  { path: '/people', component: () => import('./pages/PeoplePage.vue') },
  { path: '/people/:id', component: () => import('./pages/PersonPage.vue'), props: true },
  { path: '/form', component: () => import('./pages/FormPage.vue') },
  { path: '/sign-in', component: () => import('./pages/SignInPage.vue'), meta: { bare: true } },
  // An address the playground doesn't have, such as an old link, opens the overview.
  { path: '/:unknown(.*)*', redirect: '/' },
];

/** Back returns to where you were. A link to a component lands below the sticky header. */
export const scrollBehavior: RouterScrollBehavior = (to, from, saved) => {
  if (saved) return saved;
  if (to.hash) {
    const top = document.querySelector<HTMLElement>('.cu-dashboard__top')?.offsetHeight ?? 0;
    return { el: to.hash, top: top + 16, behavior: 'smooth' };
  }
  // Only the query changed, such as a filter: stay where you are.
  if (to.path === from.path) return false;
  return { top: 0 };
};

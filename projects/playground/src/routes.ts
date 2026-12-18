import type { RouteRecordRaw, RouterScrollBehavior } from 'vue-router';
import AtomsPage from './pages/AtomsPage.vue';
import ExamplesPage from './pages/ExamplesPage.vue';
import FormPage from './pages/FormPage.vue';
import MoleculesPage from './pages/MoleculesPage.vue';
import OrganismsPage from './pages/OrganismsPage.vue';
import OverviewPage from './pages/OverviewPage.vue';
import PeoplePage from './pages/PeoplePage.vue';
import PersonPage from './pages/PersonPage.vue';
import SignInPage from './pages/SignInPage.vue';
import TemplatesPage from './pages/TemplatesPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', component: OverviewPage },
  { path: '/atoms', component: AtomsPage },
  { path: '/molecules', component: MoleculesPage },
  { path: '/organisms', component: OrganismsPage },
  { path: '/templates', component: TemplatesPage },
  { path: '/examples', component: ExamplesPage },
  { path: '/people', component: PeoplePage },
  { path: '/people/:id', component: PersonPage, props: true },
  { path: '/form', component: FormPage },
  { path: '/sign-in', component: SignInPage, meta: { bare: true } },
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

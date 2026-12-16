import type { RouteRecordRaw } from 'vue-router';
import AtomsPage from './pages/AtomsPage.vue';
import FormPage from './pages/FormPage.vue';
import HomePage from './pages/HomePage.vue';
import MoleculesPage from './pages/MoleculesPage.vue';
import OrganismsPage from './pages/OrganismsPage.vue';
import PeoplePage from './pages/PeoplePage.vue';
import PersonPage from './pages/PersonPage.vue';
import SignInPage from './pages/SignInPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  { path: '/people', component: PeoplePage },
  { path: '/people/:id', component: PersonPage, props: true },
  { path: '/form', component: FormPage },
  { path: '/atoms', component: AtomsPage },
  { path: '/molecules', component: MoleculesPage },
  { path: '/organisms', component: OrganismsPage },
  { path: '/sign-in', component: SignInPage, meta: { bare: true } },
];

import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { page, server, userEvent } from 'vitest/browser';
import { createRouter, createWebHashHistory, type Router } from 'vue-router';
import App from '../../playground/src/App.vue';
import { routes } from '../../playground/src/routes';
import { createCoreUi } from '../src';
import { expectAccessible } from './accessibility';

enableAutoUnmount(afterEach);

const button = (name: string | RegExp) => page.getByRole('button', { name });
const field = (name: string) => page.getByRole('textbox', { name });
const names = () => [...document.querySelectorAll('tbody tr td:nth-child(2)')].map((cell) => cell.textContent?.trim());

let router: Router | undefined;

async function open(path: string) {
  const created = createRouter({ history: createWebHashHistory(), routes });
  router = created;
  await created.push(path);
  mount(App, { attachTo: document.body, global: { plugins: [created, createCoreUi()] } });
  return created;
}

beforeEach(() => page.viewport(1200, 900));
// The router stops listening first, or it would react to the reset as if someone had
// gone back, which WebKit reports with no state, and the router fails on that.
afterEach(() => {
  router?.options.history.destroy();
  router = undefined;
  location.hash = '';
});

it('manages people from start to finish', async () => {
  await open('/people');
  await expect.poll(() => names().length).toBe(8);

  // The server refuses the first address.
  await button('Invite').click();
  await button('Save').click();
  await expect.element(field('Name')).toHaveFocus();
  await field('Name').fill('Ada Byron');
  await field('Email').fill('ada.lovelace@example.com');
  await page.getByRole('spinbutton').first().click();
  await userEvent.keyboard('03122026');
  await button('Save').click();
  await expect.element(field('Email')).toHaveAccessibleDescription('Someone already uses this email address');
  await field('Email').fill('ada.byron@example.com');
  await button('Save').click();
  await expect.element(page.getByText('Ada Byron was invited').first()).toBeInTheDocument();
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  await expect.poll(names).toContain('Ada Byron');

  // Edit, then remove.
  await button('Actions for Ada Byron').click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await field('Name').fill('Ada King');
  await button('Save').click();
  await expect.poll(names).toContain('Ada King');

  await button('Actions for Ada King').click();
  await page.getByRole('menuitem', { name: 'Remove' }).click();
  await expect.element(page.getByRole('alertdialog', { name: 'Remove this person?' })).toBeVisible();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click();
  await expect.poll(names).not.toContain('Ada King');
});

it('keeps filters, pages and details in the address, so Back works', async () => {
  const router = await open('/people');
  await expect.poll(() => names().length).toBe(8);
  const first = names()[0]!;

  await button('Page 2').click();
  await expect.poll(() => names()[0]).not.toBe(first);
  await page.getByRole('tab', { name: 'Invited' }).click();
  await expect.poll(() => router.currentRoute.value.fullPath).toBe('/people?tab=invited');
  await page.getByRole('textbox', { name: 'Search people' }).fill('grace');
  await expect.poll(() => router.currentRoute.value.query.search).toBe('grace');

  router.back();
  await expect.poll(() => router.currentRoute.value.query.search).toBeUndefined();
  await expect.element(page.getByRole('textbox', { name: 'Search people' })).toHaveValue('');
  router.back();
  await expect.poll(() => router.currentRoute.value.fullPath).toBe('/people?page=2');
  await expect.element(page.getByRole('tab', { name: 'Everyone' })).toHaveAttribute('aria-selected', 'true');
});

it('opens a person, with a breadcrumb back', async () => {
  const router = await open('/people/1');
  await expect.element(page.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'People' }).click();
  await expect.poll(() => router.currentRoute.value.path).toBe('/people');
});

it('skips the navigation with the first Tab', async () => {
  await open('/');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  // By default Safari's Tab skips links, unless people turn on "Press Tab to highlight each item".
  if (server.browser === 'webkit') (skip.element() as HTMLElement).focus();
  else await userEvent.keyboard('{Tab}');
  await expect.element(skip).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(page.getByRole('main')).toHaveFocus();
});

const tab = (name: string | RegExp) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name });

it('marks the current section, also on the pages it covers', async () => {
  await open('/people/1');
  await expect.element(tab('Examples')).toHaveAttribute('aria-current', 'page');
  await expect.element(tab(/^Atoms/)).not.toHaveAttribute('aria-current');
});

it('keeps every section a tab away on small screens', async () => {
  await page.viewport(375, 700);
  const router = await open('/');
  await tab(/^Templates/).click();
  await expect.poll(() => router.currentRoute.value.path).toBe('/templates');
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
});

it('filters the components of a layer', async () => {
  await open('/atoms');
  const cards = () => [...document.querySelectorAll('.showcase h2')].map((title) => title.textContent);
  expect(cards()).toHaveLength(22);
  await page.getByRole('textbox', { name: 'Filter atoms' }).fill('stars');
  await expect.poll(cards).toEqual(['Rating']);
  await expect.element(page.getByRole('status')).toHaveTextContent('1 of 22 shown');
  await page.getByRole('textbox', { name: 'Filter atoms' }).fill('nothing like this');
  await expect.element(page.getByText('No atoms match “nothing like this”')).toBeVisible();
});

it('finds a component from the search, and goes to its card', async () => {
  const router = await open('/');
  await button('Search components').click();
  await userEvent.keyboard('Toaster');
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => router.currentRoute.value.fullPath).toBe('/organisms#toaster');
  await expect.element(page.getByRole('heading', { level: 2, name: 'Toaster' })).toBeVisible();
});

it.each(routes.map(({ path }) => path.replace(':id', '1')))('%s is accessible', async (path) => {
  await open(path);
  await expect.element(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectAccessible();
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
});

it.each(['/atoms', '/molecules', '/organisms', '/templates'])('%s has a demo for every component', async (path) => {
  await open(path);
  await expect.element(page.getByRole('heading', { level: 1 })).toBeVisible();
  const empty = [...document.querySelectorAll('.showcase')]
    .filter((card) => !card.querySelector('.showcase__demo')?.children.length)
    .map((card) => card.id);
  expect(empty).toEqual([]);
});

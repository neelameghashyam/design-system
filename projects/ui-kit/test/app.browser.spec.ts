import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import type { Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import * as kit from '../src';
import { expectAccessible } from './accessibility';
import { render } from './mount';

enableAutoUnmount(afterEach);

const components = kit as unknown as Record<string, Component>;
const press = (keys: string) => userEvent.keyboard(keys);
const button = (name: string) => page.getByRole('button', { name });
const link = (name: string) => page.getByRole('link', { name });

const items: kit.NavigationItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Inbox', to: '/inbox', icon: 'inbox', badge: 4 },
  { label: 'Team', icon: 'user', children: [{ label: 'Members', to: '/team/members' }, { label: 'Invites', to: '/team/invites' }] },
];

async function withRouter(template: string, path = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:any(.*)*', component: { template: '<i />' } }],
  });
  await router.push(path);
  mount({ components, setup: () => ({ items }), template }, { attachTo: document.body, global: { plugins: [router] } });
  return router;
}

describe('NavigationMenu', () => {
  it('follows the route: current page, its section, and the part that is open', async () => {
    const router = await withRouter('<NavigationMenu :items="items" orientation="vertical" />');
    await expect.element(link('Home')).toHaveAttribute('aria-current', 'page');
    await expect.element(button('Team')).toHaveAttribute('aria-expanded', 'false');

    await router.push('/team/members');
    await expect.element(link('Members')).toHaveAttribute('aria-current', 'page');
    await expect.element(button('Team')).toHaveAttribute('aria-expanded', 'true');
    await expect.element(link('Home')).not.toHaveAttribute('aria-current');
    await expectAccessible();

    await router.push('/inbox/42');
    await expect.element(link('Inbox 4')).toHaveClass('cu-nav__link--section');
    await link('Invites').click();
    await expect.poll(() => router.currentRoute.value.path).toBe('/team/invites');
  });

  it('keeps names and submenus when collapsed to icons', async () => {
    const router = await withRouter('<NavigationMenu :items="items" orientation="vertical" collapsed />');
    await link('Inbox').hover();
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Inbox');
    await button('Team').click();
    await page.getByRole('menuitem', { name: 'Members' }).click();
    await expect.poll(() => router.currentRoute.value.path).toBe('/team/members');
  });
});

describe('Header', () => {
  beforeEach(() => page.viewport(400, 700));
  afterEach(() => page.viewport(1000, 700));

  it('moves its links into a menu on small screens, which closes after following one', async () => {
    const router = await withRouter('<Header product-name="Acme" :items="items" />');
    await expect.element(link('Inbox 4')).not.toBeInTheDocument();
    await button('Menu').click();
    await expect.element(page.getByRole('dialog', { name: 'Acme' })).toBeVisible();
    await link('Inbox 4').click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    expect(router.currentRoute.value.path).toBe('/inbox');
  });
});

it('Sidebar narrows to its icons', async () => {
  const { state } = render(components, '<Sidebar v-model:collapsed="collapsed" :items="items" />', {
    collapsed: false,
    items: [{ label: 'Inbox', href: '#inbox', icon: 'inbox' }],
  });
  await button('Show only icons').click();
  expect(state.collapsed.value).toBe(true);
  expect(document.querySelector('.cu-sidebar')!.getBoundingClientRect().width).toBe(64);
  await expect.element(link('Inbox')).toBeVisible();
});

describe('CommandPalette', () => {
  beforeEach(() => localStorage.clear());
  const onSelect = vi.fn();
  const groups: kit.CommandGroup[] = [
    { label: 'Pages', items: [{ id: 'cafe', label: 'Café', href: '#cafe' }, { id: 'team', label: 'Team', keywords: ['people'], onSelect }] },
    { label: 'Actions', items: [{ id: 'new', label: 'New project', onSelect }] },
  ];
  const option = (name: string) => page.getByRole('option', { name });
  const search = page.getByRole('textbox', { name: 'Search and commands' });

  it('opens with a shortcut, finds by keyword, and remembers what was chosen', async () => {
    render(components, '<CommandPalette :groups="groups" recent-key="test" />', { groups });
    await press('{Control>}k{/Control}');
    await expect.element(search).toHaveFocus();
    await expectAccessible(document.querySelector('[role=dialog]')!);
    await press('PEOP');
    await expect.element(option('Team')).toBeVisible();
    await expect.element(option('Café')).not.toBeInTheDocument();
    await press('{Enter}');
    expect(onSelect).toHaveBeenCalledOnce();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();

    await press('{Control>}k{/Control}');
    await expect.element(page.getByRole('group', { name: 'Recent' }).getByRole('option')).toHaveTextContent('Team');
    expect(document.querySelectorAll('[role=option]')).toHaveLength(3);
    await press('{Escape}');
  });

  it('follows links with Enter, ignoring accents', async () => {
    render(components, '<CommandPalette :groups="groups" />', { groups });
    await press('{Control>}k{/Control}');
    await expect.element(search).toHaveFocus();
    await press('cafe');
    await expect.element(option('New project')).not.toBeInTheDocument();
    await press('{Enter}');
    await expect.poll(() => location.hash).toBe('#cafe');
    location.hash = '';
  });

  it('adds results from a server, and says when there are none', async () => {
    const loadGroups = vi.fn(async (query: string) =>
      query === 'ada' ? [{ label: 'People', items: [{ id: 'ada', label: 'Ada Lovelace' }] }] : []
    );
    const { state } = render(components, '<CommandPalette v-model:open="open" :groups="groups" :load-groups="load" />', {
      groups,
      load: loadGroups,
      open: true,
    });
    await search.fill('ada');
    await expect.element(option('Ada Lovelace')).toHaveAttribute('data-highlighted');
    await search.fill('zzz');
    await expect.element(page.getByText('No results')).toBeVisible();
    await press('{Escape}');
    expect(state.open.value).toBe(false);
  });
});

describe('Tree', () => {
  const nodes: kit.TreeNode[] = [
    { value: 'src', label: 'src', children: [{ value: 'app', label: 'App.vue' }, { value: 'main', label: 'main.ts' }] },
    { value: 'lazy', label: 'lazy', lazy: true },
    { value: 'last', label: 'last' },
  ];
  const node = (name: string) => page.getByRole('treeitem', { name });

  it('moves, opens and selects with the keyboard', async () => {
    const { state } = render(components, '<Tree v-model="value" :items="nodes" label="Files" />', { nodes, value: undefined });
    await press('{Tab}');
    await expect.element(node('src')).toHaveFocus();
    await press('{ArrowRight}');
    await expect.element(node('src')).toHaveAttribute('aria-expanded', 'true');
    await press('{ArrowRight}{ArrowDown}{Enter}');
    await expect.element(node('main.ts')).toHaveAttribute('aria-selected', 'true');
    expect(state.value.value).toBe('main');
    await press('{Enter}');
    expect(state.value.value).toBe('main');
    await press('{ArrowLeft}');
    await expect.element(node('src')).toHaveFocus();
    await press('{ArrowLeft}');
    await expect.element(node('App.vue')).not.toBeInTheDocument();
  });

  it('selects several', async () => {
    const { state } = render(components, '<Tree v-model="value" :items="nodes" multiple label="Files" />', { nodes, value: ['last'] });
    await node('src').click();
    expect(state.value.value).toEqual(['last', 'src']);
    await node('last').click();
    expect(state.value.value).toEqual(['src']);
  });

  it('loads children once, and closes again when that fails', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue([{ value: 'x', label: 'Loaded' }]);
    const onError = vi.fn();
    render(components, '<Tree :items="nodes" :load-children="load" label="Files" @load-error="onError" />', { nodes, load, onError });
    await node('lazy').click();
    await expect.poll(() => onError.mock.calls.length).toBe(1);
    await expect.element(node('lazy')).toHaveAttribute('aria-expanded', 'false');
    await node('lazy').click();
    await expect.element(node('Loaded')).toBeVisible();
    await node('lazy').click();
    await expect.element(node('Loaded')).not.toBeInTheDocument();
    await node('lazy').click();
    await expect.element(node('Loaded')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(2);
  });
});

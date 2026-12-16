import { mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import Link from './Link.vue';

afterEach(() => vi.restoreAllMocks());

const slots = { default: 'Docs' };

async function createAppRouter() {
  const component = { template: '<div />' };
  const router = createRouter({
    history: createMemoryHistory('/app'),
    routes: [
      { path: '/', component },
      { path: '/docs/:page', name: 'docs', component },
    ],
  });
  await router.push('/');
  return router;
}

it('renders a plain link for `to` without vue-router', () => {
  expect(mount(Link, { props: { to: '/docs' }, slots }).attributes('href')).toBe('/docs');
});

it('explains that route objects need vue-router', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  mount(Link, { props: { to: { name: 'docs' } }, slots });
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs vue-router'));
});

it('uses the router of the app for `to`, and not for `href`', async () => {
  const router = await createAppRouter();
  const global = { plugins: [router] };
  const to = { name: 'docs', params: { page: 'a' } };
  const wrapper = mount(Link, { props: { to }, slots, global });
  expect(wrapper.attributes('href')).toBe('/app/docs/a');

  const push = vi.spyOn(router, 'push');
  await wrapper.trigger('click');
  expect(push).toHaveBeenCalled();

  expect(mount(Link, { props: { href: '/docs/a' }, slots, global }).attributes('href')).toBe('/docs/a');
});

it('opens external links safely in a new tab, and says so', () => {
  const wrapper = mount(Link, { props: { href: 'https://example.com', external: true }, slots });
  expect(wrapper.attributes()).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' });
  expect(wrapper.text()).toContain('opens in a new tab');
});

it('has no address while disabled', () => {
  const wrapper = mount(Link, { props: { href: '/docs', disabled: true }, slots });
  expect(wrapper.attributes('href')).toBeUndefined();
  expect(wrapper.attributes('aria-disabled')).toBe('true');
});

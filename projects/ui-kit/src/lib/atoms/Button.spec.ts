import { mount } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import Button from './Button.vue';

it('emits click', async () => {
  const wrapper = mount(Button);
  await wrapper.trigger('click');
  expect(wrapper.emitted('click')).toHaveLength(1);
});

it('is disabled and busy while loading, with a decorative spinner', async () => {
  const wrapper = mount(Button, { props: { loading: true } });
  await wrapper.trigger('click');

  expect(wrapper.emitted('click')).toBeUndefined();
  expect(wrapper.attributes()).toMatchObject({ disabled: '', 'aria-busy': 'true' });
  expect(wrapper.get('.cu-spinner').attributes('aria-hidden')).toBe('true');
});

it('renders a link when it has an address', async () => {
  const wrapper = mount(Button, { props: { href: '/docs' }, slots: { default: 'Docs' } });
  expect(wrapper.element.tagName).toBe('A');
  expect(wrapper.attributes('href')).toBe('/docs');

  await wrapper.setProps({ disabled: true });
  expect(wrapper.attributes('href')).toBeUndefined();
});

it('asks for a label when it only has an icon', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  mount(Button, { props: { icon: 'close' }, attrs: { 'aria-label': 'Close' } });
  mount(Button, { props: { icon: 'close' }, slots: { default: 'Close' } });
  expect(warn).not.toHaveBeenCalled();
  mount(Button, { props: { icon: 'close' } });
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
  warn.mockRestore();
});

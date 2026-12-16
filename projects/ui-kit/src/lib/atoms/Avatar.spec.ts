import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import Avatar from './Avatar.vue';

it.each([
  ['Ada Lovelace', 'AL'],
  ['  ada   king lovelace ', 'AK'],
  ['Ada', 'A'],
])('shows the initials of "%s"', (name, initials) => {
  expect(mount(Avatar, { props: { name } }).text()).toBe(initials);
});

it('falls back to initials when the image fails, and tries a new one', async () => {
  const wrapper = mount(Avatar, { props: { name: 'Ada Lovelace', src: '/broken.png' } });
  expect(wrapper.get('img').attributes('alt')).toBe('Ada Lovelace');
  await wrapper.get('img').trigger('error');
  expect(wrapper.text()).toBe('AL');
  await wrapper.setProps({ src: '/working.png' });
  expect(wrapper.find('img').exists()).toBe(true);
});

it('is ignored by screen readers with an empty alt', () => {
  const wrapper = mount(Avatar, { props: { name: 'Ada', alt: '' } });
  expect(wrapper.get('.cu-avatar__fallback').attributes('aria-hidden')).toBe('true');
});

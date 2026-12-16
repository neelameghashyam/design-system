import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import Header from './Header.vue';

it('shows an avatar only when there is a user', async () => {
  const wrapper = mount(Header);
  expect(wrapper.find('.cu-avatar').exists()).toBe(false);
  await wrapper.setProps({ userName: 'Ada Lovelace' });
  expect(wrapper.get('.cu-avatar').text()).toBe('AL');
});

it('lets the actions slot replace the avatar', () => {
  const wrapper = mount(Header, {
    props: { userName: 'Ada' },
    slots: { actions: '<button>Sign out</button>' },
  });
  expect(wrapper.get('.cu-header__actions').text()).toBe('Sign out');
});

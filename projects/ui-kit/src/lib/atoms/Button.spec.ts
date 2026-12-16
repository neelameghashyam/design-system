import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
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

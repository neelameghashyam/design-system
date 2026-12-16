import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import FormField from './FormField.vue';

it('links the label to the input', () => {
  const wrapper = mount(FormField, { props: { label: 'Email' } });
  const id = wrapper.get('input').attributes('id');
  expect(id).toBeTruthy();
  expect(wrapper.get('label').attributes('for')).toBe(id);
});

it('uses the id it is given', () => {
  const wrapper = mount(FormField, { props: { label: 'Email' }, attrs: { id: 'email' } });
  expect(wrapper.get('input').attributes('id')).toBe('email');
  expect(wrapper.get('label').attributes('for')).toBe('email');
});

it('gives each field its own id', () => {
  const wrapper = mount({
    components: { FormField },
    template: '<div><FormField label="A" /><FormField label="B" /></div>',
  });
  const [a, b] = wrapper.findAll('input').map((input) => input.attributes('id'));
  expect(a).not.toBe(b);
});

it('describes the input with the hint, then with the error', async () => {
  const wrapper = mount(FormField, { props: { label: 'Email', hint: 'Work email' } });
  const description = () =>
    wrapper.get(`[id="${wrapper.get('input').attributes('aria-describedby')}"]`).text();

  expect(description()).toBe('Work email');
  await wrapper.setProps({ error: 'Invalid email' });
  expect(description()).toBe('Invalid email');
});

it('marks required fields and passes attributes and v-model through', async () => {
  const wrapper = mount(FormField, {
    props: { label: 'Email', required: true },
    attrs: { disabled: true, placeholder: 'you@example.com' },
  });
  const input = wrapper.get('input');
  expect(input.attributes()).toMatchObject({
    'aria-required': 'true',
    disabled: '',
    placeholder: 'you@example.com',
  });

  await wrapper.setProps({ disabled: false } as object);
  await input.setValue('a@b.c');
  expect(wrapper.emitted('update:modelValue')).toEqual([['a@b.c']]);
});

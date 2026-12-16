import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { Component } from 'vue';
import SearchInput from '../src/lib/molecules/SearchInput.vue';
import Checkbox from '../src/lib/atoms/Checkbox.vue';
import Input from '../src/lib/atoms/Input.vue';
import Switch from '../src/lib/atoms/Switch.vue';
import Textarea from '../src/lib/atoms/Textarea.vue';

const controls: [string, Component, string][] = [
  ['Input', Input, 'input'],
  ['Textarea', Textarea, 'textarea'],
  ['Checkbox', Checkbox, 'input'],
  ['Switch', Switch, 'input'],
  ['SearchInput', SearchInput, 'input'],
];

describe.each(controls)('%s', (_name, component, selector) => {
  it('puts class and style on the root and other attributes on the control', async () => {
    const onFocus = vi.fn();
    const wrapper = mount(component, {
      attrs: { id: 'x', name: 'field', class: 'mine', style: 'margin: 1px', onFocus },
    });
    const control = wrapper.get(selector);

    expect(control.attributes()).toMatchObject({ id: 'x', name: 'field' });
    expect(control.classes()).not.toContain('mine');
    expect(wrapper.classes()).toContain('mine');
    expect(wrapper.attributes('style')).toContain('margin');
    expect(wrapper.attributes('id')).toBeUndefined();

    await control.trigger('focus');
    expect(onFocus).toHaveBeenCalledOnce();
  });

  it('updates the control when attributes change', async () => {
    const wrapper = mount(component, { attrs: { name: 'a' } });
    await wrapper.setProps({ name: 'b' });
    expect(wrapper.get(selector).attributes('name')).toBe('b');
  });
});

describe.each([
  ['Input', Input, 'input'],
  ['Textarea', Textarea, 'textarea'],
  ['SearchInput', SearchInput, 'input'],
] as [string, Component, string][])('%s v-model', (_name, component, selector) => {
  it('emits the typed value once', async () => {
    const wrapper = mount(component);
    await wrapper.get(selector).setValue('hello');
    expect(wrapper.emitted('update:modelValue')).toEqual([['hello']]);
  });
});

describe.each([
  ['Checkbox', Checkbox],
  ['Switch', Switch],
] as [string, Component][])('%s v-model', (_name, component) => {
  it('emits the checked state', async () => {
    const wrapper = mount(component);
    await wrapper.get('input').setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]]);
  });
});

describe.each([
  ['Input', Input, 'input'],
  ['Textarea', Textarea, 'textarea'],
  ['Checkbox', Checkbox, 'input'],
] as [string, Component, string][])('%s error', (_name, component, selector) => {
  it('marks the control invalid and describes it with the message', () => {
    const wrapper = mount(component, {
      props: { error: 'Required' },
      attrs: { 'aria-describedby': 'extra' },
    });
    const control = wrapper.get(selector);
    const [extra, errorId] = control.attributes('aria-describedby')!.split(' ');

    expect(control.attributes('aria-invalid')).toBe('true');
    expect(extra).toBe('extra');
    expect(wrapper.get(`[id="${errorId}"]`).text()).toBe('Required');
  });
});

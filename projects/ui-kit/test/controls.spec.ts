import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CheckboxGroup from '../src/lib/molecules/CheckboxGroup.vue';
import FileUpload from '../src/lib/molecules/FileUpload.vue';
import FormField from '../src/lib/molecules/FormField.vue';
import SearchInput from '../src/lib/molecules/SearchInput.vue';
import { render } from './mount';

describe('FormField with a control in its slot', () => {
  it('gives the control its id, name, state and descriptions', () => {
    const { wrapper } = render(
      { FormField, SearchInput },
      '<FormField label="Find" name="q" required error="Too short" description="By name"><SearchInput /></FormField>'
    );
    const input = wrapper.get('input');
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes()).toMatchObject({ name: 'q', 'aria-invalid': 'true', 'aria-required': 'true' });
    const description = input
      .attributes('aria-describedby')!
      .split(' ')
      .map((id) => wrapper.get(`[id="${id}"]`).text());
    expect(description).toEqual(['By name', 'Too short']);
    wrapper.unmount();
  });

  it('labels a group, without repeating the id on each checkbox', () => {
    const { wrapper } = render(
      { FormField, CheckboxGroup },
      '<FormField label="Contact"><CheckboxGroup :items="items" /></FormField>',
      { items: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }
    );
    const label = wrapper.get('[role=group]').attributes('aria-labelledby');
    expect(wrapper.get(`[id="${label}"]`).text()).toContain('Contact');
    expect(wrapper.findAll('input[id]')).toHaveLength(0);
    wrapper.unmount();
  });
});

it('CheckboxGroup keeps the order of its items, and values it does not know', async () => {
  const { wrapper, state } = render({ CheckboxGroup }, '<CheckboxGroup v-model="value" :items="items" />', {
    value: ['old', 'c'],
    items: ['a', 'b', 'c'].map((value) => ({ value, label: value })),
  });
  await wrapper.findAll('input')[0].setValue(true);
  expect(state.value.value).toEqual(['old', 'a', 'c']);
  await wrapper.findAll('input')[2].setValue(false);
  expect(state.value.value).toEqual(['old', 'a']);
  wrapper.unmount();
});

it('SearchInput can be cleared', async () => {
  const wrapper = mount(SearchInput, { props: { modelValue: 'ada', clearable: true } });
  await wrapper.get('button').trigger('click');
  expect(wrapper.emitted('update:modelValue')).toEqual([['']]);
});

describe('FileUpload', () => {
  const file = (name: string, type: string, size = 10) => new File(['x'.repeat(size)], name, { type });
  const drop = (wrapper: ReturnType<typeof mount>, files: File[]) =>
    wrapper.get('label').trigger('drop', { dataTransfer: { files } });

  it('adds accepted files and explains why others were rejected', async () => {
    const wrapper = mount(FileUpload, { props: { accept: '.pdf,image/*', multiple: true, maxSize: 50, maxFiles: 2 } });
    const pdf = file('a.PDF', 'application/pdf');
    const png = file('b.png', 'image/png');
    await drop(wrapper, [pdf, file('c.txt', 'text/plain'), file('d.png', 'image/png', 51), png, file('e.png', 'image/png')]);

    expect(wrapper.emitted('update:modelValue')).toEqual([[[pdf, png]]]);
    const [[rejected]] = wrapper.emitted('reject') as { file: File; reason: string }[][][];
    expect(rejected.map(({ file: { name }, reason }) => [name, reason])).toEqual([
      ['c.txt', 'type'],
      ['d.png', 'size'],
      ['e.png', 'count'],
    ]);
    expect(wrapper.get('[role=status]').text()).toContain('c.txt is not an accepted type.');
  });

  it('replaces a single file, and removes it', async () => {
    const old = file('old.pdf', 'application/pdf');
    const next = file('new.pdf', 'application/pdf');
    const wrapper = mount(FileUpload, { props: { modelValue: [old] } });
    await drop(wrapper, [next]);
    await wrapper.get('[aria-label="Remove old.pdf"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[[next]], [[]]]);
  });

  it('ignores drops while disabled', async () => {
    const wrapper = mount(FileUpload, { props: { disabled: true } });
    await drop(wrapper, [file('a.pdf', 'application/pdf')]);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});

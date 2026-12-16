import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Chip from './Chip.vue';
import Progress from './Progress.vue';
import Slider from './Slider.vue';
import Toggle from './Toggle.vue';

describe('Slider', () => {
  it('emits numbers and reads out the formatted value', async () => {
    const wrapper = mount(Slider, {
      props: { modelValue: 20, max: 50, format: (value: number) => `${value} km` },
    });
    const input = wrapper.get('input');
    expect(input.attributes('aria-valuetext')).toBe('20 km');
    await input.setValue(30);
    expect(wrapper.emitted('update:modelValue')).toEqual([[30]]);
  });
});

describe('Progress', () => {
  it.each([
    [30, 60, '50'],
    [-5, 100, '0'],
    [500, 100, '100'],
    [undefined, 100, undefined],
  ])('shows %s of %s as %s percent', (modelValue, max, percent) => {
    const bar = mount(Progress, { props: { modelValue, max, label: 'Upload' } }).get('[role=progressbar]');
    expect(bar.attributes('aria-valuenow')).toBe(percent);
  });
});

describe('Toggle', () => {
  it('switches on its own, and reports it', async () => {
    const wrapper = mount(Toggle);
    await wrapper.trigger('click');
    expect(wrapper.attributes('aria-pressed')).toBe('true');
    expect(wrapper.emitted('update:pressed')).toEqual([[true]]);
  });
});

describe('Chip', () => {
  it('shortens large numbers and can be hidden', async () => {
    const wrapper = mount(Chip, { props: { text: 120 } });
    expect(wrapper.text()).toBe('99+');
    await wrapper.setProps({ show: false });
    expect(wrapper.text()).toBe('');
  });

  it('reads out its label instead of its number', () => {
    const wrapper = mount(Chip, { props: { text: 3, label: '3 unread' } });
    expect(wrapper.get('.cu-chip__mark').attributes('aria-hidden')).toBe('true');
    expect(wrapper.get('.cu-visually-hidden').text()).toBe('3 unread');
  });
});

import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createCoreUi } from '../../plugin';
import Rating from './Rating.vue';

describe('Rating', () => {
  it('is a group of radios named by the number of stars', () => {
    const wrapper = mount(Rating, { props: { modelValue: 2, label: 'Service' } });
    const group = wrapper.get('[role=radiogroup]');
    expect(group.attributes('aria-label')).toBe('Service');
    const radios = wrapper.findAll('input[type=radio]');
    expect(radios.map((radio) => radio.attributes('aria-label'))).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars']);
    expect(radios.map((radio) => (radio.element as HTMLInputElement).checked)).toEqual([false, true, false, false, false]);
    // One name, so the arrow keys move between them.
    expect(new Set(radios.map((radio) => radio.attributes('name'))).size).toBe(1);
  });

  it('emits the chosen star', async () => {
    const wrapper = mount(Rating, { props: { max: 3 } });
    await wrapper.findAll('input')[2].setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([[3]]);
  });

  it('lights up the chosen stars', () => {
    const wrapper = mount(Rating, { props: { modelValue: 2 } });
    expect(wrapper.findAll('.cu-rating__icon--on')).toHaveLength(2);
  });

  it('cannot change when disabled', () => {
    const wrapper = mount(Rating, { props: { modelValue: 1, disabled: true } });
    expect(wrapper.findAll('input').every((input) => (input.element as HTMLInputElement).disabled)).toBe(true);
  });

  it('shows a fraction when read-only, and reads out the score', () => {
    const wrapper = mount(Rating, { props: { modelValue: 3.5, readonly: true } });
    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.get('[role=img]').attributes('aria-label')).toBe('Rated 3.5 out of 5');
    const fills = wrapper.findAll('.cu-rating__fill').map((star) => (star.element as HTMLElement).style.getPropertyValue('--fill'));
    expect(fills).toEqual(['0%', '0%', '0%', '50%']);
  });

  it('shows its error and is then invalid', () => {
    const wrapper = mount(Rating, { props: { error: 'Choose a rating.' } });
    const group = wrapper.get('[role=radiogroup]');
    expect(group.attributes('aria-invalid')).toBe('true');
    expect(wrapper.get(`#${group.attributes('aria-describedby')}`).text()).toBe('Choose a rating.');
  });

  it('uses the app’s words', () => {
    const wrapper = mount(Rating, {
      props: { modelValue: 4, readonly: true },
      global: {
        plugins: [createCoreUi({ messages: { rated: (value, max) => `${value} von ${max} Sternen` } })],
      },
    });
    expect(wrapper.get('[role=img]').attributes('aria-label')).toBe('4 von 5 Sternen');
  });
});

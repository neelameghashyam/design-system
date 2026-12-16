import { describe, expect, it, vi } from 'vitest';
import * as kit from '../src';
import { pageList } from '../src/lib/internal/pages';
import { mount } from '@vue/test-utils';

describe('pageList', () => {
  it.each([
    [1, 1, 1, [1]],
    [1, 7, 1, [1, 2, 3, 4, 5, 6, 7]],
    [1, 24, 1, [1, 2, 3, 4, 5, null, 24]],
    [4, 24, 1, [1, 2, 3, 4, 5, null, 24]],
    [5, 24, 1, [1, null, 4, 5, 6, null, 24]],
    [21, 24, 1, [1, null, 20, 21, 22, 23, 24]],
    [20, 24, 1, [1, null, 19, 20, 21, null, 24]],
    [3, 9, 0, [1, 2, 3, null, 9]],
  ])('page %i of %i with %i siblings', (page, count, siblings, expected) => {
    expect(pageList(page, count, siblings)).toEqual(expected);
  });

  it('always shows the page, and never changes length', () => {
    for (const siblings of [0, 1, 2, 3]) {
      for (let page = 1; page <= 40; page++) {
        const list = pageList(page, 40, siblings);
        expect(list).toHaveLength(siblings * 2 + 5);
        expect(list).toContain(page);
      }
    }
  });
});

describe('Pagination', () => {
  it('marks the current page and stops at both ends', async () => {
    const wrapper = mount(kit.Pagination, { props: { page: 1, total: 25 } });
    expect(wrapper.get('[aria-current=page]').text()).toBe('1');
    const buttons = wrapper.findAll('button');
    expect(buttons).toHaveLength(5);
    expect(buttons[0].attributes('disabled')).toBeDefined();
    await buttons[4].trigger('click');
    expect(wrapper.emitted('update:page')).toEqual([[2]]);
  });

  it('can be made of links', () => {
    const wrapper = mount(kit.Pagination, { props: { page: 2, total: 25, to: (page) => `/list?page=${page}` } });
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual([
      '/list?page=1',
      '/list?page=1',
      '/list?page=2',
      '/list?page=3',
      '/list?page=3',
    ]);
  });
});

it('Breadcrumb links every page but the current one', () => {
  const items = [{ label: 'Home', href: '/' }, { label: 'Projects', href: '/projects' }, { label: 'Apollo', href: '/apollo' }];
  const wrapper = mount(kit.Breadcrumb, { props: { items } });
  expect(wrapper.findAll('a').map((link) => link.text())).toEqual(['Home', 'Projects']);
  expect(wrapper.get('[aria-current=page]').text()).toBe('Apollo');
});

describe('Stepper', () => {
  const items = [{ title: 'One' }, { title: 'Two' }, { title: 'Three', error: true }];

  it('only lets people go back when linear, and says what is done', async () => {
    const wrapper = mount(kit.Stepper, { props: { items, modelValue: 1 } });
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.attributes('disabled') !== undefined)).toEqual([false, false, true]);
    expect(buttons[0].text()).toContain('Completed');
    expect(buttons[1].attributes('aria-current')).toBe('step');
    expect(buttons[2].text()).toContain('Needs attention');
    await buttons[0].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[0]]);
  });

  it('lets people skip ahead otherwise', () => {
    const wrapper = mount(kit.Stepper, { props: { items, linear: false } });
    expect(wrapper.findAll('button[disabled]')).toHaveLength(0);
  });
});

it('AvatarGroup counts the people it leaves out', () => {
  const people = ['A', 'B', 'C', 'D'].map((name) => ({ name }));
  const wrapper = mount(kit.AvatarGroup, { props: { people, max: 2 } });
  expect(wrapper.findAll('li')).toHaveLength(3);
  expect(wrapper.get('[aria-label="2 more"]').text()).toBe('+2');
});

it('User names the person once', () => {
  const warn = vi.spyOn(console, 'warn');
  const wrapper = mount(kit.User, { props: { name: 'Ada Lovelace', href: '/ada' } });
  expect(wrapper.element.tagName).toBe('A');
  expect(wrapper.findAll('[aria-label="Ada Lovelace"]')).toHaveLength(0);
  expect(warn).not.toHaveBeenCalled();
});

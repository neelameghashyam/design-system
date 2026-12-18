import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import type { Component } from 'vue';
import * as kit from '../src';
import { render } from './mount';

enableAutoUnmount(afterEach);

const components = kit as unknown as Record<string, Component>;
const press = (keys: string) => userEvent.keyboard(keys);
const button = (name: string) => page.getByRole('button', { name });

describe('Tabs', () => {
  const items = ['One', 'Two', 'Three'].map((label) => ({ value: label.toLowerCase(), label, disabled: label === 'Two' }));
  const tab = (name: string) => page.getByRole('tab', { name });

  it('is one tab stop, arrows move, and disabled tabs are skipped', async () => {
    render(components, '<Tabs :items="items"><template #default="{ item }">Panel {{ item.label }}</template></Tabs>', { items });
    await expect.element(page.getByRole('tabpanel', { name: 'One' })).toHaveTextContent('Panel One');
    await press('{Tab}{ArrowRight}');
    await expect.element(tab('Three')).toHaveFocus();
    await expect.element(page.getByRole('tabpanel', { name: 'Three' })).toHaveTextContent('Panel Three');
    await press('{Tab}');
    await expect.element(page.getByRole('tabpanel')).toHaveFocus();
  });

  it.each([true, false])('keeps what was typed only with keepMounted: %s', async (keepMounted) => {
    render(
      components,
      '<Tabs :items="items" :keep-mounted="keepMounted"><template #panel-one><input aria-label="Note" /></template></Tabs>',
      { items, keepMounted }
    );
    const note = page.getByRole('textbox', { name: 'Note' });
    await note.fill('hello');
    await tab('Three').click();
    await expect.element(note).not.toBeInTheDocument();
    await tab('One').click();
    await expect.element(note).toHaveValue(keepMounted ? 'hello' : '');
  });
});

describe('Collapsible', () => {
  it('opens by itself, or the way the app says', async () => {
    const { state } = render(
      components,
      '<Collapsible title="Free">Free text</Collapsible><Collapsible v-model:open="open" title="Bound">Bound text</Collapsible>',
      { open: false }
    );
    await expect.element(button('Free')).toHaveAttribute('aria-expanded', 'false');
    await button('Free').click();
    await expect.element(page.getByText('Free text')).toBeVisible();
    state.open.value = true;
    await expect.element(page.getByText('Bound text')).toBeVisible();
    await button('Bound').click();
    expect(state.open.value).toBe(false);
    await expect.element(page.getByText('Bound text')).not.toBeInTheDocument();
  });
});

describe('Accordion', () => {
  const items = [
    { value: 'a', title: 'First', content: 'First text' },
    { value: 'b', title: 'Second', content: 'Second text' },
  ];

  it('keeps one open, under headings of the right level', async () => {
    const { state } = render(components, '<Accordion v-model="value" :items="items" :heading-level="4" />', { items, value: 'a' });
    await expect.element(page.getByRole('heading', { level: 4, name: 'First' })).toBeVisible();
    await button('Second').click();
    expect(state.value.value).toBe('b');
    await expect.element(page.getByText('First text')).not.toBeInTheDocument();
    await expect.element(page.getByText('Second text')).toBeVisible();
  });

  it('can keep several open', async () => {
    const { state } = render(components, '<Accordion v-model="value" :items="items" multiple />', { items, value: ['a'] });
    await button('Second').click();
    expect(state.value.value).toEqual(['a', 'b']);
  });
});

it('Breadcrumb puts the pages that do not fit in a menu', async () => {
  render(components, '<Breadcrumb :items="items" :max="3" />', {
    items: ['Home', 'A', 'B', 'C', 'Here'].map((label) => ({ label, href: `#${label}` })),
  });
  await expect.element(page.getByRole('link', { name: 'A' })).not.toBeInTheDocument();
  await expect.element(page.getByRole('link', { name: 'C' })).toBeVisible();
  await button('Show hidden pages').click();
  await expect.element(page.getByRole('menuitem', { name: 'A' })).toHaveAttribute('href', '#A');
  await expect.element(page.getByRole('menuitem', { name: 'B' })).toBeVisible();
});

describe('Stepper', () => {
  it('shows only the current title while the steps do not fit, and all of them once they do', async () => {
    const items = [{ title: 'Account details' }, { title: 'Choose a plan' }, { title: 'Payment' }];
    render(components, '<div id="box" style="width: 16rem"><Stepper :items="items" :model-value="1" /></div>', { items });
    const box = document.getElementById('box')!;
    const list = box.querySelector('ol')!;
    await expect.poll(() => list.classList.contains('cu-stepper--compact')).toBe(true);
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    await expect.element(page.getByText('Choose a plan')).toBeVisible();
    const width = (text: string) => page.getByText(text).element().closest('.cu-stepper__text')!.getBoundingClientRect().width;
    expect(width('Payment')).toBeLessThanOrEqual(1);
    // Still the name of its button.
    await expect.element(button('3 Payment')).toBeInTheDocument();

    box.style.width = '60rem';
    await expect.poll(() => list.classList.contains('cu-stepper--compact')).toBe(false);
    expect(width('Payment')).toBeGreaterThan(1);
  });

  it.each(['grid', 'flex'])('also turns compact as an item of a %s layout', async (display) => {
    const items = [{ title: 'Account details' }, { title: 'Choose a plan' }, { title: 'Payment' }];
    render(components, `<div style="display: ${display}; width: 16rem"><Stepper :items="items" /></div>`, { items });
    const list = document.querySelector('.cu-stepper')!;
    await expect.poll(() => list.classList.contains('cu-stepper--compact')).toBe(true);
    expect(list.getBoundingClientRect().width).toBeLessThanOrEqual(16 * 16);
  });
});

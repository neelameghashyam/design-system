import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import type { Component } from 'vue';
import * as kit from '../src';
import { expectAccessible } from './accessibility';
import { render } from './mount';

enableAutoUnmount(afterEach);

const components = kit as unknown as Record<string, Component>;
const press = (keys: string) => userEvent.keyboard(keys);
const option = (name: string) => page.getByRole('option', { name });

const fruit = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
  { value: 'peach', label: 'Peach' },
];

describe('Select', () => {
  it('is chosen with the keyboard, by its field label', async () => {
    const { state } = render(
      components,
      '<FormField label="Fruit"><Select v-model="value" :items="items" /></FormField>',
      { value: undefined as string | undefined, items: fruit }
    );
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.click();
    await expect.element(option('Apple')).toBeVisible();
    await expectAccessible(document.querySelector('[role=listbox]')!);

    await press('{ArrowDown}{Enter}');
    await expect.poll(() => state.value.value).toBeDefined();
    await expect.element(trigger).toHaveFocus();
  });

  it('jumps to an option by typing, and closes on Escape without changing', async () => {
    const { state } = render(components, '<Select v-model="value" :items="items" aria-label="Fruit" />', {
      value: 'apple',
      items: fruit,
    });
    await page.getByRole('combobox').click();
    await expect.element(option('Apple')).toBeVisible();
    await press('p');
    await expect.element(option('Peach')).toHaveFocus();
    await press('{Escape}');
    await expect.element(option('Peach')).not.toBeInTheDocument();
    expect(state.value.value).toBe('apple');
  });

  it('collects several values', async () => {
    const { state } = render(
      components,
      '<Select v-model="value" :items="items" multiple aria-label="Fruit" />',
      { value: ['apple'], items: fruit }
    );
    await page.getByRole('combobox').click();
    await option('Banana').click();
    expect(state.value.value).toEqual(['apple', 'banana']);
    await expect.element(page.getByRole('combobox', { includeHidden: true })).toHaveTextContent('Apple, Banana');
  });

  it('opens above a modal, where Escape closes only the list', async () => {
    const { state } = render(
      components,
      `<Modal v-model:open="open" title="Edit"><Select v-model="value" :items="items" aria-label="Fruit" /></Modal>`,
      { open: true, value: 'apple', items: fruit }
    );
    await page.getByRole('combobox').click();
    await option('Banana').click();
    expect(state.value.value).toBe('banana');

    await page.getByRole('combobox').click();
    await expect.element(option('Banana')).toBeVisible();
    await press('{Escape}');
    await expect.element(option('Banana')).not.toBeInTheDocument();
    expect(state.open.value).toBe(true);
    await press('{Escape}');
    await expect.poll(() => state.open.value).toBe(false);
  });
});

describe('Combobox', () => {
  const input = () => page.getByRole('combobox');

  it('filters without accents or case, and shows the chosen label', async () => {
    const { state } = render(components, '<Combobox v-model="value" :items="items" aria-label="Place" />', {
      value: undefined as string | undefined,
      items: [{ value: 'st', label: 'São Tomé' }, { value: 'fr', label: 'France' }],
    });
    await input().fill('SAO');
    await expect.element(option('São Tomé')).toBeVisible();
    await expect.element(option('France')).not.toBeInTheDocument();
    await press('{Enter}');
    expect(state.value.value).toBe('st');
    await expect.element(input()).toHaveValue('São Tomé');
  });

  it('shows every option again when reopened', async () => {
    render(components, '<Combobox v-model="value" :items="items" aria-label="Fruit" />', {
      value: 'apple',
      items: fruit,
    });
    await input().click();
    await expect.element(option('Peach')).toBeVisible();
  });

  it('says when nothing matches, or offers to add it', async () => {
    const create = vi.fn();
    const { state } = render(
      components,
      '<Combobox :items="items" :creatable="creatable" aria-label="Fruit" @create="create" />',
      { items: fruit, creatable: false, create }
    );
    await input().fill('kiwi');
    await expect.element(page.getByText('No results')).toBeVisible();
    state.creatable.value = true;
    await option('Add “kiwi”').click();
    expect(create).toHaveBeenCalledWith('kiwi');
  });

  it('removes the last tag with Backspace', async () => {
    const { state } = render(
      components,
      '<Combobox v-model="value" :items="items" multiple aria-label="Fruit" />',
      { value: ['apple', 'peach'], items: fruit }
    );
    await input().click();
    await press('{Backspace}');
    expect(state.value.value).toEqual(['apple']);
  });

  it('ignores a slow answer to an earlier search', async () => {
    const answers: Record<string, (items: unknown[]) => void> = {};
    const loadItems = vi.fn((search: string) => new Promise<unknown[]>((resolve) => (answers[search] = resolve)));
    render(components, '<Combobox :load-items="loadItems" aria-label="Place" />', { loadItems });

    await input().fill('a');
    await expect.poll(() => answers.a).toBeDefined();
    await input().fill('ab');
    await expect.poll(() => answers.ab).toBeDefined();
    answers.ab([{ value: 'ab', label: 'Newer' }]);
    answers.a([{ value: 'a', label: 'Older' }]);
    await expect.element(option('Newer')).toBeVisible();
    await expect.element(option('Older')).not.toBeInTheDocument();
  });

  it('renders only part of a long list, and can still find the last option', async () => {
    const items = Array.from({ length: 5000 }, (_, i) => ({ value: i + 1, label: `Item ${i + 1}` }));
    const { state } = render(components, '<Combobox v-model="value" :items="items" aria-label="Item" />', {
      value: undefined as number | undefined,
      items,
    });
    await input().click();
    await expect.element(option('Item 1').first()).toBeVisible();
    expect(document.querySelectorAll('[role=option]').length).toBeLessThan(100);
    await input().fill('Item 5000');
    await option('Item 5000').click();
    expect(state.value.value).toBe(5000);
  });
});

describe('RadioGroup', () => {
  it('is one tab stop, and arrows choose', async () => {
    const { state } = render(
      components,
      '<FormField label="Fruit"><RadioGroup v-model="value" :items="items" /></FormField><button>After</button>',
      { value: 'apple', items: fruit }
    );
    await expect.element(page.getByRole('radiogroup', { name: 'Fruit' })).toBeVisible();
    await press('{Tab}');
    await expect.element(page.getByRole('radio', { name: 'Apple' })).toHaveFocus();
    await press('{ArrowDown}');
    await expect.poll(() => state.value.value).toBe('banana');
    await press('{ArrowDown}');
    await expect.poll(() => state.value.value).toBe('peach');
    await press('{Tab}');
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
  });

});

describe('InputNumber', () => {
  it('steps within its limits, and is null when emptied', async () => {
    const { state } = render(
      components,
      '<FormField label="Guests"><InputNumber v-model="value" :min="0" :max="3" /></FormField>',
      { value: 2 as number | null }
    );
    const input = page.getByLabelText('Guests');
    await input.click();
    await press('{ArrowUp}{ArrowUp}');
    expect(state.value.value).toBe(3);
    await input.clear();
    await press('{Tab}');
    await expect.poll(() => state.value.value).toBe(null);
  });
});

describe('PinInput', () => {
  it('moves along while typing, ignores letters and reports when complete', async () => {
    const complete = vi.fn();
    const { state } = render(
      components,
      '<PinInput v-model="value" :length="4" aria-label="Code" @complete="complete" />',
      { value: '', complete }
    );
    await page.getByLabelText('Character 1 of 4').click();
    await press('1a234');
    expect(state.value.value).toBe('1234');
    expect(complete).toHaveBeenCalledWith('1234');
    await press('{Backspace}');
    expect(state.value.value).toBe('123');
  });
});

describe('InputTags', () => {
  it('adds with Enter or a comma, without duplicates, and removes', async () => {
    const { state } = render(components, '<InputTags v-model="value" aria-label="Topics" />', { value: [] as string[] });
    await page.getByLabelText('Topics', { exact: true }).click();
    await press('vue{Enter}css,vue{Enter}');
    expect(state.value.value).toEqual(['vue', 'css']);
    await page.getByRole('button', { name: 'Remove vue' }).click();
    expect(state.value.value).toEqual(['css']);
  });
});

describe('InputPassword', () => {
  it('shows the password, keeping the value', async () => {
    render(components, '<InputPassword v-model="value" aria-label="Password" />', { value: 'secret' });
    const input = page.getByLabelText('Password', { exact: true });
    await expect.element(input).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect.element(input).toHaveAttribute('type', 'text');
    await expect.element(input).toHaveValue('secret');
  });
});

describe('DatePicker', () => {
  it('accepts a typed date, and one picked from the calendar', async () => {
    const { state } = render(
      components,
      '<FormField label="Birthday"><DatePicker v-model="value" /></FormField>',
      { value: null as string | null }
    );
    await expect.element(page.getByRole('group', { name: 'Birthday' })).toBeVisible();
    await page.getByRole('spinbutton').first().click();
    await press('01312026');
    await expect.poll(() => state.value.value).toBe('2026-01-31');

    await page.getByRole('button', { name: 'Open calendar' }).click();
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /January 15/ }).click();
    expect(state.value.value).toBe('2026-01-15');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('picks a range', async () => {
    const { state } = render(components, '<DatePicker v-model="value" range aria-label="Stay" />', {
      value: { start: '2026-03-02', end: '2026-03-04' },
    });
    await page.getByRole('button', { name: 'Open calendar' }).click();
    await page.getByRole('button', { name: /March 10/ }).click();
    await page.getByRole('button', { name: /March 12/ }).click();
    await expect.poll(() => state.value.value).toEqual({ start: '2026-03-10', end: '2026-03-12' });
  });
});

it('submits every control with a native form', async () => {
  const { wrapper } = render(
    components,
    `<form>
      <FormField label="A" name="select"><Select model-value="peach" :items="items" /></FormField>
      <FormField label="B" name="combobox"><Combobox model-value="apple" :items="items" /></FormField>
      <FormField label="C" name="radio"><RadioGroup model-value="banana" :items="items" /></FormField>
      <FormField label="D" name="checks"><CheckboxGroup :model-value="['apple', 'peach']" :items="items" /></FormField>
      <FormField label="E" name="number"><InputNumber :model-value="5" /></FormField>
      <FormField label="F" name="date"><DatePicker model-value="2026-01-31" /></FormField>
      <FormField label="G" name="text" model-value="hi" />
      <FormField label="H" name="on"><Switch model-value value="yes" /></FormField>
    </form>`,
    { items: fruit }
  );
  await expect
    .poll(() => {
      const data = new FormData(wrapper.get('form').element as HTMLFormElement);
      return Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key)]));
    })
    .toEqual({
      select: ['peach'],
      combobox: ['apple'],
      radio: ['banana'],
      checks: ['apple', 'peach'],
      number: ['5'],
      date: ['2026-01-31'],
      text: ['hi'],
      on: ['yes'],
    });
});

describe('Rating', () => {
  it('is one tab stop, the arrows choose, and its FormField names it', async () => {
    const { state } = render(
      components,
      '<FormField label="How was your stay?"><Rating v-model="value" /></FormField><button>After</button>',
      { value: 2 }
    );
    await expect.element(page.getByRole('radiogroup', { name: 'How was your stay?' })).toBeVisible();
    await expectAccessible();
    await press('{Tab}');
    await expect.element(page.getByRole('radio', { name: '2 stars' })).toHaveFocus();
    await press('{ArrowRight}');
    expect(state.value.value).toBe(3);
    await press('{Tab}');
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it.each([false, true])('lights up the stars up to the one under the mouse, unless disabled: %s', async (disabled) => {
    render(components, '<Rating :model-value="1" :disabled="disabled" label="Service" />', { disabled });
    const lit = () =>
      [...document.querySelectorAll('.cu-rating__icon')].filter((icon) => getComputedStyle(icon).fill !== 'none').length;
    expect(lit()).toBe(1);
    await userEvent.hover(page.getByRole('radio', { name: '4 stars' }));
    await expect.poll(lit).toBe(disabled ? 1 : 4);
    await userEvent.unhover(page.getByRole('radio', { name: '4 stars' }));
    await expect.poll(lit).toBe(1);
  });
});

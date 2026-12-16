import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { nextTick, type Component } from 'vue';
import * as kit from '../src';
import { render } from './mount';

enableAutoUnmount(afterEach);

const components = kit as unknown as Record<string, Component>;
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true, align: 'end' },
  { key: 'secret', label: 'Secret', hidden: true },
];
const people = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, name: `P${i + 1}`, age: 70 - i, secret: 'x' }));
const names = () => [...document.querySelectorAll('tbody tr td:nth-of-type(1)')].map((cell) => cell.textContent?.trim());
const button = (name: string) => page.getByRole('button', { name });
const checkbox = (name: string) => page.getByRole('checkbox', { name });

describe('paging', () => {
  it('splits the rows, and goes back to the first page when sorting', async () => {
    render(components, '<DataTable :columns="columns" :rows="people" :page-size="3" />', { columns, people });
    expect(names()).toEqual(['P1', 'P2', 'P3']);
    await button('Page 3').click();
    expect(names()).toEqual(['P7']);
    await button('Age').click();
    expect(names()).toEqual(['P7', 'P6', 'P5']);
    await expect.element(page.getByRole('columnheader', { name: 'Secret' })).not.toBeInTheDocument();
  });

  it('never stays on a page that is gone', async () => {
    const { state } = render(components, '<DataTable :columns="columns" :rows="people" :page-size="3" />', { columns, people });
    await button('Page 3').click();
    state.people.value = people.slice(0, 4);
    await expect.poll(names).toEqual(['P4']);
  });

  it('leaves the work to the app when manual', async () => {
    const onSort = vi.fn();
    const onPage = vi.fn();
    mount(components.DataTable, {
      attachTo: document.body,
      props: {
        columns,
        rows: people.slice(0, 3),
        manual: true,
        pageSize: 3,
        total: 30,
        page: 2,
        sort: { key: 'age', descending: false },
        'onUpdate:sort': onSort,
        'onUpdate:page': onPage,
      },
    });
    expect(names()).toEqual(['P1', 'P2', 'P3']);
    await expect.element(page.getByRole('columnheader', { name: 'Age' })).toHaveAttribute('aria-sort', 'ascending');
    await button('Page 3').click();
    expect(onPage).toHaveBeenLastCalledWith(3);
    await button('Age').click();
    expect(onSort).toHaveBeenCalledWith({ key: 'age', descending: true });
    expect(onPage).toHaveBeenLastCalledWith(1);
    expect(names()).toEqual(['P1', 'P2', 'P3']);
  });
});

describe('selecting', () => {
  const template =
    '<DataTable v-model:selected="selected" :columns="columns" :rows="people" row-key="id" :page-size="5" />';

  it('selects a range with Shift, and clears one', async () => {
    const { state } = render(components, template, { columns, people, selected: [] as number[] });
    await checkbox('Select P2').click();
    await checkbox('Select P4').click({ modifiers: ['Shift'] });
    expect(state.selected.value).toEqual([2, 3, 4]);
    await checkbox('Select P3').click();
    expect(state.selected.value).toEqual([2, 4]);
  });

  it('selects the page with the checkbox in the heading, and keeps other pages', async () => {
    const { state } = render(components, template, { columns, people, selected: [7] });
    const all = checkbox('Select all rows');
    await checkbox('Select P1').click();
    expect((all.element() as HTMLInputElement).indeterminate).toBe(true);
    await all.click();
    expect(state.selected.value).toEqual([7, 1, 2, 3, 4, 5]);
    await expect.element(all).toBeChecked();
    await all.click();
    expect(state.selected.value).toEqual([7]);
  });

  it('warns without a row key', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(components, '<DataTable :selected="[]" :columns="columns" :rows="people" />', { columns, people });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('rowKey'));
    warn.mockRestore();
  });
});

it('shows more about a row, which stays with the row when sorting', async () => {
  render(
    components,
    `<DataTable :columns="columns" :rows="people" row-key="id">
      <template #expanded="{ row }">More about {{ row.name }}</template>
      <template #actions="{ row }"><Button>Edit {{ row.name }}</Button></template>
    </DataTable>`,
    { columns, people }
  );
  await button('Details of P2').click();
  await expect.element(button('Details of P2')).toHaveAttribute('aria-expanded', 'true');
  await button('Age').click();
  const details = page.getByText('More about P2').element().closest('tr')!;
  expect(details.previousElementSibling?.textContent).toContain('P2');
  await expect.element(button('Edit P7')).toBeVisible();
});

it('keeps the heading in view while the rows scroll', async () => {
  render(components, '<DataTable :columns="columns" :rows="people" max-height="150px" caption="People" />', { columns, people });
  const region = page.getByRole('region', { name: 'People' });
  await userEvent.keyboard('{Tab}');
  await expect.element(region).toHaveFocus();
  region.element().scrollTop = 200;
  const heading = page.getByRole('columnheader', { name: 'Name' }).element().getBoundingClientRect();
  expect(heading.top).toBeCloseTo(region.element().getBoundingClientRect().top + 1, 0);
});

it('copes with 1,000 rows', async () => {
  const many = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `P${(i * 7) % 1000}`, age: i }));
  render(components, '<DataTable :columns="columns" :rows="many" row-key="id" :selected="[]" />', { columns, many });
  expect(names()).toHaveLength(1000);
  const start = performance.now();
  (button('Name').element() as HTMLElement).click();
  await nextTick();
  const took = performance.now() - start;
  expect(document.querySelector('tbody td:nth-child(2)')!.textContent?.trim()).toBe('P0');
  // Generous on purpose: this should catch much slower code, not a busy machine.
  expect(took).toBeLessThan(10_000);
});

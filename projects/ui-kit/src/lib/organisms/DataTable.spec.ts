import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import DataTable from './DataTable.vue';

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true },
  { key: 'team', label: 'Team' },
];
const rows = [
  { name: 'Grace', age: 9, team: 'Navy' },
  { name: 'ada', age: 10, team: 'Engines' },
  { name: 'Alan', age: null, team: 'Codes' },
];

const mountTable = (options = {}) => mount(DataTable, { props: { columns, rows }, ...options });
const firstColumn = (wrapper: ReturnType<typeof mountTable>) =>
  wrapper.findAll('tbody tr').map((row) => row.get('td').text());

it('keeps the given order until a heading is clicked', () => {
  expect(firstColumn(mountTable())).toEqual(['Grace', 'ada', 'Alan']);
});

it('cycles through ascending, descending and the original order', async () => {
  const wrapper = mountTable();
  const heading = wrapper.findAll('th')[0];
  const button = heading.get('button');
  expect(heading.attributes('aria-sort')).toBe('none');

  await button.trigger('click');
  expect(firstColumn(wrapper)).toEqual(['ada', 'Alan', 'Grace']);
  expect(heading.attributes('aria-sort')).toBe('ascending');

  await button.trigger('click');
  expect(firstColumn(wrapper)).toEqual(['Grace', 'Alan', 'ada']);
  expect(heading.attributes('aria-sort')).toBe('descending');

  await button.trigger('click');
  expect(firstColumn(wrapper)).toEqual(['Grace', 'ada', 'Alan']);
});

it('sorts numbers by value and keeps missing values last', async () => {
  const wrapper = mountTable();
  const button = wrapper.findAll('th')[1].get('button');
  await button.trigger('click');
  expect(firstColumn(wrapper)).toEqual(['Grace', 'ada', 'Alan']);
  await button.trigger('click');
  expect(firstColumn(wrapper)).toEqual(['ada', 'Grace', 'Alan']);
});

it('only offers sorting on sortable columns and never changes the rows prop', async () => {
  const wrapper = mountTable();
  const heading = wrapper.findAll('th')[2];
  expect(heading.find('button').exists()).toBe(false);
  expect(heading.attributes('aria-sort')).toBeUndefined();

  await wrapper.get('button').trigger('click');
  expect(rows.map((row) => row.name)).toEqual(['Grace', 'ada', 'Alan']);
});

it('renders custom cells', () => {
  const wrapper = mountTable({
    slots: { 'cell-team': '<template #cell-team="{ value, row }"><b>{{ row.name }}/{{ value }}</b></template>' },
  });
  expect(wrapper.get('b').text()).toBe('Grace/Navy');
  expect(firstColumn(wrapper)[0]).toBe('Grace');
});

it('keeps row elements with their data when a row key is set', async () => {
  const wrapper = mountTable({ props: { columns, rows, rowKey: 'name' } });
  const grace = wrapper.findAll('tbody tr')[0].element;
  await wrapper.setProps({ rows: rows.slice().reverse() });
  expect(wrapper.findAll('tbody tr')[2].element).toBe(grace);
});

it('shows the empty text', () => {
  expect(mount(DataTable, { props: { columns, rows: [] } }).get('tbody').text()).toBe('No data to display');
});

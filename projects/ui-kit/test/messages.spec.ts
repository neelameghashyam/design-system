import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { nextTick, reactive } from 'vue';
import { Calendar, createCoreUi, DataTable, defaultMessages, Pagination, Spinner, type CoreUiConfig } from '../src';

const withKit = (config: CoreUiConfig) => ({ global: { plugins: [createCoreUi(config)] } });
const labels = (html: string) => [...html.matchAll(/aria-label="([^"]*)"/g)].map(([, label]) => label);

it('shows English when the app sets nothing', () => {
  const spinner = mount(Spinner);
  expect(spinner.get('[role=status]').attributes('aria-label')).toBe('Loading');
  const pagination = mount(Pagination, { props: { page: 1, total: 30 } });
  expect(labels(pagination.html())).toEqual(['Pages', 'Previous page', 'Page 1', 'Page 2', 'Page 3', 'Next page']);
});

it("uses the app's messages, and a prop still wins", () => {
  const messages = { loading: 'Wird geladen', pages: 'Seiten', page: (page: number) => `Seite ${page}` };
  expect(mount(Spinner, withKit({ messages })).get('[role=status]').attributes('aria-label')).toBe('Wird geladen');
  expect(mount(Spinner, { ...withKit({ messages }), props: { label: 'Saving' } }).get('[role=status]').attributes('aria-label')).toBe('Saving');

  const pagination = mount(Pagination, { ...withKit({ messages }), props: { page: 1, total: 20 } });
  // Texts the app leaves out stay English.
  expect(labels(pagination.html())).toEqual(['Seiten', 'Previous page', 'Seite 1', 'Seite 2', 'Next page']);
});

it('changes language while the app runs', async () => {
  const settings = reactive<CoreUiConfig>({ messages: {} });
  const table = mount(DataTable, { ...withKit(settings), props: { columns: [{ key: 'name', label: 'Name' }], rows: [] } });
  expect(table.text()).toContain(defaultMessages.noData);

  settings.messages = { noData: 'Keine Daten' };
  await nextTick();
  expect(table.text()).toContain('Keine Daten');
});

it("formats dates in the app's locale, unless the component names one", () => {
  const month = (config: CoreUiConfig, locale?: string) =>
    mount(Calendar, { ...withKit(config), props: { modelValue: '2026-03-15', locale } }).get('.cu-calendar__heading').text();

  expect(month({})).toContain('March');
  expect(month({ locale: 'de-DE' })).toContain('März');
  expect(month({ locale: 'de-DE' }, 'fr-FR')).toContain('mars');
});

it('has a message for every text, and each one is filled in', () => {
  for (const [key, value] of Object.entries(defaultMessages)) {
    const sample = key === 'fileRejected' ? { file: new File([], 'a.txt'), reason: 'type' } : 'x';
    const text = typeof value === 'function' ? value(sample as never, 1 as never) : value;
    expect(text, key).toMatch(/\S/);
  }
});

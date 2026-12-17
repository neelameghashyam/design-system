import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import type { Component } from 'vue';
import * as kit from '../src';
import './commands';
import { render } from './mount';

// Playwright can emulate forced colours in Chromium only.
const supported = server.browser === 'chromium';

enableAutoUnmount(afterEach);
beforeEach(() => commands.emulateMedia({ forcedColors: 'active' }));
afterEach(() => commands.emulateMedia({ forcedColors: 'none' }));

const components = kit as unknown as Record<string, Component>;

/** The colour the system uses for `keyword`, such as Highlight. */
function systemColor(keyword: string) {
  const probe = document.createElement('i');
  probe.style.cssText = `color: ${keyword}; forced-color-adjust: none`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

it.runIf(supported)('emulates forced colours', () => {
  expect(matchMedia('(forced-colors: active)').matches).toBe(true);
});

it.runIf(supported)('keeps the focus ring visible', async () => {
  render(components, '<Button>Save</Button><Input aria-label="Name" />');
  for (const name of ['Save', 'Name']) {
    await userEvent.keyboard('{Tab}');
    const focused = page.getByRole(name === 'Save' ? 'button' : 'textbox', { name }).element();
    const ring = focused.closest('.cu-control') ?? focused;
    const style = getComputedStyle(ring);
    expect(style.outlineStyle, name).not.toBe('none');
    expect(parseFloat(style.outlineWidth), name).toBeGreaterThan(0);
  }
});

it.runIf(supported)('shows highlighted menu items and the current page with system colours', async () => {
  render(
    components,
    `<DropdownMenu :items="[{ label: 'Edit' }, { label: 'Copy' }]"><Button>Actions</Button></DropdownMenu>
     <Pagination :total="30" :page="2" />`
  );
  await userEvent.keyboard('{Tab}{Enter}');
  const item = page.getByRole('menuitem', { name: 'Edit' });
  await expect.element(item).toHaveFocus();
  expect(getComputedStyle(item.element()).backgroundColor).toBe(systemColor('Highlight'));

  const current = document.querySelector('[aria-current="page"]')!;
  expect(getComputedStyle(current).backgroundColor).toBe(systemColor('Highlight'));
});

it.runIf(supported)('draws switches with a border, and fills them when on', async () => {
  render(components, '<Switch v-model="on" label="Alerts" />', { on: false });
  const track = document.querySelector('.cu-switch__track')!;
  expect(getComputedStyle(track).borderStyle).toBe('solid');
  await page.getByRole('switch', { name: 'Alerts' }).click();
  await expect.poll(() => getComputedStyle(track).backgroundColor).toBe(systemColor('Highlight'));
});

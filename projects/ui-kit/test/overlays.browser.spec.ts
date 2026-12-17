import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import type { Component } from 'vue';
import * as kit from '../src';
import { expectAccessible } from './accessibility';
import { render, settle } from './mount';

enableAutoUnmount(afterEach);
// Elsewhere than on a trigger, so nothing starts hovered.
beforeEach(() => userEvent.hover(document.documentElement, { position: { x: 600, y: 1 } }));

const components = kit as unknown as Record<string, Component>;
const press = (keys: string) => userEvent.keyboard(keys);
const button = (name: string) => page.getByRole('button', { name });
const menuitem = (name: string) => page.getByRole('menuitem', { name });
const panel = (selector: string) => document.querySelector(selector)!;

describe('DropdownMenu', () => {
  const setup = () => {
    const onSelect = vi.fn();
    const view = render(components, '<DropdownMenu :items="items"><Button>Actions</Button></DropdownMenu>', {
      items: [
        { label: 'Edit', onSelect },
        { label: 'Archive', disabled: true },
        { label: 'Bold', checked: false, onSelect: (checked: boolean) => (view.state.items.value[2].checked = checked) },
        { label: 'Share', children: [{ label: 'By email', onSelect }] },
        { label: 'Open', items: [{ label: 'Website', href: '#website' }, { label: 'Delete', danger: true }] },
      ] as kit.MenuItem[],
    });
    return { onSelect, ...view };
  };

  it('works with the keyboard, and gives focus back', async () => {
    const { onSelect } = setup();
    await press('{Tab}{Enter}');
    await expect.element(menuitem('Edit')).toHaveFocus();
    await expectAccessible(panel('.cu-menu'));

    await press('d'); // jumps to Delete
    await expect.element(menuitem('Delete')).toHaveFocus();
    await press('{ArrowUp}{ArrowUp}{ArrowRight}');
    await expect.element(menuitem('By email')).toHaveFocus();
    await press('{ArrowLeft}');
    await expect.element(menuitem('Share')).toHaveFocus();
    await press('{Home}{Enter}');
    expect(onSelect).toHaveBeenCalledOnce();
    await expect.element(button('Actions')).toHaveFocus();
  });

  it('stays open while ticking a checkbox', async () => {
    const { state } = setup();
    await button('Actions').click();
    const bold = page.getByRole('menuitemcheckbox', { name: 'Bold' });
    await bold.click();
    await expect.element(bold).toHaveAttribute('aria-checked', 'true');
    expect((state.items.value[2] as kit.MenuItem).checked).toBe(true);
  });

  it('follows links', async () => {
    setup();
    await button('Actions').click();
    await expect.element(menuitem('Website')).toHaveAttribute('href', '#website');
    await press('w{Enter}');
    await expect.poll(() => location.hash).toBe('#website');
    location.hash = '';
  });
});

it('ContextMenu opens with a right click', async () => {
  const onSelect = vi.fn();
  render(components, '<ContextMenu :items="items"><div tabindex="0">File</div></ContextMenu>', {
    items: [{ label: 'Rename', onSelect }],
  });
  await page.getByText('File').click({ button: 'right' });
  await menuitem('Rename').click();
  expect(onSelect).toHaveBeenCalledOnce();
  await expect.element(menuitem('Rename')).not.toBeInTheDocument();
});

describe('Tooltip', () => {
  it('describes its trigger on focus, and closes on Escape', async () => {
    render(components, '<Tooltip text="Copies the link"><Button>Copy</Button></Tooltip>');
    await press('{Tab}');
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Copies the link');
    await expect.element(button('Copy')).toHaveAccessibleDescription('Copies the link');
    await press('{Escape}');
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
  });

  it('can wrap the button of a menu, and show on a menu item above the menu', async () => {
    render(
      components,
      '<DropdownMenu :items="[{ label: `Edit` }]"><Tooltip text="More" :delay="0"><Button>Actions</Button></Tooltip></DropdownMenu>'
    );
    await button('Actions').hover();
    await expect.element(page.getByRole('tooltip')).toBeInTheDocument();
    await button('Actions').click();
    await expect.element(menuitem('Edit')).toBeVisible();
    const layer = (token: string) => Number(getComputedStyle(document.documentElement).getPropertyValue(token));
    expect(layer('--z-tooltip')).toBeGreaterThan(layer('--z-dropdown'));
  });
});

it('Popover moves focus inside, and back when closed', async () => {
  render(
    components,
    `<Popover>
      <template #trigger><Button>Rename</Button></template>
      <template #default="{ close }"><FormField label="Name" /><Button @click="close">Save</Button></template>
    </Popover>`
  );
  await button('Rename').click();
  await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus();
  await expect.element(page.getByRole('dialog', { name: 'Rename' })).toBeVisible();
  await expectAccessible(panel('.cu-popover'));
  await button('Save').click();
  await expect.element(button('Rename')).toHaveFocus();
});

describe('Drawer', () => {
  it('opens from its trigger, and Escape closes only the menu on top of it', async () => {
    render(
      components,
      `<Drawer title="Filters">
        <template #trigger><Button>Open</Button></template>
        <DropdownMenu :items="[{ label: 'Newest' }]"><Button>Sort</Button></DropdownMenu>
      </Drawer>`
    );
    await button('Open').click();
    await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    await expectAccessible(panel('.cu-drawer'));
    await button('Sort').click();
    await menuitem('Newest').hover();
    await press('{Escape}');
    await expect.element(menuitem('Newest')).not.toBeInTheDocument();
    await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    await press('{Escape}');
    await expect.element(button('Open')).toHaveFocus();
  });

  it('gives focus back and lets the page scroll when removed while open', async () => {
    const { state } = render(
      components,
      '<Button @click="open = true">Open</Button><Drawer v-if="open" open title="Filters">Hello</Drawer>',
      { open: false }
    );
    await button('Open').click();
    await expect.element(page.getByRole('dialog')).toBeVisible();
    state.open.value = false;
    await expect.element(button('Open')).toHaveFocus();
    await expect.poll(() => getComputedStyle(document.body).overflow).toBe('visible');
  });
});

describe('useConfirm', () => {
  const setup = (options: kit.ConfirmOptions) => {
    const answer = vi.fn();
    const view = render(
      {
        Asker: {
          components,
          setup() {
            const confirm = kit.useConfirm();
            return { ask: () => confirm(options).then(answer, answer) };
          },
          template: '<Button @click="ask">Ask</Button>',
        },
      },
      '<Asker />'
    );
    return { answer, ...view };
  };

  it('starts on Cancel when there is danger, and answers false', async () => {
    const { answer } = setup({ title: 'Delete?', description: 'For good.', confirmLabel: 'Delete', danger: true });
    await button('Ask').click();
    await expect.element(button('Cancel')).toHaveFocus();
    await expect.element(page.getByRole('alertdialog', { name: 'Delete?' })).toHaveAccessibleDescription('For good.');
    await expectAccessible(panel('[role=alertdialog]'));
    await press('{Enter}');
    expect(answer).toHaveBeenCalledWith(false);
    await expect.element(button('Ask')).toHaveFocus();
  });

  it('waits for the work, and ignores Escape meanwhile', async () => {
    let finish!: () => void;
    const { answer } = setup({ title: 'Go?', onConfirm: () => new Promise<void>((resolve) => (finish = resolve)) });
    await button('Ask').click();
    await button('Confirm').click();
    await expect.element(button('Confirm')).toHaveAttribute('aria-busy', 'true');
    await press('{Escape}');
    expect(answer).not.toHaveBeenCalled();
    finish();
    await expect.poll(() => answer.mock.calls).toEqual([[true]]);
    await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('rejects when the work fails, and answers false when the asker goes away', async () => {
    const error = new Error('offline');
    const failing = setup({ title: 'Go?', onConfirm: () => Promise.reject(error) });
    await button('Ask').click();
    await button('Confirm').click();
    await expect.poll(() => failing.answer.mock.calls).toEqual([[error]]);
    await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument();
    await button('Ask').click();
    await expect.element(page.getByRole('alertdialog')).toBeVisible();
    failing.wrapper.unmount();
    await expect.poll(() => failing.answer.mock.calls).toEqual([[error], [false]]);
  });
});

describe('Toaster', () => {
  const setup = (template = '<Toaster />') => {
    let toast!: ReturnType<typeof kit.useToast>;
    const Page = { setup: () => void (toast = kit.useToast()), template: '<i />' };
    const view = render({ ...components, Page }, `<div><Page />${template}</div>`);
    return { toast, ...view };
  };
  const shown = () => [...document.querySelectorAll('.cu-toast__title')].map((title) => title.textContent);

  it('closes by itself, except errors and while hovered', async () => {
    const { toast } = setup();
    // Long enough for the pointer to arrive first, even on a slow machine.
    toast.add({ title: 'Saved', variant: 'success', duration: 4000 });
    toast.add({ title: 'Failed', variant: 'danger' });
    await expect.poll(shown).toEqual(['Saved', 'Failed']);
    await page.getByRole('listitem').first().hover();
    await expectAccessible();
    await new Promise((resolve) => setTimeout(resolve, 4200));
    expect(shown()).toEqual(['Saved', 'Failed']);
    await userEvent.hover(document.documentElement, { position: { x: 5, y: 5 } });
    await expect.poll(shown, { timeout: 5000 }).toEqual(['Failed']);
    await button('Close').click();
    await expect.poll(shown).toEqual([]);
  });

  it('runs its action, updates in place, and can be removed', async () => {
    const onClick = vi.fn();
    const { toast } = setup();
    const id = toast.add({ title: 'Deleting…', duration: Infinity });
    await expect.poll(shown).toEqual(['Deleting…']);
    toast.update(id, { title: 'Deleted', action: { label: 'Undo', onClick } });
    await expect.poll(shown).toEqual(['Deleted']);
    await button('Undo').click();
    expect(onClick).toHaveBeenCalledOnce();
    await expect.poll(shown).toEqual([]);
    toast.add({ title: 'A' });
    toast.remove();
    await settle();
    expect(shown()).toEqual([]);
  });

  it('shows the newest five, and the rest when there is room', async () => {
    const { toast } = setup();
    const ids = [1, 2, 3, 4, 5, 6].map((n) => toast.add({ title: `${n}`, variant: 'danger' }));
    await expect.poll(() => shown().sort()).toEqual(['2', '3', '4', '5', '6']);
    toast.remove(ids[5]);
    await expect.poll(() => shown().sort()).toEqual(['1', '2', '3', '4', '5']);
  });

  it('warns when the app has no Toaster', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { toast } = setup('');
    toast.add({ title: 'Lost' });
    await settle();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('<Toaster />'));
    warn.mockRestore();
  });
});

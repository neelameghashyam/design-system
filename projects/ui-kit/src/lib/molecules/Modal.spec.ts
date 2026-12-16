import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Modal from './Modal.vue';

enableAutoUnmount(afterEach);

let opener: HTMLButtonElement;

beforeEach(() => {
  document.body.innerHTML = '<button id="opener">Open</button>';
  opener = document.querySelector('#opener')!;
  opener.focus();
});

async function openModal(title = 'Confirm') {
  const wrapper = mount(Modal, {
    props: { open: false, title },
    slots: { default: '<input class="field" />', footer: '<button class="ok">OK</button>' },
  });
  await wrapper.setProps({ open: true });
  await flushPromises();
  return wrapper;
}

const dialogs = () => document.querySelectorAll<HTMLElement>('[role="dialog"]');
const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;

function press(key: string, shiftKey = false) {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}

it('is labelled by its title', async () => {
  await openModal('Delete project');
  const id = dialogs()[0].getAttribute('aria-labelledby');
  expect(find(`[id="${id}"]`).textContent).toBe('Delete project');
});

it('moves focus in on open and back on close', async () => {
  const wrapper = await openModal();
  expect(document.activeElement).toBe(dialogs()[0]);
  await wrapper.setProps({ open: false });
  await vi.waitFor(() => expect(document.activeElement).toBe(opener));
});

it('returns focus when unmounted while open', async () => {
  const wrapper = await openModal();
  wrapper.unmount();
  await vi.waitFor(() => expect(document.activeElement).toBe(opener));
});

it('works when mounted already open', async () => {
  const wrapper = mount(Modal, { props: { open: true } });
  await flushPromises();
  expect(document.activeElement).toBe(dialogs()[0]);
  press('Escape');
  expect(wrapper.emitted('close')).toHaveLength(1);
});

it('wraps Tab at both ends and leaves it alone in between', async () => {
  await openModal();
  find('.ok').focus();
  press('Tab');
  expect(document.activeElement).toBe(find('.cu-modal__close'));
  press('Tab', true);
  expect(document.activeElement).toBe(find('.ok'));

  find('.field').focus();
  expect(press('Tab').defaultPrevented).toBe(false);
});

it('closes on Escape, the close button and the overlay, but not on its content', async () => {
  const wrapper = await openModal();
  press('Escape');
  find('.cu-modal__close').click();
  find('.cu-modal-overlay').click();
  find('.field').click();
  expect(wrapper.emitted('close')).toHaveLength(3);
});

it('ignores Escape once closed', async () => {
  const wrapper = await openModal();
  await wrapper.setProps({ open: false });
  press('Escape');
  expect(wrapper.emitted('close')).toBeUndefined();
});

it('closes only the topmost of two open modals', async () => {
  const lower = await openModal('Lower');
  const upper = await openModal('Upper');
  press('Escape');
  expect(upper.emitted('close')).toHaveLength(1);
  expect(lower.emitted('close')).toBeUndefined();
});

it('stops the page scrolling until the last modal closes', async () => {
  document.body.style.overflow = 'auto';
  const lower = await openModal('Lower');
  const upper = await openModal('Upper');
  expect(document.body.style.overflow).toBe('hidden');

  await lower.setProps({ open: false });
  expect(document.body.style.overflow).toBe('hidden');
  await upper.setProps({ open: false });
  await vi.waitFor(() => expect(document.body.style.overflow).toBe('auto'));
});

it('opens from its trigger slot and closes itself without v-model', async () => {
  const wrapper = mount(Modal, {
    attachTo: document.body,
    props: { title: 'Help' },
    slots: { trigger: '<button class="trigger">Help</button>' },
  });
  await wrapper.get('.trigger').trigger('click');
  await flushPromises();
  expect(dialogs()).toHaveLength(1);
  press('Escape');
  await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
  expect(wrapper.emitted('update:open')).toEqual([[true], [false]]);
});

it('can only be closed by the app when not dismissible', async () => {
  const wrapper = mount(Modal, { props: { open: true, title: 'Saving', dismissible: false } });
  await flushPromises();
  press('Escape');
  find('.cu-modal-overlay').click();
  expect(document.querySelector('.cu-modal__close')).toBeNull();
  expect(wrapper.emitted('close')).toBeUndefined();
});

it('is described by its description', async () => {
  mount(Modal, { props: { open: true, title: 'Delete', description: 'This is permanent.' } });
  await flushPromises();
  const id = dialogs()[0].getAttribute('aria-describedby');
  expect(find(`[id="${id}"]`).textContent).toContain('This is permanent.');
});

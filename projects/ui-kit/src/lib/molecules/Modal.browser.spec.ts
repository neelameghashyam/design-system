import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { defineComponent, ref } from 'vue';
import { expectAccessible } from '../../../test/accessibility';
import '../../styles/main.scss';
import Modal from './Modal.vue';

const Page = defineComponent({
  components: { Modal },
  setup: () => ({ open: ref(false) }),
  template: `
    <div style="height: 3000px">
      <button @click="open = true">Open</button>
      <Modal :open="open" title="Edit name" @close="open = false">
        <label>Name <input /></label>
        <template #footer><button @click="open = false">Save</button></template>
      </Modal>
    </div>
  `,
});

let wrapper: ReturnType<typeof mount>;

beforeEach(async () => {
  wrapper = mount(Page, { attachTo: document.body });
  await page.getByRole('button', { name: 'Open' }).click();
});

afterEach(() => wrapper.unmount());

const button = (name: string) => page.getByRole('button', { name });

it('is accessible while open', async () => {
  await expect.element(page.getByRole('dialog', { name: 'Edit name' })).toBeVisible();
  await expectAccessible(document.querySelector('.cu-modal-overlay')!);
});

it('keeps Tab inside, in both directions', async () => {
  await expect.element(page.getByRole('dialog')).toHaveFocus();
  await userEvent.keyboard('{Tab}');
  await expect.element(button('Close')).toHaveFocus();
  await userEvent.keyboard('{Tab}');
  await expect.element(page.getByLabelText('Name')).toHaveFocus();
  await userEvent.keyboard('{Tab}');
  await expect.element(button('Save')).toHaveFocus();
  await userEvent.keyboard('{Tab}');
  await expect.element(button('Close')).toHaveFocus();
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  await expect.element(button('Save')).toHaveFocus();
});

it('closes on Escape and returns focus', async () => {
  await expect.element(page.getByRole('dialog')).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  await expect.element(button('Open')).toHaveFocus();
});

it('stops the page scrolling only while open', async () => {
  await expect.element(page.getByRole('dialog')).toHaveFocus();
  const overflow = () => getComputedStyle(document.body).overflowY;
  expect(overflow()).toBe('hidden');
  await userEvent.keyboard('{Escape}');
  await expect.poll(overflow).toBe('visible');
});

it('stays open when a press starts inside and ends on the backdrop', async () => {
  const dialog = document.querySelector('[role=dialog]')!;
  const overlay = document.querySelector('.cu-modal-overlay')!;
  const press = (type: string, target: Element) => target.dispatchEvent(new PointerEvent(type, { bubbles: true }));

  press('pointerdown', dialog);
  press('click', overlay);
  await expect.element(page.getByRole('dialog')).toBeVisible();

  press('pointerdown', overlay);
  press('click', overlay);
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
});

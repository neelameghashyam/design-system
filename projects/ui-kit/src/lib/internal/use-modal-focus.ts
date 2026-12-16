import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable="true"]',
  '[tabindex]',
].join(',');

// Open dialogs, oldest first. Only the topmost one reacts to the keyboard.
const openDialogs: symbol[] = [];

/**
 * While open: moves focus into the dialog, keeps Tab inside it and calls
 * `onEscape` on Escape. On close: returns focus to where it was before.
 */
export function useModalFocus(
  dialog: Ref<HTMLElement | null>,
  isOpen: () => boolean,
  onEscape: () => void
) {
  const id = Symbol('dialog');
  let previouslyFocused: HTMLElement | null = null;

  function onKeydown(event: KeyboardEvent) {
    if (openDialogs[openDialogs.length - 1] !== id || event.defaultPrevented) return;
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      onEscape();
    } else if (event.key === 'Tab') {
      trapTab(event);
    }
  }

  function trapTab(event: KeyboardEvent) {
    const root = dialog.value;
    if (!root) return;

    const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.tabIndex >= 0 && (el.checkVisibility?.() ?? true)
    );
    const first = items[0] ?? root;
    const last = items[items.length - 1] ?? root;
    const active = document.activeElement;
    const outside = !root.contains(active);

    if (event.shiftKey && (outside || active === first || active === root)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (outside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }

  async function activate() {
    previouslyFocused = document.activeElement as HTMLElement | null;
    await nextTick();
    if (!dialog.value || openDialogs.includes(id)) return;

    openDialogs.push(id);
    document.addEventListener('keydown', onKeydown);
    // Leave focus alone if the dialog's content already claimed it.
    if (!dialog.value.contains(document.activeElement)) dialog.value.focus();
  }

  function deactivate() {
    const index = openDialogs.indexOf(id);
    if (index === -1) return;

    openDialogs.splice(index, 1);
    document.removeEventListener('keydown', onKeydown);
    previouslyFocused?.focus();
    previouslyFocused = null;
  }

  onMounted(() => {
    if (isOpen()) activate();
  });
  watch(isOpen, (open) => (open ? activate() : deactivate()));
  onBeforeUnmount(deactivate);
}

import { defineComponent, getCurrentInstance, h, onScopeDispose, render, shallowReactive } from 'vue';
import ConfirmDialog from '../molecules/ConfirmDialog.vue';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** For actions that can't be undone. */
  danger?: boolean;
  /**
   * Work to do before closing. The dialog shows that it's busy meanwhile. When
   * it fails, the dialog closes and `confirm()` rejects with the same error.
   */
  onConfirm?: () => unknown;
}

/** Long enough for the closing animation. */
const CLOSE_MS = 300;

/**
 * Asks a yes or no question:
 *
 *     const confirm = useConfirm();
 *     if (await confirm({ title: 'Delete this project?', danger: true })) …
 *
 * Answers `false` when the component that asked goes away.
 */
export function useConfirm() {
  const appContext = getCurrentInstance()?.appContext ?? null;
  const open = new Set<() => void>();
  onScopeDispose(() => open.forEach((cancel) => cancel()));

  return ({ onConfirm, ...props }: ConfirmOptions): Promise<boolean> =>
    new Promise((resolve, reject) => {
      const state = shallowReactive({ open: true, loading: false });
      const host = document.createElement('div');

      function close() {
        state.open = false;
        open.delete(cancel);
        setTimeout(() => render(null, host), CLOSE_MS);
      }

      function cancel() {
        close();
        resolve(false);
      }

      async function accept() {
        try {
          state.loading = true;
          await onConfirm?.();
          resolve(true);
        } catch (error) {
          reject(error);
        } finally {
          state.loading = false;
          close();
        }
      }

      const dialog = h(
        defineComponent(() => () => h(ConfirmDialog, { ...props, ...state, onCancel: cancel, onConfirm: accept }))
      );
      dialog.appContext = appContext; // plugins and provided values of the app
      open.add(cancel);
      render(dialog, host);
    });
}

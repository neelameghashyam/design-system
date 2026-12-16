import { getCurrentInstance, nextTick, shallowReactive, type App } from 'vue';
import type { IconSource, Status } from '../internal/types';
import { warn } from '../internal/warn';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: Status;
  icon?: IconSource;
  /** Milliseconds on screen, or `Infinity`. Errors stay until closed, others 5 seconds. */
  duration?: number;
  action?: ToastAction;
}

export interface Toast extends ToastOptions {
  id: number;
  /** Goes up with each update, which shows and announces the toast again. */
  version: number;
}

interface ToastState {
  toasts: Toast[];
  /** How many `<Toaster />` are on the page. */
  toasters: number;
}

// Kept per app rather than per module, so a server never mixes up its visitors.
const states = new WeakMap<App, ToastState>();

export function useToastState(): ToastState {
  const app = getCurrentInstance()?.appContext.app;
  if (!app) throw new Error('[ui-kit] Call useToast() inside `setup`, then use what it returns anywhere.');

  let state = states.get(app);
  if (!state) states.set(app, (state = shallowReactive({ toasts: [], toasters: 0 })));
  return state;
}

let lastId = 0;

/** Shows short messages. The app needs one `<Toaster />`, usually in `App.vue`. */
export function useToast() {
  const state = useToastState();

  function add(options: ToastOptions): number {
    const id = ++lastId;
    state.toasts = [...state.toasts, { ...options, id, version: 0 }];
    // Not right away: the toast may come from a component that mounts first.
    void nextTick(() => {
      if (!state.toasters) warn('useToast', 'nothing is shown without a `<Toaster />` in the app.');
    });
    return id;
  }

  /** Changes a toast, such as from "Saving…" to "Saved". Does nothing once it has closed. */
  function update(id: number, options: Partial<ToastOptions>) {
    state.toasts = state.toasts.map((toast) =>
      toast.id === id ? { ...toast, ...options, version: toast.version + 1 } : toast
    );
  }

  /** Closes one toast, or all of them. */
  function remove(id?: number) {
    state.toasts = id === undefined ? [] : state.toasts.filter((toast) => toast.id !== id);
  }

  return { add, update, remove };
}

import { onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue';

export type Loader<T> = (search: string, context: { signal: AbortSignal }) => Promise<T>;

/**
 * Loads results for what is typed while a list is open. Waits until typing
 * pauses, and drops an answer that arrives after a newer question.
 */
export function useRemote<T>(load: () => Loader<T> | undefined, open: Ref<boolean>, search: Ref<string>, empty: T) {
  const results = shallowRef<T>(empty);
  const loading = ref(false);
  const failed = ref(false);
  let request: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function cancel() {
    clearTimeout(timer);
    request?.abort();
    loading.value = false;
  }

  async function run() {
    const { signal } = (request = new AbortController());
    try {
      const result = await load()!(search.value, { signal });
      if (!signal.aborted) results.value = result;
    } catch {
      if (!signal.aborted) failed.value = true;
    } finally {
      if (!signal.aborted) loading.value = false;
    }
  }

  watch([open, search], ([isOpen], [wasOpen]) => {
    if (!load()) return;
    cancel();
    if (!isOpen) return;
    loading.value = true;
    failed.value = false;
    timer = setTimeout(run, wasOpen ? 250 : 0);
  });
  onBeforeUnmount(cancel);

  return { results, loading, failed };
}

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, nextTick, ref, type Component, type Ref } from 'vue';

/**
 * Mounts a template on the page with working state, the way an app would use
 * it. Every key of `state` becomes a ref the template and the test share.
 */
export function render<S extends Record<string, unknown>>(
  components: Record<string, Component>,
  template: string,
  state: S = {} as S
): { wrapper: VueWrapper; state: { [K in keyof S]: Ref<S[K]> } } {
  const refs = Object.fromEntries(
    Object.entries(state).map(([key, value]) => [key, typeof value === 'function' ? value : ref(value)])
  );
  const wrapper = mount(defineComponent({ components, setup: () => refs, template }), {
    attachTo: document.body,
  });
  return { wrapper, state: refs as never };
}

export async function settle() {
  await flushPromises();
  await nextTick();
}

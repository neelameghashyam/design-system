import type { HTMLAttributes, StyleValue } from 'vue';

type Attrs = Record<string, unknown>;

/**
 * Form controls render a wrapper around the native element. `class` and `style`
 * belong on the wrapper; everything else (id, name, aria-*, listeners…) belongs
 * on the native control. Use with `defineOptions({ inheritAttrs: false })`.
 */
export function rootAttrs(attrs: Attrs): Pick<HTMLAttributes, 'class' | 'style'> {
  return { class: attrs.class as HTMLAttributes['class'], style: attrs.style as StyleValue };
}

export function controlAttrs(attrs: Attrs): Attrs {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
}

/** Joins ids into an `aria-describedby` value, or undefined when there are none. */
export function joinIds(...ids: unknown[]): string | undefined {
  return ids.filter(Boolean).join(' ') || undefined;
}

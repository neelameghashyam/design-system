import { computed, inject, provide, useId, type ComputedRef, type InjectionKey } from 'vue';
import { controlAttrs, joinIds } from './attrs';

/** What FormField tells the control inside it. */
export interface FieldContext {
  id: ComputedRef<string>;
  labelId: string;
  name: ComputedRef<string | undefined>;
  describedBy: ComputedRef<string | undefined>;
  invalid: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
}

const FIELD: InjectionKey<FieldContext | null> = Symbol('field');

export function provideField(context: FieldContext) {
  provide(FIELD, context);
}

/**
 * Connects a form control to the FormField around it, if there is one, and to
 * its own error message. `isolate` stops the controls inside a group, such as
 * the checkboxes of a CheckboxGroup, from claiming the field's id as well.
 */
export function useField(props: { error?: string }, { isolate = false } = {}) {
  const field = inject(FIELD, null);
  if (isolate) provide(FIELD, null);

  const errorId = useId();
  const invalid = computed(() => !!props.error || !!field?.invalid.value);

  const describedBy = (attrs: Record<string, unknown>) =>
    joinIds(attrs['aria-describedby'], field?.describedBy.value, props.error && errorId);

  return {
    errorId,
    invalid,
    required: computed(() => !!field?.required.value),
    name: computed(() => field?.name.value),

    /** Attributes for a native control, or anything else a label can point at. */
    control: (attrs: Record<string, unknown>) => ({
      id: field?.id.value,
      name: field?.name.value,
      'aria-invalid': invalid.value || undefined,
      'aria-required': field?.required.value || undefined,
      ...controlAttrs(attrs),
      'aria-describedby': describedBy(attrs),
    }),

    /** Attributes for a group of controls, which is labelled by reference instead. */
    group: (attrs: Record<string, unknown>) => ({
      'aria-labelledby': attrs['aria-label'] ? undefined : field?.labelId,
      ...controlAttrs(attrs),
      'aria-describedby': describedBy(attrs),
    }),
  };
}

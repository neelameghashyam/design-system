import { inject, onUnmounted, provide, type InjectionKey } from 'vue';

/** Messages by field name. Nested fields use dots: `address.city`, `people.0.name`. */
export type FormErrors = Record<string, string | undefined>;

/**
 * Any validator that follows https://standardschema.dev, such as Zod, Valibot
 * or ArkType. Only the parts a form needs, so the kit depends on none of them.
 */
export interface FormSchema<Output = unknown> {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) => SchemaResult<Output> | Promise<SchemaResult<Output>>;
    readonly types?: { readonly input: unknown; readonly output: Output } | undefined;
  };
}

type SchemaResult<Output> =
  | { readonly value: Output; readonly issues?: undefined }
  | { readonly issues: readonly SchemaIssue[] };

interface SchemaIssue {
  readonly message: string;
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}

/** The first message of each field. */
export function issuesToErrors(issues: readonly SchemaIssue[]): FormErrors {
  const errors: FormErrors = {};
  for (const { message, path = [] } of issues) {
    const name = path.map((part) => String(typeof part === 'object' ? part.key : part)).join('.');
    errors[name] ??= message;
  }
  return errors;
}

export function valueAt(state: unknown, name: string): unknown {
  return name.split('.').reduce((value, key) => (value as Record<string, unknown> | null | undefined)?.[key], state);
}

/** Copies plain objects and arrays. Dates, files and the like are kept as they are. */
export function copy<T>(value: T): T {
  if (Array.isArray(value)) return value.map(copy) as T;
  if (value && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copy(item)])) as T;
  }
  return value;
}

/** What a Form tells the FormFields inside it. */
interface FormContext {
  errorOf: (name: string) => string | undefined;
  /** Names of the fields on the page, to notice errors nobody can see. */
  names: Set<() => string | undefined>;
}

const FORM: InjectionKey<FormContext | null> = Symbol('form');

export function provideForm(context: FormContext) {
  provide(FORM, context);
}

/** Connects a FormField to the Form around it, if there is one. */
export function useFormError(name: () => string | undefined): () => string | undefined {
  const form = inject(FORM, null);
  if (!form) return () => undefined;

  form.names.add(name);
  onUnmounted(() => form.names.delete(name));
  return () => {
    const field = name();
    return field === undefined ? undefined : form.errorOf(field);
  };
}

<script setup lang="ts" generic="State extends object, Output = State">
import { computed, nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { copy, issuesToErrors, provideForm, valueAt, type FormErrors, type FormSchema } from '../internal/form';
import { warn } from '../internal/warn';

const props = withDefaults(
  defineProps<{
    /** What the fields are bound to: `v-model="state"` here, `v-model="state.email"` there. */
    modelValue: State;
    /** Checks the state, such as a Zod or Valibot schema. Anything that supports Standard Schema. */
    schema?: FormSchema<Output>;
    /** Checks the state with plain code, after `schema`. Returns messages by field name. */
    validate?: (state: State) => FormErrors | Promise<FormErrors>;
    disabled?: boolean;
    /**
     * Listen with `@submit`. Gets the result of the schema, or a copy of the
     * state. While its promise is pending, the form can't be submitted again.
     */
    onSubmit?: (value: Output) => unknown;
  }>(),
  { schema: undefined, validate: undefined, disabled: false, onSubmit: undefined }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: State): void;
  /** Submitting was refused because of these. */
  (e: 'invalid', errors: FormErrors): void;
}>();
defineSlots<{ default?: (props: { submitting: boolean; errors: FormErrors }) => unknown }>();

const form = useTemplateRef('form');
const submitting = ref(false);

// Errors ----------------------------------------------------------------------

const found = shallowRef<FormErrors>({});
/** Errors the app set, such as from a server. They hold until that field changes. */
const given = shallowRef<Record<string, { message: string; value: unknown }>>({});

const errors = computed<FormErrors>(() => ({
  ...found.value,
  ...Object.fromEntries(Object.entries(given.value).map(([name, { message }]) => [name, message])),
}));

const names = new Set<() => string | undefined>();
provideForm({ errorOf: (name) => errors.value[name], names });

let latest = 0;

async function check(): Promise<{ errors: FormErrors; value: Output; current: boolean }> {
  const run = ++latest;
  const state = props.modelValue;
  const result = await props.schema?.['~standard'].validate(state);
  const problems = {
    ...(await props.validate?.(state)),
    ...(result?.issues && issuesToErrors(result.issues)),
  };
  return {
    errors: Object.fromEntries(Object.entries(problems).filter(([, message]) => message)),
    value: result && !result.issues ? result.value : (copy(state) as unknown as Output),
    current: run === latest,
  };
}

/** Checks every field and shows the result. True when all is well. */
async function validateAll(): Promise<boolean> {
  const result = await check();
  if (result.current) {
    found.value = result.errors;
    given.value = {};
  }
  return !Object.keys(result.errors).length;
}

// Once an error shows, it goes away as soon as it's fixed. New ones wait for
// the next submit, so nobody is told off while still typing.
watch(
  () => props.modelValue,
  async (state) => {
    given.value = Object.fromEntries(
      Object.entries(given.value).filter(([name, { value }]) => valueAt(state, name) === value)
    );
    if (!Object.keys(found.value).length) return;
    const result = await check();
    if (!result.current) return;
    found.value = Object.fromEntries(
      Object.keys(found.value)
        .filter((name) => result.errors[name])
        .map((name) => [name, result.errors[name]])
    );
  },
  { deep: true }
);

const FOCUSABLE = 'input, textarea, select, button, [tabindex="0"]';

async function focusFirstError() {
  await nextTick();
  const control = form.value?.querySelector('[data-invalid] .cu-form-field__control');
  for (const element of control?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []) {
    if (element.tabIndex < 0 || element.closest('[aria-hidden="true"]') || element.matches(':disabled')) continue;
    return element.focus();
  }
}

function reportHidden() {
  const shown = [...names].map((name) => name());
  const hidden = Object.keys(errors.value).filter((name) => !shown.includes(name));
  if (hidden.length) {
    warn('Form', `nobody can see the error of ${hidden.map((name) => `"${name}"`).join(', ')}: no FormField has that name.`);
  }
}

/** Shows errors the app found itself, such as from a server, and goes to the first. */
function setErrors(messages: FormErrors) {
  given.value = Object.fromEntries(
    Object.entries(messages).flatMap(([name, message]) =>
      message ? [[name, { message, value: valueAt(props.modelValue, name) }]] : []
    )
  );
  reportHidden();
  return focusFirstError();
}

// Submit and reset ------------------------------------------------------------

async function submit() {
  if (submitting.value || props.disabled) return;
  submitting.value = true;
  try {
    const result = await check();
    found.value = result.errors;
    given.value = {};
    if (Object.keys(result.errors).length) {
      emit('invalid', result.errors);
      reportHidden();
      await focusFirstError();
    } else {
      await props.onSubmit?.(result.value);
    }
  } finally {
    submitting.value = false;
  }
}

let initial = copy(props.modelValue);

/** Goes back to the first state, or to a new one, such as what was just saved. */
function reset(state?: State) {
  if (state) initial = copy(state);
  latest++; // ignores a check that is still running
  found.value = {};
  given.value = {};
  emit('update:modelValue', copy(initial));
}

defineExpose({ submit, validate: validateAll, reset, setErrors, submitting, errors });
</script>

<template>
  <form ref="form" class="cu-form" novalidate :aria-busy="submitting || undefined" @submit.prevent="submit" @reset.prevent="reset()">
    <fieldset class="cu-form__fields" role="none" :disabled="disabled">
      <slot :submitting="submitting" :errors="errors" />
    </fieldset>
  </form>
</template>

<style scoped lang="scss">
.cu-form__fields {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: none;

  > :deep(*) { width: 100%; }
  > :deep(.cu-button:not(.cu-button--block)) { width: auto; }
}
</style>

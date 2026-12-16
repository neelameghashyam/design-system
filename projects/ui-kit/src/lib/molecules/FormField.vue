<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue';
import Input from '../atoms/Input.vue';
import Label from '../atoms/Label.vue';
import { controlAttrs, joinIds, rootAttrs } from '../internal/attrs';
import { provideField } from '../internal/field';
import { useFormError } from '../internal/form';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    /** Identifies the field in a Form, and is passed to the control. */
    name?: string;
    required?: boolean;
    description?: string;
    hint?: string;
    error?: string;
    type?: string;
    orientation?: 'vertical' | 'horizontal';
  }>(),
  { modelValue: '', required: false, type: 'text', orientation: 'vertical' }
);

defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const attrs = useAttrs();
const baseId = useId();
const controlId = computed(() => (attrs.id as string) || baseId);
const ids = {
  label: `${baseId}-label`,
  description: `${baseId}-description`,
  hint: `${baseId}-hint`,
  error: `${baseId}-error`,
};

const formError = useFormError(() => props.name);
const message = computed(() => props.error || formError());

// The control in the slot reads its id, state and descriptions from here.
provideField({
  id: controlId,
  labelId: ids.label,
  name: computed(() => props.name),
  required: computed(() => props.required),
  invalid: computed(() => !!message.value),
  describedBy: computed(() =>
    joinIds(props.description && ids.description, message.value ? ids.error : props.hint && ids.hint)
  ),
});
</script>

<template>
  <div
    class="cu-form-field"
    :class="`cu-form-field--${orientation}`"
    v-bind="rootAttrs($attrs)"
    :data-invalid="message ? '' : undefined"
  >
    <div class="cu-form-field__heading">
      <Label :id="ids.label" class="cu-form-field__label" :for="controlId" :required="required">
        {{ label }}
      </Label>
      <span v-if="description" :id="ids.description" class="cu-form-field__hint">{{ description }}</span>
    </div>
    <div class="cu-form-field__control">
      <slot>
        <Input
          v-bind="controlAttrs($attrs)"
          :type="type"
          :model-value="modelValue"
          @update:model-value="(v) => $emit('update:modelValue', v)"
        />
      </slot>
      <span v-if="message" :id="ids.error" class="cu-control-error">{{ message }}</span>
      <span v-else-if="hint" :id="ids.hint" class="cu-form-field__hint">{{ hint }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.cu-form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  max-width: var(--form-field-max-width);

  &--horizontal {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-5);
    max-width: none;

    .cu-form-field__heading,
    .cu-form-field__control { flex: 1; }
  }
}

.cu-form-field__heading,
.cu-form-field__control {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.cu-form-field__hint {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
</style>

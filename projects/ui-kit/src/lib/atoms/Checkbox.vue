<script setup lang="ts">
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    label?: string;
    description?: string;
    disabled?: boolean;
    error?: string;
    size?: Size;
    /** Shows a dash, for "some of these are checked". The next click checks it. */
    indeterminate?: boolean;
  }>(),
  { modelValue: false, disabled: false, size: 'md', indeterminate: false }
);

defineEmits<{ (e: 'update:modelValue', value: boolean): void }>();

const { control, errorId, invalid } = useField(props);
</script>

<template>
  <div class="cu-checkbox-wrap" v-bind="rootAttrs($attrs)">
    <label class="cu-checkbox" :class="[`cu-checkbox--${size}`, { 'cu-checkbox--disabled': disabled }]">
      <input
        v-bind="control($attrs)"
        type="checkbox"
        :checked="modelValue"
        :indeterminate="indeterminate"
        :disabled="disabled"
        @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span class="cu-checkbox__box" :class="{ 'cu-checkbox__box--error': invalid }"></span>
      <span v-if="label || description || $slots.default" class="cu-checkbox__text">
        <span class="cu-checkbox__label"><slot>{{ label }}</slot></span>
        <span v-if="description" class="cu-checkbox__description">{{ description }}</span>
      </span>
    </label>
    <span v-if="error" :id="errorId" class="cu-checkbox__error">{{ error }}</span>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-checkbox-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
}

.cu-checkbox {
  --box: 1.125rem;

  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: var(--space-2);
  min-height: 1.5rem;
  cursor: pointer;
  font-size: var(--font-size-sm);
  line-height: max(1.25rem, var(--box));
  color: var(--color-text);

  &--sm { --box: 1rem; font-size: var(--font-size-xs); }
  &--lg { --box: 1.375rem; font-size: var(--font-size-md); }

  // Invisible, but on top of the box, so touch readers and tests find it there.
  input {
    position: absolute;
    z-index: 1;
    top: 1px;
    inset-inline-start: 0;
    width: var(--box);
    height: var(--box);
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  &--disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.cu-checkbox__box {
  width: var(--box);
  height: var(--box);
  margin-top: 1px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background-color var(--duration-base) ease,
    border-color var(--duration-base) ease;

  &--error { border-color: var(--color-danger); }
}

.cu-checkbox input:is(:checked, :indeterminate) + .cu-checkbox__box {
  background: var(--color-primary);
  border-color: var(--color-primary);

  &::after {
    content: '';
    width: 28%;
    height: 50%;
    border: solid var(--color-on-solid);
    border-width: 0 2px 2px 0;
    transform: rotate(45deg) translate(-1px, -1px);
  }
}

.cu-checkbox input:indeterminate + .cu-checkbox__box::after {
  width: 55%;
  height: 0;
  border-width: 0 0 2px;
  transform: none;
}

.cu-checkbox input:focus-visible + .cu-checkbox__box {
  @include focus-ring;
  border-color: var(--color-primary);
}

.cu-checkbox__description {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  line-height: var(--line-height-base);
}

.cu-checkbox__error {
  font-size: var(--font-size-xs);
  color: var(--color-danger);
}
</style>

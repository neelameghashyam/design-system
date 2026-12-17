<script setup lang="ts">
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';
import Spinner from './Spinner.vue';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    modelValue?: boolean;
    disabled?: boolean;
    label?: string;
    description?: string;
    size?: Size;
    /** Shows a spinner and blocks changes, for a setting that is being saved. */
    loading?: boolean;
  }>(),
  { modelValue: false, disabled: false, size: 'md', loading: false }
);

defineEmits<{ (e: 'update:modelValue', value: boolean): void }>();

const { control } = useField({});
</script>

<template>
  <label
    class="cu-switch"
    :class="[`cu-switch--${size}`, { 'cu-switch--disabled': disabled || loading }]"
    v-bind="rootAttrs($attrs)"
  >
    <input
      v-bind="control($attrs)"
      type="checkbox"
      role="switch"
      :checked="modelValue"
      :disabled="disabled || loading"
      :aria-busy="loading || undefined"
      @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <span class="cu-switch__track">
      <span class="cu-switch__thumb">
        <Spinner v-if="loading" class="cu-switch__spinner" size="sm" aria-hidden="true" />
      </span>
    </span>
    <span v-if="label || description" class="cu-switch__text">
      <span class="cu-switch__label">{{ label }}</span>
      <span v-if="description" class="cu-switch__description">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-switch {
  --thumb: 1rem;

  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: var(--space-2);
  min-height: 1.5rem;
  cursor: pointer;
  font-size: var(--font-size-sm);
  line-height: calc(var(--thumb) + 0.25rem);
  color: var(--color-text);

  &--sm { --thumb: 0.75rem; font-size: var(--font-size-xs); }
  &--lg { --thumb: 1.25rem; font-size: var(--font-size-md); }

  // Invisible, but on top of the track, so touch readers and tests find it there.
  input {
    position: absolute;
    z-index: 1;
    top: 0;
    inset-inline-start: 0;
    width: calc(var(--thumb) * 2 + 0.25rem);
    height: calc(var(--thumb) + 0.25rem);
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  &--disabled { cursor: not-allowed; opacity: 0.5; }
}

.cu-switch__track {
  width: calc(var(--thumb) * 2 + 0.25rem);
  height: calc(var(--thumb) + 0.25rem);
  border-radius: var(--radius-pill);
  background: var(--color-border-strong);
  position: relative;
  transition: background-color var(--duration-base) ease;
  flex-shrink: 0;
}

.cu-switch__thumb {
  position: absolute;
  top: 2px;
  inset-inline-start: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--thumb);
  height: var(--thumb);
  border-radius: 50%;
  background: var(--color-switch-thumb);
  box-shadow: var(--shadow-sm);
  transition: inset-inline-start var(--duration-base) ease;
}

.cu-switch .cu-switch__spinner { width: 75%; height: 75%; }

.cu-switch input:checked + .cu-switch__track {
  background: var(--color-primary);
}

.cu-switch input:checked + .cu-switch__track .cu-switch__thumb {
  inset-inline-start: calc(var(--thumb) + 2px);
  background: var(--color-on-solid);
}

.cu-switch input:focus-visible + .cu-switch__track {
  @include focus-ring;
  outline: 1px solid var(--color-primary);
  outline-offset: 1px;
}

.cu-switch__description {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  line-height: var(--line-height-base);
}
</style>

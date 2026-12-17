<script setup lang="ts">
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** `null` when empty. */
    modelValue?: number | null;
    min?: number;
    max?: number;
    step?: number;
    placeholder?: string;
    size?: Size;
    disabled?: boolean;
    error?: string;
    /** How the number is written, for example `{ style: 'currency', currency: 'EUR' }`. */
    format?: Intl.NumberFormatOptions;
    locale?: string;
    increaseLabel?: string;
    decreaseLabel?: string;
  }>(),
  {
    modelValue: null,
    step: 1,
    size: 'md',
    disabled: false,
  }
);

const text = useText(props, { increaseLabel: 'increase', decreaseLabel: 'decrease' });

defineEmits<{ (e: 'update:modelValue', value: number | null): void }>();

const { control, name, errorId, invalid } = useField(props);
</script>

<template>
  <NumberFieldRoot
    class="cu-control-wrap"
    v-bind="rootAttrs($attrs)"
    :model-value="modelValue"
    :name="($attrs.name as string) ?? name"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :locale="locale"
    :format-options="format"
    @update:model-value="(value) => $emit('update:modelValue', value === undefined || Number.isNaN(value) ? null : value)"
  >
    <div
      class="cu-control cu-input-number"
      :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
    >
      <NumberFieldDecrement class="cu-control__button" :aria-label="text.decreaseLabel">
        <Icon name="minus" size="sm" />
      </NumberFieldDecrement>
      <NumberFieldInput
        class="cu-control__native cu-input-number__input"
        v-bind="{ ...control($attrs), name: undefined }"
        :placeholder="placeholder"
      />
      <NumberFieldIncrement class="cu-control__button" :aria-label="text.increaseLabel">
        <Icon name="plus" size="sm" />
      </NumberFieldIncrement>
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </NumberFieldRoot>
</template>

<style lang="scss">
.cu-input-number__input { text-align: center; }
</style>

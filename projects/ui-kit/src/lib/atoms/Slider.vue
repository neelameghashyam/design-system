<script setup lang="ts">
import { computed } from 'vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    showValue?: boolean;
    /** How the value is shown and read out, for example `(v) => v + ' km'`. */
    format?: (value: number) => string;
    error?: string;
  }>(),
  {
    modelValue: 0,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    showValue: false,
    format: (value: number) => String(value),
  }
);

defineEmits<{ (e: 'update:modelValue', value: number): void }>();

const { control, errorId } = useField(props);

const percent = computed(() =>
  props.max > props.min ? ((props.modelValue - props.min) / (props.max - props.min)) * 100 : 0
);
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <div class="cu-slider">
      <input
        v-bind="control($attrs)"
        class="cu-slider__input"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        :disabled="disabled"
        :aria-valuetext="format(modelValue)"
        :style="{ '--fill': `${percent}%` }"
        @input="$emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
      />
      <output v-if="showValue" class="cu-slider__value" aria-hidden="true">{{ format(modelValue) }}</output>
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

@mixin track {
  height: 0.375rem;
  border-radius: var(--radius-pill);
}

@mixin thumb {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid var(--color-primary);
  border-radius: 50%;
  background: var(--color-bg);
}

.cu-slider { display: flex; align-items: center; gap: var(--space-3); width: 100%; }

.cu-slider__input {
  --to: right;

  flex: 1;
  min-width: 0;
  height: 1.5rem;
  margin: 0;
  appearance: none;
  background: transparent;
  cursor: pointer;

  [dir='rtl'] & { --to: left; }

  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:focus-visible { outline: none; }

  &::-webkit-slider-runnable-track {
    @include track;
    background: linear-gradient(to var(--to), var(--color-primary) var(--fill), var(--color-border-strong) var(--fill));
  }

  &::-webkit-slider-thumb { @include thumb; appearance: none; margin-top: calc((0.375rem - 1.25rem) / 2); }
  &:focus-visible::-webkit-slider-thumb { @include focus-ring; }

  &::-moz-range-track { @include track; background: var(--color-border-strong); }
  &::-moz-range-progress { @include track; background: var(--color-primary); }
  &::-moz-range-thumb { @include thumb; }
  &:focus-visible::-moz-range-thumb { @include focus-ring; }
}

.cu-slider__value {
  min-width: 4ch;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: end;
}
</style>

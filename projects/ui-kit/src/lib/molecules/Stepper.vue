<script setup lang="ts">
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import VisuallyHidden from '../atoms/VisuallyHidden.vue';
import type { IconSource } from '../internal/types';
import { useText } from '../internal/messages';

export interface StepItem {
  title: string;
  description?: string;
  /** Replaces the number. */
  icon?: IconSource;
  /** Something in this step needs fixing. */
  error?: boolean;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: StepItem[];
    /** Position of the current step, from 0. One past the end means all are done. */
    modelValue?: number;
    orientation?: 'horizontal' | 'vertical';
    /** Only lets people go back, not skip ahead. */
    linear?: boolean;
    label?: string;
    completedLabel?: string;
    errorLabel?: string;
  }>(),
  {
    modelValue: 0,
    orientation: 'horizontal',
    linear: true,
  }
);

const text = useText(props, { label: 'progress', completedLabel: 'stepCompleted', errorLabel: 'stepNeedsAttention' });

defineEmits<{ (e: 'update:modelValue', value: number): void }>();

const steps = computed(() =>
  props.items.map((item, index) => {
    const status = item.error ? 'error' : index < props.modelValue ? 'done' : index === props.modelValue ? 'current' : 'todo';
    return {
      ...item,
      status,
      disabled: item.disabled || (props.linear && index > props.modelValue),
      text: status === 'error' ? text.errorLabel : status === 'done' ? text.completedLabel : undefined,
    };
  })
);
</script>

<template>
  <ol class="cu-stepper" :class="`cu-stepper--${orientation}`" :aria-label="text.label">
    <li v-for="(step, i) in steps" :key="i" class="cu-stepper__step" :class="{ 'cu-stepper__step--done': i < modelValue }">
      <button
        type="button"
        class="cu-stepper__button"
        :class="`cu-stepper__button--${step.status}`"
        :disabled="step.disabled"
        :aria-current="i === modelValue ? 'step' : undefined"
        @click="$emit('update:modelValue', i)"
      >
        <span class="cu-stepper__marker">
          <Icon v-if="step.status === 'error'" name="warning" size="sm" />
          <Icon v-else-if="step.status === 'done'" name="check" size="sm" />
          <Icon v-else-if="step.icon" :name="step.icon" size="sm" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span>
          <span class="cu-stepper__title">{{ step.title }}</span>
          <VisuallyHidden v-if="step.text">, {{ step.text }}</VisuallyHidden>
          <span v-if="step.description" class="cu-stepper__description">{{ step.description }}</span>
        </span>
      </button>
    </li>
  </ol>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-stepper {
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-tight);

  &--vertical { flex-direction: column; }
}

.cu-stepper__step {
  display: flex;
  align-items: center;

  // The line to the next step.
  &:not(:last-child)::after { content: ''; flex: 1; background: var(--color-border); }
  &--done:not(:last-child)::after { background: var(--color-primary); }

  .cu-stepper--horizontal > &:not(:last-child) { flex: 1; }
  .cu-stepper--horizontal > &::after { min-width: var(--space-4); height: 2px; margin-inline: var(--space-2); }

  .cu-stepper--vertical > & { flex-direction: column; align-items: flex-start; }
  .cu-stepper--vertical > &::after { width: 2px; min-height: var(--space-5); margin: var(--space-1) 0 var(--space-1) 1.1875rem; }
}

.cu-stepper__button {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1);
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;

  &:disabled { color: var(--color-text-muted); cursor: default; }
  &:focus-visible { @include focus-ring; }
}

.cu-stepper__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border: 2px solid var(--color-border-strong);
  border-radius: 50%;
  font-weight: var(--font-weight-medium);

  .cu-stepper__button--current & { border-color: var(--color-primary); color: var(--color-primary); }
  .cu-stepper__button--done & { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-solid); }
  .cu-stepper__button--error & { border-color: var(--color-danger); color: var(--color-danger); }
}

.cu-stepper__title { font-weight: var(--font-weight-medium); }
.cu-stepper__button--error .cu-stepper__title { color: var(--color-danger); }
.cu-stepper__description { display: block; margin-top: 2px; color: var(--color-text-muted); font-size: var(--font-size-xs); }
</style>

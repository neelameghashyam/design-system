<script setup lang="ts" generic="T extends OptionValue = string">
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { useId } from 'vue';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { OptionItem, OptionValue } from '../internal/options';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: T;
    items: OptionItem<T>[];
    orientation?: 'vertical' | 'horizontal';
    /** `card` puts each option in a box, for choices that need a description. */
    variant?: 'list' | 'card';
    disabled?: boolean;
    error?: string;
  }>(),
  { orientation: 'vertical', variant: 'list', disabled: false }
);

defineEmits<{ (e: 'update:modelValue', value: T): void }>();
defineSlots<{ item?: (props: { item: OptionItem<T> }) => unknown }>();

const baseId = useId();
const { group, name, required, errorId, invalid } = useField(props, { isolate: true });
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <RadioGroupRoot
      class="cu-radio-group"
      :class="[`cu-radio-group--${orientation}`, `cu-radio-group--${variant}`]"
      v-bind="group($attrs)"
      :name="($attrs.name as string) ?? name"
      :model-value="modelValue"
      :orientation="orientation"
      :disabled="disabled"
      :aria-required="required || undefined"
      :aria-invalid="invalid || undefined"
      @update:model-value="(value) => $emit('update:modelValue', value as T)"
    >
      <label
        v-for="(item, i) in items"
        :key="item.value"
        class="cu-radio"
        :class="{ 'cu-radio--disabled': disabled || item.disabled }"
      >
        <RadioGroupItem
          class="cu-radio__dot"
          :value="item.value"
          :disabled="item.disabled"
          :aria-labelledby="`${baseId}-${i}`"
          :aria-describedby="item.description ? `${baseId}-${i}-description` : undefined"
        >
          <RadioGroupIndicator class="cu-radio__indicator" />
        </RadioGroupItem>
        <slot name="item" :item="item">
          <Icon v-if="item.icon" :name="item.icon" />
        </slot>
        <span class="cu-radio__text">
          <span :id="`${baseId}-${i}`">{{ item.label }}</span>
          <span v-if="item.description" :id="`${baseId}-${i}-description`" class="cu-radio__description">
            {{ item.description }}
          </span>
        </span>
      </label>
    </RadioGroupRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-radio-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &--horizontal { flex-flow: row wrap; gap: var(--space-4); }
}

.cu-radio {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  min-height: 1.5rem;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: 1.25rem;
  cursor: pointer;

  &--disabled { color: var(--color-text-muted); cursor: not-allowed; }
  &--disabled .cu-radio__dot { opacity: 0.5; }
}

.cu-radio-group--card .cu-radio {
  flex: 1;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);

  &:has([data-state='checked']) {
    border-color: var(--color-primary);
    background: var(--color-primary-light);

    .cu-radio__description { color: var(--color-primary-dark); }
  }
}

.cu-radio__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.125rem;
  height: 1.125rem;
  margin-top: 1px;
  padding: 0;
  border: 1px solid var(--color-border-strong);
  border-radius: 50%;
  background: var(--color-bg);
  cursor: inherit;

  &[data-state='checked'] { border-color: var(--color-primary); }
  &:focus-visible { @include focus-ring; border-color: var(--color-primary); }
  [aria-invalid='true'] & { border-color: var(--color-danger); }
}

.cu-radio__indicator {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: var(--color-primary);
}

.cu-radio__description {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  line-height: var(--line-height-base);
}
</style>

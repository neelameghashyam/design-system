<script setup lang="ts" generic="T extends OptionValue = string">
import Checkbox from '../atoms/Checkbox.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { OptionItem, OptionValue } from '../internal/options';
import type { Size } from '../internal/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: T[];
    items: OptionItem<T>[];
    orientation?: 'vertical' | 'horizontal';
    size?: Size;
    disabled?: boolean;
    error?: string;
  }>(),
  { modelValue: () => [], orientation: 'vertical', size: 'md', disabled: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', value: T[]): void }>();

const { group, name, errorId } = useField(props, { isolate: true });

/** Keeps the values in the order of the items, whatever order they were clicked in. */
function toggle(value: T, checked: boolean) {
  const selected = new Set(props.modelValue);
  if (checked) selected.add(value);
  else selected.delete(value);

  const known = props.items.map((item) => item.value);
  const unknown = props.modelValue.filter((item) => !known.includes(item));
  emit('update:modelValue', [...unknown, ...known.filter((item) => selected.has(item))]);
}
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <div
      role="group"
      class="cu-checkbox-group"
      :class="`cu-checkbox-group--${orientation}`"
      v-bind="{ ...group($attrs), name: undefined }"
    >
      <Checkbox
        v-for="item in items"
        :key="item.value"
        :name="($attrs.name as string) ?? name"
        :value="item.value"
        :model-value="modelValue.includes(item.value)"
        :label="item.label"
        :description="item.description"
        :size="size"
        :disabled="disabled || item.disabled"
        @update:model-value="(checked) => toggle(item.value, checked)"
      />
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &--horizontal { flex-flow: row wrap; gap: var(--space-4); }
}
</style>

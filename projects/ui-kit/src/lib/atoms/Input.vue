<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { IconSource, Size } from '../internal/types';
import Icon from './Icon.vue';
import Spinner from './Spinner.vue';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    type?: string;
    disabled?: boolean;
    error?: string;
    size?: Size;
    icon?: IconSource;
    trailingIcon?: IconSource;
    loading?: boolean;
  }>(),
  { modelValue: '', type: 'text', disabled: false, size: 'md', loading: false }
);

defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const { control, errorId, invalid } = useField(props);
const input = useTemplateRef<HTMLInputElement>('input');

defineExpose({ focus: () => input.value?.focus(), input });
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <!-- Clicking the padding or an icon focuses the input, like the native control. -->
    <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
    <div
      class="cu-control"
      :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
      @click.self="input?.focus()"
    >
      <slot name="prefix" />
      <Icon v-if="icon" class="cu-input__icon" :name="icon" @click="input?.focus()" />
      <input
        ref="input"
        class="cu-control__native cu-input"
        v-bind="control($attrs)"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <Spinner v-if="loading" size="sm" />
      <Icon v-else-if="trailingIcon" class="cu-input__icon" :name="trailingIcon" @click="input?.focus()" />
      <slot name="suffix" />
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-input__icon { color: var(--color-text-muted); }
</style>

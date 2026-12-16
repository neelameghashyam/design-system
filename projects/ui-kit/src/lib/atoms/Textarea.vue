<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef, watch } from 'vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    rows?: number;
    disabled?: boolean;
    error?: string;
    size?: Size;
    /** Grows with its content, up to `maxRows`. */
    autoresize?: boolean;
    maxRows?: number;
  }>(),
  { modelValue: '', rows: 4, disabled: false, size: 'md', autoresize: false }
);

defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const { control, errorId, invalid } = useField(props);
const textarea = useTemplateRef<HTMLTextAreaElement>('textarea');

function resize() {
  const element = textarea.value;
  if (!element) return;
  if (!props.autoresize) {
    element.style.height = '';
    return;
  }

  const { lineHeight, paddingTop, paddingBottom, borderTopWidth, borderBottomWidth } = getComputedStyle(element);
  const padding = parseFloat(paddingTop) + parseFloat(paddingBottom);
  const border = parseFloat(borderTopWidth) + parseFloat(borderBottomWidth);
  const maxHeight = props.maxRows ? props.maxRows * parseFloat(lineHeight) + padding : Infinity;

  element.style.height = 'auto';
  const height = element.scrollHeight;
  element.style.height = `${Math.min(height, maxHeight) + border}px`;
  element.style.overflowY = height > maxHeight ? 'auto' : 'hidden';
}

onMounted(resize);
watch(
  () => [props.modelValue, props.rows, props.maxRows, props.autoresize, props.size],
  () => nextTick(resize)
);
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <textarea
      ref="textarea"
      class="cu-control cu-textarea"
      :class="[
        `cu-control--${size}`,
        {
          'cu-control--error': invalid,
          'cu-control--disabled': disabled,
          'cu-textarea--autoresize': autoresize,
        },
      ]"
      v-bind="control($attrs)"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-textarea.cu-control {
  display: block;
  min-height: 0;
  padding-block: var(--space-2);
  outline: none;
  resize: vertical;

  &::placeholder { color: var(--color-text-muted); opacity: 1; }
}

.cu-textarea--autoresize.cu-control { resize: none; }
</style>

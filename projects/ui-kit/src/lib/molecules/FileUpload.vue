<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';

defineOptions({ inheritAttrs: false });

export interface RejectedFile {
  file: File;
  reason: 'type' | 'size' | 'count';
}

const props = withDefaults(
  defineProps<{
    modelValue?: File[];
    /** Same format as the native attribute: ".pdf,image/*". */
    accept?: string;
    multiple?: boolean;
    /** Largest size of one file, in bytes. */
    maxSize?: number;
    maxFiles?: number;
    label?: string;
    hint?: string;
    disabled?: boolean;
    error?: string;
    removeLabel?: (name: string) => string;
    rejectedText?: (rejected: RejectedFile) => string;
    locale?: string;
  }>(),
  {
    modelValue: () => [],
    multiple: false,
    label: 'Choose a file or drop it here',
    disabled: false,
    removeLabel: (name: string) => `Remove ${name}`,
    rejectedText: ({ file, reason }: RejectedFile) =>
      ({
        type: `${file.name} is not an accepted type.`,
        size: `${file.name} is too large.`,
        count: `${file.name} was not added, because there are too many files.`,
      })[reason],
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', files: File[]): void;
  (e: 'reject', rejected: RejectedFile[]): void;
}>();

const { control, errorId, invalid } = useField(props);

const input = useTemplateRef<HTMLInputElement>('input');
const dragging = ref(false);
const rejected = ref<RejectedFile[]>([]);

const limit = computed(() => (props.multiple ? (props.maxFiles ?? Infinity) : 1));

function isAccepted(file: File) {
  if (!props.accept) return true;
  return props.accept.split(',').some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function add(files: Iterable<File>) {
  if (props.disabled) return;
  // A single file replaces the one before it.
  const next = props.multiple ? [...props.modelValue] : [];
  rejected.value = [];

  for (const file of files) {
    if (!isAccepted(file)) rejected.value.push({ file, reason: 'type' });
    else if (props.maxSize !== undefined && file.size > props.maxSize) rejected.value.push({ file, reason: 'size' });
    else if (next.length >= limit.value) rejected.value.push({ file, reason: 'count' });
    else next.push(file);
  }

  if (rejected.value.length) emit('reject', rejected.value);
  const changed = next.length !== props.modelValue.length || next.some((file, i) => file !== props.modelValue[i]);
  if (changed && next.length) emit('update:modelValue', next);
}

function onChange() {
  add(input.value?.files ?? []);
  // Lets the same file be chosen again after it was removed.
  if (input.value) input.value.value = '';
}

function onDrop(event: DragEvent) {
  dragging.value = false;
  add(event.dataTransfer?.files ?? []);
}

function remove(index: number) {
  emit('update:modelValue', props.modelValue.filter((_, i) => i !== index));
  input.value?.focus();
}

function formatSize(bytes: number) {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];
  const power = Math.min(Math.floor(Math.log10(Math.max(bytes, 1)) / 3), units.length - 1);
  return new Intl.NumberFormat(props.locale, {
    style: 'unit',
    unit: units[power],
    unitDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(bytes / 1000 ** power);
}
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <!-- Dropping is a mouse shortcut. The input inside works with the keyboard. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <label
      class="cu-file-upload"
      :class="{
        'cu-file-upload--dragging': dragging,
        'cu-file-upload--error': invalid,
        'cu-file-upload--disabled': disabled,
      }"
      @dragover.prevent="dragging = !disabled"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
    >
      <!-- Covers the whole box invisibly, so it is the click, focus and drop target. -->
      <input
        ref="input"
        v-bind="control($attrs)"
        class="cu-file-upload__input"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        @change="onChange"
      />
      <Icon name="upload" size="lg" />
      <span class="cu-file-upload__label">{{ label }}</span>
      <span v-if="hint" class="cu-file-upload__hint">{{ hint }}</span>
    </label>

    <ul v-if="modelValue.length" class="cu-file-upload__files">
      <li v-for="(file, i) in modelValue" :key="`${file.name}-${file.lastModified}-${i}`" class="cu-file-upload__file">
        <Icon name="file" />
        <span class="cu-file-upload__name">{{ file.name }}</span>
        <span class="cu-file-upload__hint">{{ formatSize(file.size) }}</span>
        <button
          type="button"
          class="cu-control__button"
          :aria-label="removeLabel(file.name)"
          :disabled="disabled"
          @click="remove(i)"
        >
          <Icon name="close" size="sm" />
        </button>
      </li>
    </ul>

    <div role="status">
      <span v-for="(item, i) in rejected" :key="i" class="cu-control-error cu-file-upload__rejected">
        {{ rejectedText(item) }}
      </span>
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-file-upload {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-5);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  text-align: center;

  &:hover,
  &--dragging { border-color: var(--color-primary); background: var(--color-primary-light); }
  &:focus-within { @include focus-ring; border-color: var(--color-primary); }
  &--error { border-color: var(--color-danger); }
  &--disabled { opacity: 0.5; pointer-events: none; }
}

.cu-file-upload__input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.cu-file-upload__label { font-weight: var(--font-weight-medium); }
.cu-file-upload__hint { color: var(--color-text-muted); font-size: var(--font-size-xs); }

.cu-file-upload__files { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }

.cu-file-upload__file {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.cu-file-upload__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cu-file-upload__rejected { display: block; }
</style>

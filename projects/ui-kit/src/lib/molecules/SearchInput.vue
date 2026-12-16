<script setup lang="ts">
import Input from '../atoms/Input.vue';
import { controlAttrs, rootAttrs } from '../internal/attrs';

defineOptions({ inheritAttrs: false });

withDefaults(defineProps<{ modelValue?: string; placeholder?: string }>(), {
  modelValue: '',
  placeholder: 'Search…',
});
defineEmits<{ (e: 'update:modelValue', value: string): void }>();
</script>

<template>
  <div class="cu-search" v-bind="rootAttrs($attrs)">
    <span class="cu-search__icon" aria-hidden="true">⌕</span>
    <Input
      v-bind="controlAttrs($attrs)"
      class="cu-search__input"
      :placeholder="placeholder"
      :model-value="modelValue"
      @update:model-value="(v) => $emit('update:modelValue', v)"
    />
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-search {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
  background: var(--color-bg);
  max-width: 320px;

  &:focus-within {
    border-color: var(--color-primary);
    @include focus-ring;
  }
}

.cu-search__icon { color: var(--color-text-muted); }

.cu-search__input {
  flex: 1;
  min-width: 0;

  // The pill around it draws the border, padding and background.
  :deep(.cu-input) {
    border: none;
    padding: 0;
    background: transparent;
  }
}
</style>

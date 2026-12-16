<script setup lang="ts">
import { useId } from 'vue';
import Input from '../atoms/Input.vue';
import { controlAttrs, joinIds, rootAttrs } from '../internal/attrs';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    required?: boolean;
    hint?: string;
    error?: string;
    type?: string;
  }>(),
  { modelValue: '', required: false, type: 'text' }
);

defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const fallbackId = useId();
const hintId = useId();
</script>

<template>
  <div class="cu-form-field" v-bind="rootAttrs($attrs)">
    <label class="cu-form-field__label" :for="($attrs.id as string) || fallbackId">
      {{ label }}
      <span v-if="required" class="cu-form-field__required" aria-hidden="true">*</span>
    </label>
    <Input
      :aria-required="required || undefined"
      v-bind="controlAttrs($attrs)"
      :id="($attrs.id as string) || fallbackId"
      :type="type"
      :model-value="modelValue"
      :error="error"
      :aria-describedby="joinIds($attrs['aria-describedby'], hint && !error && hintId)"
      @update:model-value="(v) => $emit('update:modelValue', v)"
    />
    <span v-if="hint && !error" :id="hintId" class="cu-form-field__hint">{{ hint }}</span>
  </div>
</template>

<style scoped lang="scss">
.cu-form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  max-width: 360px;
}

.cu-form-field__label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text);
}

.cu-form-field__required { color: var(--color-danger); }

.cu-form-field__hint {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
</style>

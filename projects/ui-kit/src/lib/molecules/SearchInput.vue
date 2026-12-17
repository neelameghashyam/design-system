<script setup lang="ts">
import { useTemplateRef } from 'vue';
import Icon from '../atoms/Icon.vue';
import Input from '../atoms/Input.vue';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    size?: Size;
    loading?: boolean;
    /** Shows a button that empties the field. */
    clearable?: boolean;
    clearLabel?: string;
  }>(),
  {
    modelValue: '',
    size: 'md',
    loading: false,
    clearable: false,
  }
);

const text = useText(props, { placeholder: 'search', clearLabel: 'clearSearch' });
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const input = useTemplateRef<InstanceType<typeof Input>>('input');

function clear() {
  emit('update:modelValue', '');
  input.value?.focus();
}

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <Input
    ref="input"
    class="cu-search"
    icon="search"
    :size="size"
    :loading="loading"
    :placeholder="text.placeholder"
    :model-value="modelValue"
    @update:model-value="(v) => $emit('update:modelValue', v)"
  >
    <template v-if="clearable && modelValue" #suffix>
      <button type="button" class="cu-control__button" :aria-label="text.clearLabel" @click="clear">
        <Icon name="close" size="sm" />
      </button>
    </template>
  </Input>
</template>

<style lang="scss">
.cu-search {
  max-width: 20rem;

  .cu-control { border-radius: var(--radius-pill); }
}
</style>

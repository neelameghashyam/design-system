<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue';
import Icon from '../atoms/Icon.vue';
import Input from '../atoms/Input.vue';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    size?: Size;
    disabled?: boolean;
    error?: string;
    showLabel?: string;
    hideLabel?: string;
  }>(),
  { modelValue: '', size: 'md', disabled: false }
);

const text = useText(props, { showLabel: 'showPassword', hideLabel: 'hidePassword' });

defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const visible = ref(false);
const input = useTemplateRef<InstanceType<typeof Input>>('input');

/** Changing the type of an input moves its cursor, so put it back. */
async function toggle() {
  const element = input.value?.input;
  const { selectionStart = null, selectionEnd = null } = element ?? {};
  visible.value = !visible.value;
  await nextTick();
  element?.setSelectionRange(selectionStart, selectionEnd);
}
</script>

<template>
  <Input
    ref="input"
    :type="visible ? 'text' : 'password'"
    autocapitalize="off"
    spellcheck="false"
    :size="size"
    :disabled="disabled"
    :error="error"
    :model-value="modelValue"
    @update:model-value="(v) => $emit('update:modelValue', v)"
  >
    <template #suffix>
      <button
        type="button"
        class="cu-control__button"
        :aria-label="visible ? text.hideLabel : text.showLabel"
        :disabled="disabled"
        @click="toggle"
      >
        <Icon :name="visible ? 'eye-off' : 'eye'" />
      </button>
    </template>
  </Input>
</template>

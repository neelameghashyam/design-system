<script setup lang="ts">
import { PinInputInput, PinInputRoot } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    length?: number;
    /** `number` accepts digits only and opens the number keyboard on phones. */
    type?: 'number' | 'text';
    mask?: boolean;
    size?: Size;
    disabled?: boolean;
    error?: string;
    /** Names each box for screen readers. */
    boxLabel?: (position: number, length: number) => string;
  }>(),
  {
    modelValue: '',
    length: 6,
    type: 'number',
    mask: false,
    size: 'md',
    disabled: false,
  }
);

const text = useText(props, { boxLabel: 'pinCharacter' });

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'complete', value: string): void;
}>();

const { group, name, errorId, invalid } = useField(props, { isolate: true });

// Kept per box, because a joined string can't tell which box is empty.
const boxes = ref<string[]>([...props.modelValue]);

watch(
  () => props.modelValue,
  (value) => {
    if (value !== boxes.value.join('')) boxes.value = [...value];
  }
);

// Reka UI works with numbers when only digits are allowed.
const boxValues = computed(() =>
  props.type === 'number' ? boxes.value.map((value) => (value === '' ? undefined : Number(value))) : boxes.value
);

function update(values: (string | number | undefined)[]) {
  boxes.value = Array.from(values, (value) => (value === undefined ? '' : String(value)));
  emit('update:modelValue', boxes.value.join(''));
}
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <PinInputRoot
      class="cu-pin-input"
      role="group"
      v-bind="{ ...group($attrs), name: undefined }"
      :name="($attrs.name as string) ?? name"
      :model-value="boxValues as string[]"
      :type="type as 'text'"
      :mask="mask"
      otp
      :disabled="disabled"
      @update:model-value="(values) => update(values as string[])"
      @complete="(values) => $emit('complete', (values as string[]).join(''))"
    >
      <PinInputInput
        v-for="position in length"
        :key="position"
        class="cu-control cu-pin-input__box"
        :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
        :index="position - 1"
        :inputmode="type === 'number' ? 'numeric' : 'text'"
        :aria-label="text.boxLabel(position, length)"
        :aria-invalid="invalid || undefined"
      />
    </PinInputRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-pin-input { display: flex; gap: var(--space-2); direction: ltr; }

.cu-pin-input__box.cu-control {
  width: var(--control-height-md);
  padding: 0;
  outline: none;
  font-weight: var(--font-weight-medium);
  text-align: center;

  &.cu-control--sm { width: var(--control-height-sm); }
  &.cu-control--lg { width: var(--control-height-lg); }
}
</style>

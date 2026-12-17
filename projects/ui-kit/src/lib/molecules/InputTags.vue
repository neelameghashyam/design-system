<script setup lang="ts">
import { TagsInputInput, TagsInputItem, TagsInputItemDelete, TagsInputItemText, TagsInputRoot } from 'reka-ui';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';
import { useText } from '../internal/messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string[];
    placeholder?: string;
    /** Most tags allowed. Unlimited by default. */
    max?: number;
    /** A character that adds the tag, as well as Enter. */
    separator?: string;
    size?: Size;
    disabled?: boolean;
    error?: string;
    removeLabel?: (tag: string) => string;
  }>(),
  {
    modelValue: () => [],
    separator: ',',
    size: 'md',
    disabled: false,
  }
);

const text = useText(props, { removeLabel: 'remove' });

defineEmits<{ (e: 'update:modelValue', value: string[]): void }>();

const { control, name, errorId, invalid } = useField(props);
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <TagsInputRoot
      class="cu-control cu-control--tags"
      :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
      :model-value="modelValue"
      :name="($attrs.name as string) ?? name"
      :max="max"
      :delimiter="separator"
      :disabled="disabled"
      add-on-paste
      add-on-blur
      @update:model-value="(tags) => $emit('update:modelValue', tags as string[])"
    >
      <TagsInputItem v-for="tag in modelValue" :key="tag" class="cu-tag" :value="tag">
        <TagsInputItemText />
        <TagsInputItemDelete class="cu-tag__remove" :aria-label="text.removeLabel(tag)" :aria-labelledby="undefined">
          <Icon name="close" size="sm" />
        </TagsInputItemDelete>
      </TagsInputItem>
      <TagsInputInput
        class="cu-control__native"
        v-bind="{ ...control($attrs), name: undefined }"
        :placeholder="modelValue.length ? undefined : placeholder"
      />
    </TagsInputRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<script setup lang="ts" generic="T extends OptionValue = string, M extends boolean = false">
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectViewport,
} from 'reka-ui';
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import { flatten, toGroups, type OptionItem, type Options, type OptionValue } from '../internal/options';
import type { IconSource, Size } from '../internal/types';
import { useMessages, useText } from '../internal/messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** One value, or an array with `multiple`. */
    modelValue?: (M extends true ? T[] : T) | null;
    items: Options<T>;
    multiple?: M & boolean;
    placeholder?: string;
    size?: Size;
    icon?: IconSource;
    disabled?: boolean;
    error?: string;
  }>(),
  { size: 'md', disabled: false }
);

const messages = useMessages();
const text = useText(props, { placeholder: 'select' });

defineEmits<{ (e: 'update:modelValue', value: M extends true ? T[] : T): void }>();
defineSlots<{
  /** Content of one option. */
  item?: (props: { item: OptionItem<T> }) => unknown;
  /** The chosen options, shown while closed. */
  value?: (props: { selected: OptionItem<T>[] }) => unknown;
  empty?: () => unknown;
}>();

const { control, name, required, errorId, invalid } = useField(props);

const groups = computed(() => toGroups(props.items));
const selected = computed(() => {
  const values = [props.modelValue ?? []].flat() as T[];
  return flatten(props.items).filter((item) => values.includes(item.value));
});
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <SelectRoot
      :model-value="(modelValue as T)"
      :multiple="multiple"
      :name="($attrs.name as string) ?? name"
      :disabled="disabled"
      :required="required"
      @update:model-value="(value) => $emit('update:modelValue', value as never)"
    >
      <SelectTrigger
        class="cu-control cu-select"
        :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
        v-bind="{ ...control($attrs), name: undefined }"
      >
        <Icon v-if="icon" class="cu-input__icon" :name="icon" />
        <span class="cu-select__value" :class="{ 'cu-select__value--empty': !selected.length }">
          <slot v-if="selected.length" name="value" :selected="selected">
            {{ selected.map((item) => item.label).join(', ') }}
          </slot>
          <template v-else>{{ text.placeholder }}</template>
        </span>
        <Icon class="cu-input__icon" name="chevron-down" />
      </SelectTrigger>

      <SelectPortal>
        <SelectContent class="cu-menu cu-menu--match-trigger" position="popper" :side-offset="4">
          <SelectViewport>
            <SelectGroup v-for="(itemGroup, i) in groups" :key="i">
              <SelectLabel v-if="itemGroup.label" class="cu-menu__label">{{ itemGroup.label }}</SelectLabel>
              <SelectItem
                v-for="item in itemGroup.items"
                :key="item.value"
                class="cu-menu__item"
                :value="item.value"
                :disabled="item.disabled"
                :text-value="item.label"
              >
                <span class="cu-menu__check">
                  <SelectItemIndicator><Icon name="check" size="sm" /></SelectItemIndicator>
                </span>
                <span class="cu-menu__text">
                  <slot name="item" :item="item">
                    <Icon v-if="item.icon" class="cu-menu__icon" :name="item.icon" />
                    <SelectItemText>{{ item.label }}</SelectItemText>
                    <span v-if="item.description" class="cu-menu__description">{{ item.description }}</span>
                  </slot>
                </span>
              </SelectItem>
            </SelectGroup>
            <div v-if="!items.length" class="cu-menu__empty"><slot name="empty">{{ messages.noOptions }}</slot></div>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-select { cursor: pointer; }

.cu-select__value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &--empty { color: var(--color-text-muted); }
}

.cu-menu__icon { vertical-align: -4px; margin-inline-end: var(--space-2); }
</style>

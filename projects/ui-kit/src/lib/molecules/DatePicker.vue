<script setup lang="ts" generic="R extends boolean = false">
import type { DateValue } from '@internationalized/date';
import {
  DateFieldInput,
  DateFieldRoot,
  PopoverAnchor,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';
import { computed, ref } from 'vue';
import Icon from '../atoms/Icon.vue';
import { rootAttrs } from '../internal/attrs';
import { fromIso, toIso, type DateRange } from '../internal/dates';
import { useField } from '../internal/field';
import type { Size } from '../internal/types';
import Calendar from './Calendar.vue';
import { useLocale, useText } from '../internal/messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** An ISO date such as "2026-01-31", or `{ start, end }` with `range`. */
    modelValue?: (R extends true ? DateRange : string) | null;
    range?: R & boolean;
    min?: string;
    max?: string;
    isDisabled?: (date: string) => boolean;
    locale?: string;
    size?: Size;
    disabled?: boolean;
    error?: string;
    openLabel?: string;
    startLabel?: string;
    endLabel?: string;
  }>(),
  {
    size: 'md',
    disabled: false,
  }
);

const text = useText(props, { openLabel: 'openCalendar', startLabel: 'startDate', endLabel: 'endDate' });
const locale = useLocale(props);

const emit = defineEmits<{ (e: 'update:modelValue', value: R extends true ? DateRange : string | null): void }>();

const { group, control, name, errorId, invalid } = useField(props, { isolate: true });
const open = ref(false);

/** One typed date, or two for a range. */
const fields = computed(() => {
  if (!props.range) return [{ key: 'date' as const, label: undefined, value: props.modelValue as string | null }];
  const range = props.modelValue as DateRange | null | undefined;
  return [
    { key: 'start' as const, label: text.startLabel, value: range?.start ?? null },
    { key: 'end' as const, label: text.endLabel, value: range?.end ?? null },
  ];
});

function type(key: 'date' | 'start' | 'end', date: DateValue | undefined) {
  if (key === 'date') return emit('update:modelValue', toIso(date) as never);
  const range = (props.modelValue as DateRange | null) ?? { start: null, end: null };
  emit('update:modelValue', { ...range, [key]: toIso(date) } as never);
}

function pick(value: unknown) {
  emit('update:modelValue', value as never);
  open.value = false;
}
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <PopoverRoot v-model:open="open">
      <PopoverAnchor as-child>
        <div
          role="group"
          class="cu-control cu-date-picker"
          :class="[`cu-control--${size}`, { 'cu-control--error': invalid, 'cu-control--disabled': disabled }]"
          v-bind="{ ...group($attrs), id: control($attrs).id, name: undefined }"
        >
          <template v-for="(field, i) in fields" :key="field.key">
            <span v-if="i" aria-hidden="true">–</span>
            <DateFieldRoot
              v-slot="{ segments }"
              class="cu-date-picker__field"
              granularity="day"
              :model-value="fromIso(field.value)"
              :min-value="fromIso(min)"
              :max-value="fromIso(max)"
              :is-date-unavailable="isDisabled && ((date: DateValue) => isDisabled!(date.toString()))"
              :locale="locale"
              :disabled="disabled"
              :aria-label="field.label"
              @update:model-value="(date) => type(field.key, date)"
            >
              <template v-for="(segment, s) in segments" :key="s">
                <span v-if="segment.part === 'literal'" aria-hidden="true">{{ segment.value }}</span>
                <DateFieldInput v-else class="cu-date-picker__segment" :part="segment.part">
                  {{ segment.value }}
                </DateFieldInput>
              </template>
            </DateFieldRoot>
            <input
              v-if="$attrs.name ?? name"
              type="hidden"
              :name="`${$attrs.name ?? name}${range ? `-${field.key}` : ''}`"
              :value="field.value ?? ''"
              :disabled="disabled"
            />
          </template>
          <PopoverTrigger class="cu-control__button cu-date-picker__open" :aria-label="text.openLabel" :disabled="disabled">
            <Icon name="calendar" />
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverPortal>
        <PopoverContent class="cu-menu cu-date-picker__panel" align="end" :side-offset="4" :aria-label="text.openLabel">
          <Calendar
            :model-value="modelValue"
            :range="range"
            :min="min"
            :max="max"
            :is-disabled="isDisabled"
            :locale="locale"
            @update:model-value="pick"
          />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-date-picker__field { display: inline-flex; align-items: center; }

.cu-date-picker__segment {
  padding: 0 2px;
  border-radius: var(--radius-sm);
  outline: none;

  &[data-placeholder] { color: var(--color-text-muted); }

  &:focus {
    background: var(--color-primary);
    color: var(--color-on-solid);
  }
}

.cu-date-picker__open { margin-inline-start: auto; }
.cu-date-picker__panel { max-height: none; padding: var(--space-3); }
</style>

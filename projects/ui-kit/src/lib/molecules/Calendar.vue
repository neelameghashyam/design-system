<script setup lang="ts" generic="R extends boolean = false">
import type { DateValue } from '@internationalized/date';
import {
  CalendarRoot,
  CalendarHeader,
  CalendarHeading,
  CalendarPrev,
  CalendarNext,
  CalendarGrid,
  CalendarGridHead,
  CalendarGridBody,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarCell,
  CalendarCellTrigger,
  RangeCalendarRoot,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarPrev,
  RangeCalendarNext,
  RangeCalendarGrid,
  RangeCalendarGridHead,
  RangeCalendarGridBody,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarCell,
  RangeCalendarCellTrigger,
} from 'reka-ui';
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import { fromIso, toIso, type DateRange } from '../internal/dates';
import { useLocale, useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    /** An ISO date such as "2026-01-31", or `{ start, end }` with `range`. */
    modelValue?: (R extends true ? DateRange : string) | null;
    range?: R & boolean;
    min?: string;
    max?: string;
    /** Days that can't be chosen. */
    isDisabled?: (date: string) => boolean;
    /** Sets the language and the first day of the week, for example "de-DE". */
    locale?: string;
    months?: number;
    disabled?: boolean;
    label?: string;
    previousLabel?: string;
    nextLabel?: string;
  }>(),
  {
    months: 1,
    disabled: false,
  }
);

const text = useText(props, { label: 'chooseDate', previousLabel: 'previousMonth', nextLabel: 'nextMonth' });
const locale = useLocale(props);

const emit = defineEmits<{ (e: 'update:modelValue', value: R extends true ? DateRange : string | null): void }>();

// Reka UI has two sets of parts with the same API.
const single = {
  Root: CalendarRoot,
  Header: CalendarHeader,
  Heading: CalendarHeading,
  Prev: CalendarPrev,
  Next: CalendarNext,
  Grid: CalendarGrid,
  Head: CalendarGridHead,
  Body: CalendarGridBody,
  Row: CalendarGridRow,
  HeadCell: CalendarHeadCell,
  Cell: CalendarCell,
  Trigger: CalendarCellTrigger,
};
const ranged = {
  Root: RangeCalendarRoot,
  Header: RangeCalendarHeader,
  Heading: RangeCalendarHeading,
  Prev: RangeCalendarPrev,
  Next: RangeCalendarNext,
  Grid: RangeCalendarGrid,
  Head: RangeCalendarGridHead,
  Body: RangeCalendarGridBody,
  Row: RangeCalendarGridRow,
  HeadCell: RangeCalendarHeadCell,
  Cell: RangeCalendarCell,
  Trigger: RangeCalendarCellTrigger,
} as unknown as typeof single;
const parts = computed(() => (props.range ? ranged : single));

const value = computed(() => {
  if (!props.range) return fromIso(props.modelValue as string | null);
  const range = props.modelValue as DateRange | null | undefined;
  return { start: fromIso(range?.start), end: fromIso(range?.end) };
});

function update(next: unknown) {
  if (!props.range) return emit('update:modelValue', toIso(next as DateValue) as never);
  const { start, end } = next as { start?: DateValue; end?: DateValue };
  // Wait for both days, so apps never see half a range.
  if (start && end) emit('update:modelValue', { start: toIso(start), end: toIso(end) } as never);
}
</script>

<template>
  <component
    :is="parts.Root"
    v-slot="{ weekDays, grid }"
    class="cu-calendar"
    :class="range ? 'cu-calendar--range' : 'cu-calendar--single'"
    :model-value="(value as DateValue)"
    :min-value="fromIso(min)"
    :max-value="fromIso(max)"
    :is-date-disabled="isDisabled && ((date: DateValue) => isDisabled!(date.toString()))"
    :locale="locale"
    :number-of-months="months"
    :disabled="disabled"
    :calendar-label="text.label"
    fixed-weeks
    @update:model-value="update"
  >
    <component :is="parts.Header" class="cu-calendar__header">
      <component :is="parts.Prev" class="cu-control__button" :aria-label="text.previousLabel">
        <Icon class="cu-icon--flip" name="chevron-left" />
      </component>
      <component :is="parts.Heading" class="cu-calendar__heading" />
      <component :is="parts.Next" class="cu-control__button" :aria-label="text.nextLabel">
        <Icon class="cu-icon--flip" name="chevron-right" />
      </component>
    </component>
    <div class="cu-calendar__months">
      <component :is="parts.Grid" v-for="month in grid" :key="month.value.toString()" class="cu-calendar__grid">
        <component :is="parts.Head">
          <component :is="parts.Row">
            <component :is="parts.HeadCell" v-for="(day, i) in weekDays" :key="i" class="cu-calendar__weekday">
              {{ day }}
            </component>
          </component>
        </component>
        <component :is="parts.Body">
          <component :is="parts.Row" v-for="(week, i) in month.rows" :key="i">
            <component :is="parts.Cell" v-for="day in week" :key="day.toString()" :date="day" class="cu-calendar__cell">
              <component :is="parts.Trigger" :day="day" :month="month.value" class="cu-calendar__day" />
            </component>
          </component>
        </component>
      </component>
    </div>
  </component>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-calendar {
  display: inline-block;
  color: var(--color-text);
  font-size: var(--font-size-sm);
}

.cu-calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.cu-calendar__heading { font-weight: var(--font-weight-medium); }
.cu-calendar__months { display: flex; flex-wrap: wrap; gap: var(--space-5); }
.cu-calendar__grid { border-collapse: collapse; }

.cu-calendar__weekday {
  width: 2.25rem;
  height: 1.75rem;
  padding: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: normal;
}

.cu-calendar__cell { padding: 1px 0; }

.cu-calendar__day {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--radius-md);
  outline: none;
  cursor: pointer;

  &:hover { background: var(--color-surface); }
  &[data-today] { font-weight: var(--font-weight-bold); text-decoration: underline; text-underline-offset: 3px; }
  &[data-outside-view] { visibility: hidden; }

  .cu-calendar--range &:is([data-selected], [data-highlighted]) {
    border-radius: 0;
    background: var(--color-primary-light);
    color: var(--color-primary-dark);
  }

  .cu-calendar--single &[data-selected],
  .cu-calendar--range &:is([data-selection-start], [data-selection-end]) {
    border-radius: var(--radius-md);
    background: var(--color-primary);
    color: var(--color-on-solid);
  }

  &[data-disabled],
  &[data-unavailable] { opacity: 0.4; cursor: not-allowed; }

  &:focus-visible { @include focus-ring; outline: 1px solid var(--color-primary); }
}
</style>

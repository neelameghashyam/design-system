import { parseDate, type DateValue } from '@internationalized/date';
import { warn } from './warn';

/** First and last day, as ISO strings. */
export interface DateRange {
  start: string | null;
  end: string | null;
}

/**
 * Apps use ISO strings such as "2026-01-31": a day with no time or time zone,
 * so it can't move to the day before when it is stored or sent.
 */
export function fromIso(value: string | null | undefined): DateValue | undefined {
  if (!value) return undefined;
  try {
    return parseDate(value);
  } catch {
    warn('Date', `"${value}" is not a date. Use the format YYYY-MM-DD.`);
    return undefined;
  }
}

export const toIso = (value: DateValue | null | undefined) => value?.toString() ?? null;

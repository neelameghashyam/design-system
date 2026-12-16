import type { IconSource } from './types';

export type OptionValue = string | number;

export interface OptionItem<T extends OptionValue = string> {
  label: string;
  value: T;
  description?: string;
  icon?: IconSource;
  disabled?: boolean;
}

export interface OptionGroup<T extends OptionValue = string> {
  label: string;
  items: OptionItem<T>[];
}

export type Options<T extends OptionValue = string> = (OptionItem<T> | OptionGroup<T>)[];

/** Puts loose items into unlabelled groups, so lists only handle one shape. */
export function toGroups<T extends OptionValue>(options: Options<T>) {
  const groups: { label?: string; items: OptionItem<T>[] }[] = [];
  for (const option of options) {
    if ('items' in option) groups.push(option);
    else if (groups.length && groups[groups.length - 1].label === undefined) groups[groups.length - 1].items.push(option);
    else groups.push({ items: [option] });
  }
  return groups;
}

export function flatten<T extends OptionValue>(options: Options<T>): OptionItem<T>[] {
  return options.flatMap((option) => ('items' in option ? option.items : [option]));
}

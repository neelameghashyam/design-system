import type { IconSource, LinkTarget } from './types';

export interface MenuItem {
  label: string;
  icon?: IconSource;
  description?: string;
  /** Keys to show, such as `['Ctrl', 'S']`. Listening for them is up to the app. */
  shortcut?: string[];
  disabled?: boolean;
  /** For actions that delete something. */
  danger?: boolean;
  /** Makes the item a link. */
  to?: LinkTarget;
  href?: string;
  external?: boolean;
  /** Set to true or false to show a checkbox. The menu stays open when it changes. */
  checked?: boolean;
  /** Opens a submenu. */
  children?: MenuItems;
  /** Runs when chosen. Checkbox items get their new state. */
  onSelect?: (checked: boolean) => void;
}

export interface MenuGroup {
  label?: string;
  items: MenuItem[];
}

export type MenuItems = (MenuItem | MenuGroup)[];

/** Puts loose items into groups of their own, so menus only handle one shape. */
export function toMenuGroups(items: MenuItems): MenuGroup[] {
  const groups: MenuGroup[] = [];
  let loose: MenuGroup | undefined;
  for (const item of items) {
    if ('items' in item) {
      groups.push(item);
      loose = undefined;
    } else if (loose) {
      loose.items.push(item);
    } else {
      groups.push((loose = { items: [item] }));
    }
  }
  return groups;
}

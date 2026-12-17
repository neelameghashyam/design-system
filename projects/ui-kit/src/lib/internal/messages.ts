import { computed, inject, type ComputedRef, type InjectionKey } from 'vue';

/**
 * Every text the kit shows or reads out by itself. Apps translate them all at once
 * with `createCoreUi({ messages })`, and a component's own prop still wins.
 */
export interface CoreUiMessages {
  // Shared
  close: string;
  loading: string;
  search: string;
  noResults: string;
  remove: (name: string) => string;
  menu: string;
  skipToContent: string;
  // Atoms
  opensInNewTab: string;
  // Molecules
  moreAvatars: (count: number) => string;
  breadcrumb: string;
  showHiddenPages: string;
  chooseDate: string;
  previousMonth: string;
  nextMonth: string;
  loadOptionsFailed: string;
  showOptions: string;
  addOption: (search: string) => string;
  cancel: string;
  confirm: string;
  openCalendar: string;
  startDate: string;
  endDate: string;
  chooseFile: string;
  fileRejected: (rejected: { file: File; reason: 'type' | 'size' | 'count' }) => string;
  increase: string;
  decrease: string;
  showPassword: string;
  hidePassword: string;
  pages: string;
  previousPage: string;
  nextPage: string;
  page: (page: number) => string;
  pinCharacter: (position: number, length: number) => string;
  /** A star of Rating. */
  stars: (count: number) => string;
  /** A read-only Rating. */
  rated: (value: number, max: number) => string;
  clearSearch: string;
  select: string;
  noOptions: string;
  progress: string;
  stepCompleted: string;
  stepNeedsAttention: string;
  // Organisms
  commandsTitle: string;
  recent: string;
  loadResultsFailed: string;
  selectAllRows: string;
  selectRow: (row: string) => string;
  rowDetails: (row: string) => string;
  actions: string;
  loadingRows: string;
  noData: string;
  mainNavigation: string;
  navigation: string;
  showOnlyIcons: string;
  notifications: string;
}

/** The kit's English texts, the default. Spread them to change only a few. */
export const defaultMessages: CoreUiMessages = {
  close: 'Close',
  loading: 'Loading',
  search: 'Search…',
  noResults: 'No results',
  remove: (name) => `Remove ${name}`,
  menu: 'Menu',
  skipToContent: 'Skip to content',
  opensInNewTab: '(opens in a new tab)',
  moreAvatars: (count) => `${count} more`,
  breadcrumb: 'Breadcrumb',
  showHiddenPages: 'Show hidden pages',
  chooseDate: 'Choose a date',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  loadOptionsFailed: 'Could not load options',
  showOptions: 'Show options',
  addOption: (search) => `Add “${search}”`,
  cancel: 'Cancel',
  confirm: 'Confirm',
  openCalendar: 'Open calendar',
  startDate: 'Start date',
  endDate: 'End date',
  chooseFile: 'Choose a file or drop it here',
  fileRejected: ({ file, reason }) =>
    ({
      type: `${file.name} is not an accepted type.`,
      size: `${file.name} is too large.`,
      count: `${file.name} was not added, because there are too many files.`,
    })[reason],
  increase: 'Increase',
  decrease: 'Decrease',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  pages: 'Pages',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (page) => `Page ${page}`,
  pinCharacter: (position, length) => `Character ${position} of ${length}`,
  stars: (count) => (count === 1 ? '1 star' : `${count} stars`),
  rated: (value, max) => `Rated ${value} out of ${max}`,
  clearSearch: 'Clear search',
  select: 'Select…',
  noOptions: 'No options',
  progress: 'Progress',
  stepCompleted: 'Completed',
  stepNeedsAttention: 'Needs attention',
  commandsTitle: 'Search and commands',
  recent: 'Recent',
  loadResultsFailed: 'Could not load results',
  selectAllRows: 'Select all rows',
  selectRow: (row) => `Select ${row}`,
  rowDetails: (row) => `Details of ${row}`,
  actions: 'Actions',
  loadingRows: 'Loading…',
  noData: 'No data to display',
  mainNavigation: 'Main',
  navigation: 'Navigation',
  showOnlyIcons: 'Show only icons',
  notifications: 'Notifications (F8)',
};

/** What `createCoreUi` provides. Pass a reactive object to change it while the app runs. */
export interface CoreUiSettings {
  /** BCP 47 language tag, such as `de-DE`, for dates and numbers. Default: `en`. */
  locale?: string;
  /** Translations. Leave out a text to keep its English default. */
  messages?: Partial<CoreUiMessages>;
}

export const SETTINGS: InjectionKey<CoreUiSettings> = Symbol('core-ui-settings');

/** The app's texts, merged over the English defaults. */
export function useMessages(): ComputedRef<CoreUiMessages> {
  const settings = inject(SETTINGS, null);
  return computed(() => ({ ...defaultMessages, ...settings?.messages }));
}

/** The app's locale, unless the component's `locale` prop names one. */
export function useLocale(props: { locale?: string }): ComputedRef<string> {
  const settings = inject(SETTINGS, null);
  return computed(() => props.locale ?? settings?.locale ?? 'en');
}

/** Each prop has the type of its message, so a translation can replace either. */
type Texts<M> = { [K in keyof M]: CoreUiMessages[M[K] & keyof CoreUiMessages] };

/**
 * A component's texts: each prop when the app sets it, otherwise the app's message.
 * `useText(props, { closeLabel: 'close' })` gives `text.closeLabel`.
 */
export function useText<const M extends Record<string, keyof CoreUiMessages>>(props: object, map: M): Texts<M> {
  const messages = useMessages();
  const values = props as Record<string, unknown>;
  const text = {} as Texts<M>;
  for (const [prop, key] of Object.entries(map)) {
    Object.defineProperty(text, prop, {
      enumerable: true,
      get: () => values[prop] ?? messages.value[key],
    });
  }
  return text;
}

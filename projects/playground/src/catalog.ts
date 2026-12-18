/** Every component of the kit, by layer, with what it is for. */
export interface CatalogEntry {
  name: string;
  description: string;
}

export interface Layer {
  id: 'atoms' | 'molecules' | 'organisms' | 'templates';
  title: string;
  summary: string;
  entries: CatalogEntry[];
}

export const STORYBOOK = 'https://neelameghashyam.github.io/design-system/';
export const REPOSITORY = 'https://github.com/neelameghashyam/design-system';

const kebab = (text: string) => text.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** The id of a card, and the end of its address: `/atoms#button`. */
export const anchor = (name: string) => kebab(name);

/** The component's page in Storybook, whose ids lowercase the title without splitting words. */
export const docsUrl = (layer: Layer['id'], name: string) => `${STORYBOOK}?path=/docs/${layer}-${name.toLowerCase()}--docs`;

export const layers: Layer[] = [
  {
    id: 'atoms',
    title: 'Atoms',
    summary: 'The smallest parts, which do one thing each.',
    entries: [
      { name: 'Avatar', description: 'A picture of a person, or their initials when there is none.' },
      { name: 'Badge', description: 'A short label for a status or a category.' },
      { name: 'Button', description: 'Starts an action. Comes in seven looks and three sizes.' },
      { name: 'Card', description: 'A framed group of content, with an optional title.' },
      { name: 'Checkbox', description: 'Turns one option on or off, or shows that some are.' },
      { name: 'Chip', description: 'A small count or dot on top of something else.' },
      { name: 'Container', description: 'Keeps content to a readable width, centred.' },
      { name: 'Divider', description: 'A line between parts, optionally with a word on it.' },
      { name: 'Icon', description: 'One of the built-in icons, or any Vue component.' },
      { name: 'Input', description: 'A single line of text, with optional icons.' },
      { name: 'Kbd', description: 'A keyboard shortcut, written for the reader’s system.' },
      { name: 'Label', description: 'Names a form control, and marks it required.' },
      { name: 'Link', description: 'Goes to another page, in the app or outside it.' },
      { name: 'Progress', description: 'How far something has got, or that it is busy.' },
      { name: 'Rating', description: 'Stars to give a score, or to show one.' },
      { name: 'Skeleton', description: 'Holds the place of content that is loading.' },
      { name: 'Slider', description: 'Picks a number in a range by dragging.' },
      { name: 'Spinner', description: 'Shows that something is in progress.' },
      { name: 'Switch', description: 'Turns a setting on or off at once.' },
      { name: 'Textarea', description: 'Several lines of text, which can grow as you type.' },
      { name: 'Toggle', description: 'A button that stays pressed, such as Bold.' },
      { name: 'VisuallyHidden', description: 'Text for screen readers only.' },
    ],
  },
  {
    id: 'molecules',
    title: 'Molecules',
    summary: 'Atoms that work together as one control.',
    entries: [
      { name: 'Accordion', description: 'Sections that open one at a time, or several.' },
      { name: 'Alert', description: 'A message about the page, in four tones.' },
      { name: 'AvatarGroup', description: 'Several people in little space.' },
      { name: 'Breadcrumb', description: 'Where this page sits, with the way back.' },
      { name: 'Calendar', description: 'Picks a day or a range from a month.' },
      { name: 'CheckboxGroup', description: 'Several options, any of which can be chosen.' },
      { name: 'Collapsible', description: 'One section that opens and closes.' },
      { name: 'Combobox', description: 'Type to find an option among many.' },
      { name: 'ConfirmDialog', description: 'Asks before something that can’t be undone.' },
      { name: 'ContextMenu', description: 'A menu that opens with a right-click.' },
      { name: 'DatePicker', description: 'Types or picks a date.' },
      { name: 'Drawer', description: 'A panel that slides in from the side.' },
      { name: 'DropdownMenu', description: 'Actions behind a button, with submenus.' },
      { name: 'FieldGroup', description: 'Controls joined into one, such as a link and Copy.' },
      { name: 'FileUpload', description: 'Choose or drop files, checked as they come.' },
      { name: 'FormField', description: 'A label, a hint and an error around any control.' },
      { name: 'InputNumber', description: 'A number with steps and limits.' },
      { name: 'InputPassword', description: 'A password that can be shown.' },
      { name: 'InputTags', description: 'A list of words, added with Enter.' },
      { name: 'Modal', description: 'A dialog in front of the page.' },
      { name: 'Pagination', description: 'Moves between pages of results.' },
      { name: 'PinInput', description: 'A short code, one character per box.' },
      { name: 'Popover', description: 'A small panel next to its button.' },
      { name: 'RadioGroup', description: 'One option among a few, all in view.' },
      { name: 'SearchInput', description: 'A search box that can be cleared.' },
      { name: 'Select', description: 'One option from a list.' },
      { name: 'Stepper', description: 'The steps of a task, and where you are.' },
      { name: 'Tabs', description: 'Panels in the same place, one at a time.' },
      { name: 'Tooltip', description: 'A hint when pointing at or focusing something.' },
      { name: 'User', description: 'A person’s picture, name and role.' },
    ],
  },
  {
    id: 'organisms',
    title: 'Organisms',
    summary: 'Complete parts of a page.',
    entries: [
      { name: 'CommandPalette', description: 'Find pages and actions with the keyboard.' },
      { name: 'DataTable', description: 'Rows to sort, page, select and expand.' },
      { name: 'DescriptionList', description: 'Labels and their values.' },
      { name: 'EmptyState', description: 'What to do when there is nothing yet.' },
      { name: 'Footer', description: 'The bottom of a page, with its links.' },
      { name: 'Form', description: 'Checks fields and submits them, with any validator.' },
      { name: 'Header', description: 'The top of a page, with brand, links and actions.' },
      { name: 'NavigationMenu', description: 'Links across or down, with submenus.' },
      { name: 'Sidebar', description: 'The app’s main links, which can narrow to icons.' },
      { name: 'Timeline', description: 'Events in order.' },
      { name: 'Toaster', description: 'Short messages that come and go.' },
      { name: 'Tree', description: 'Nested items that open, such as folders.' },
    ],
  },
  {
    id: 'templates',
    title: 'Templates',
    summary: 'Frames for whole pages.',
    entries: [
      { name: 'DashboardLayout', description: 'Header, sidebar and content, with a menu on phones.' },
      { name: 'PageLayout', description: 'The inside of a page: breadcrumb, title and actions.' },
      { name: 'AuthLayout', description: 'A centred card for signing in or up.' },
    ],
  },
];

export const componentCount = layers.reduce((sum, layer) => sum + layer.entries.length, 0);

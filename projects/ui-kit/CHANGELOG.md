# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0.0, a new minor
version can contain breaking changes, which are listed first.

## Unreleased

### Fixed

- A horizontal Stepper inside a flex or grid layout could still make the page scroll
  sideways, instead of showing only the current step's title.

## 0.6.0

Adds Rating. Nothing was removed or changed, so upgrading needs no changes.

### New

- **Rating:** stars to choose a score with the mouse, a touch or the arrow keys, inside a
  FormField or on its own. `readonly` shows a score with a fraction, such as 3.5.
- The icon `star`, and the messages `stars` and `rated` for other languages.

## 0.5.0

Makes the kit ready for real projects: other languages, any brand colour, Safari and
Firefox, phones and high-contrast mode. No component, prop, event or slot was removed.

### Check when upgrading

- **The kit's CSS is now in the CSS layer `ui-kit`.** Your own CSS wins over it, however
  specific. That includes styles for whole elements, such as `h3 { margin: … }` or a
  reset, which now also reach inside components. Put them in an earlier layer:
  `@layer reset, base, ui-kit;`.
- **Sizes are in `rem`.** With the usual 16px root font size nothing moves. If your app
  changes the root font size, the kit now grows or shrinks with it.
- **`--color-primary-dark`, `--color-primary-light` and `--color-focus-ring` follow
  `--color-primary`.** If you set only `--color-primary`, the other three now change with
  it. Set them yourself to keep your own values.
- FileUpload formats file sizes in the app's locale, English by default, instead of the
  browser's.
- TypeScript 6 checks side-effect imports. `import '@neelameghashyam/ui-kit/styles'` now
  comes with types, so it passes.

### New

- **Languages:** `createCoreUi({ locale, messages })` translates every built-in text and
  sets the locale for dates and numbers. Pass a `reactive()` object to switch while the
  app runs. A component's own prop still wins. New exports: `defaultMessages`,
  `CoreUiMessages`, `CoreUiSettings`, `DataTableLabels`, `CommandPaletteLabels`.
- **One brand colour:** set `--color-primary` and its shade, tint and focus ring follow.

### Fixed

- In Safari, focus went to the page instead of back to the button that opened a Modal,
  Drawer or ConfirmDialog.
- In Windows high-contrast mode, the focus ring was invisible, and so were highlighted
  menu items, the current page, selected rows, switch tracks and progress bars.
- On phones in Firefox and Safari, a wide DataTable made the whole page scroll sideways.
- A horizontal Stepper too wide for its space made the page scroll sideways. It now
  shows only the current step's title until there is room for all of them.

## 0.4.0

Adds 48 components, for 66 in all. Everything from 0.3.0 keeps its props, events and slots.

### Check when upgrading

- Vue 3.5.22 or later is required.
- The package now has two dependencies: Reka UI, for the behaviour of menus, dialogs and
  other complex components, and `@internationalized/date`. npm installs them for you.
- Some components changed on the inside. If your CSS reaches into them, check it: Modal,
  Header, Sidebar, DataTable, Checkbox, Switch and every text field.
- Header moves its links into a menu on screens up to 768 pixels wide.
- EmptyState shows an icon instead of an emoji.

### New

- **Atoms:** Chip, Container, Icon, Kbd, Label, Link, Progress, Skeleton, Slider, Toggle,
  VisuallyHidden
- **Form controls:** Calendar, CheckboxGroup, Combobox, DatePicker, FieldGroup, FileUpload,
  InputNumber, InputPassword, InputTags, PinInput, RadioGroup, Select
- **Messages and overlays:** Alert, ConfirmDialog, ContextMenu, Drawer, DropdownMenu,
  Popover, Toaster, Tooltip, and the composables `useToast` and `useConfirm`
- **Navigation:** Accordion, AvatarGroup, Breadcrumb, Collapsible, CommandPalette,
  NavigationMenu, Pagination, Stepper, Tabs, User
- **Data:** DescriptionList, Form, Timeline, Tree
- **Templates**, a new layer: AuthLayout, DashboardLayout, PageLayout
- Tokens for information colours, control heights, layers, motion and dark shadows
- All animation stops when people ask their system for less motion

### Extended

- **Avatar:** falls back when the image fails; `alt`, `icon`, size `xl`
- **Badge:** variants `primary` and `info`; `size`, `icon`
- **Button:** variants `soft` and `link`; icons, `block`, `square`, and links with `to` or `href`
- **Card:** `title`, `description`, `variant`, header and footer slots
- **Checkbox:** `indeterminate`, `description`, `size`
- **DataTable:** paging, row selection, expandable rows, row actions, `manual` mode for
  servers, `loading`, `caption`, `maxHeight`, column width and alignment, and typed slots
- **Divider:** `label`
- **FormField:** holds any control in its slot; `description`, `orientation`
- **Header and Sidebar:** `items`, the current page, and collapsing to icons or a menu
- **Input, SearchInput, Textarea:** sizes, icons, clearing, growing with the text
- **Modal:** `v-model:open`, `size`, `description`, `dismissible`, trigger slot
- **Switch:** `description`, `size`, `loading`

### Fixed

- Modal no longer closes when a press that started inside ends on the backdrop, such as
  when selecting text.

## 0.3.0

- DataTable sorting, custom cells and row keys
- Dark theme
- Accessibility fixes in every component
- Vue plugin options and complete type exports

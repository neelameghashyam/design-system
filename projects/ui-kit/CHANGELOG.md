# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0.0, a new minor
version can contain breaking changes, which are listed first.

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

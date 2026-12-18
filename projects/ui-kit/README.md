# @neelameghashyam/ui-kit

Vue 3 component library: 67 components from buttons to whole page layouts, with light
and dark themes. Every component works with the keyboard, renders on a server and is
fully typed. Requires Vue 3.5.22 or later, and works in the last two versions of Chrome,
Edge, Firefox and Safari.

See the [changelog](./CHANGELOG.md) when you upgrade.

## Install

Add this to your project's `.npmrc`. GitHub Packages also needs you to be logged
in with a token that has the `read:packages` scope.

```
@neelameghashyam:registry=https://npm.pkg.github.com
```

```bash
npm install @neelameghashyam/ui-kit
```

## Use

```ts
import { createApp } from 'vue';
import { createCoreUi } from '@neelameghashyam/ui-kit';
import '@neelameghashyam/ui-kit/styles';
import App from './App.vue';

createApp(App).use(createCoreUi({ theme: 'light' })).mount('#app');
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, FormField } from '@neelameghashyam/ui-kit';

const email = ref('');
</script>

<template>
  <FormField v-model="email" label="Email" name="email" required />
  <Button>Save</Button>
</template>
```

## Components

- **Atoms:** Avatar, Badge, Button, Card, Checkbox, Chip, Container, Divider, Icon,
  Input, Kbd, Label, Link, Progress, Rating, Skeleton, Slider, Spinner, Switch,
  Textarea, Toggle, VisuallyHidden
- **Molecules:** Accordion, Alert, AvatarGroup, Breadcrumb, Calendar, CheckboxGroup,
  Collapsible, Combobox, ConfirmDialog, ContextMenu, DatePicker, Drawer, DropdownMenu,
  FieldGroup, FileUpload, FormField, InputNumber, InputPassword, InputTags, Modal,
  Pagination, PinInput, Popover, RadioGroup, SearchInput, Select, Stepper, Tabs,
  Tooltip, User
- **Organisms:** CommandPalette, DataTable, DescriptionList, EmptyState, Footer, Form,
  Header, NavigationMenu, Sidebar, Timeline, Toaster, Tree
- **Templates:** AuthLayout, DashboardLayout, PageLayout

[Storybook](https://neelameghashyam.github.io/design-system/) shows each of them with its props, and has guides for theming and forms.

### Form

Takes any [Standard Schema](https://standardschema.dev) validator, such as Zod or
Valibot, or a plain function:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Form, FormField, Input } from '@neelameghashyam/ui-kit';

const state = ref({ email: '' });
const validate = ({ email }: { email: string }) => ({
  email: email.includes('@') ? undefined : 'Enter an email address',
});
</script>

<template>
  <Form v-model="state" :validate="validate" @submit="(value) => api.save(value)" v-slot="{ submitting }">
    <FormField name="email" label="Email"><Input v-model="state.email" type="email" /></FormField>
    <Button type="submit" :loading="submitting">Save</Button>
  </Form>
</template>
```

### Messages and questions

Put one `<Toaster />` in `App.vue`, then call these in the `setup` of any component:

```ts
const toast = useToast();
const confirm = useConfirm();

async function remove() {
  const yes = await confirm({ title: 'Delete this project?', danger: true });
  if (yes) toast.add({ title: 'Project deleted', variant: 'success' });
}
```

### DataTable

Mark a column `sortable` to let people sort by it. Use a `cell-<key>` slot to
customise a column, and `row-key` to name the field that identifies a row. Add
`page-size` for pages, `v-model:selected` for checkboxes, and `manual` when a server
does the sorting and paging.

```vue
<DataTable
  :columns="[{ key: 'name', label: 'Name', sortable: true }, { key: 'status', label: 'Status' }]"
  :rows="users"
  row-key="id"
>
  <template #cell-status="{ value }">
    <Badge variant="success">{{ value }}</Badge>
  </template>
</DataTable>
```

## Theming

Switch theme at runtime with `document.documentElement.dataset.theme = 'dark'`.
To apply your brand, set `--color-primary` after importing the styles. Its shade, tint
and focus ring follow. Set both themes, because a `:root` override also applies in dark
mode:

```css
:root {
  --color-primary: #5b3fd6;
}

[data-theme='dark'] {
  --color-primary: #b3a1ff;
}
```

All of the kit's CSS is in the CSS layer `ui-kit`, so your own CSS overrides it without
`!important`. Put element-wide styles and resets in an earlier layer, so they don't reach
into components:

```css
@layer reset, base, ui-kit;
```

## Languages

Translate every built-in text at once, and set the locale for dates and numbers:

```ts
app.use(createCoreUi({ locale: 'de-DE', messages: { close: 'Schließen', nextPage: 'Nächste Seite' } }));
```

`CoreUiMessages` lists every text. Storybook's guides cover theming and languages in full.

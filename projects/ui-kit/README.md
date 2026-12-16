# @neelameghashyam/ui-kit

Vue 3 component library: buttons, form controls, modal, data table, page layout
and more, with light and dark themes. Requires Vue 3.5 or later.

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

- **Atoms:** Avatar, Badge, Button, Card, Checkbox, Divider, Input, Spinner, Switch, Textarea
- **Molecules:** FormField, Modal, SearchInput
- **Organisms:** DataTable, EmptyState, Footer, Header, Sidebar

### DataTable

Mark a column `sortable` to let people sort by it. Use a `cell-<key>` slot to
customise a column, and `row-key` to name the field that identifies a row.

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
To apply your brand, override the CSS variables after importing the styles. Set
both themes, because a `:root` override also applies in dark mode:

```css
:root {
  --color-primary: #5b3fd6;
}

[data-theme='dark'] {
  --color-primary: #b3a1ff;
}
```

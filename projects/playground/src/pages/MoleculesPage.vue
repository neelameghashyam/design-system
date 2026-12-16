<script setup lang="ts">
import { ref } from 'vue';
import {
  Accordion,
  Alert,
  AvatarGroup,
  Breadcrumb,
  Button,
  Calendar,
  Collapsible,
  ContextMenu,
  DropdownMenu,
  FieldGroup,
  FormField,
  Input,
  Modal,
  PageLayout,
  Pagination,
  PinInput,
  Popover,
  SearchInput,
  Stepper,
  Tabs,
  Tooltip,
  User,
  type MenuItems,
} from '@neelameghashyam/ui-kit';

const email = ref('');
const query = ref('');
const code = ref('');
const date = ref<string | null>(null);
const open = ref(false);
const page = ref(3);
const step = ref(1);
const compact = ref(false);

const menu = (): MenuItems => [
  { label: 'Edit', icon: 'file', shortcut: ['mod', 'E'] },
  { label: 'Compact', checked: compact.value, onSelect: (checked) => (compact.value = checked) },
  { label: 'Share', children: [{ label: 'By email' }, { label: 'With a link' }] },
  { items: [{ label: 'Delete', icon: 'close', danger: true }] },
];
const questions = [
  { value: 'one', title: 'Can I cancel at any time?', content: 'Yes.' },
  { value: 'two', title: 'Can I add my team?', content: 'Yes, up to ten people.' },
];
const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Joan Clarke', 'Mary Jackson'].map((name) => ({ name }));
</script>

<template>
  <PageLayout title="Molecules" description="Atoms that work together. The form controls have their own page.">
    <div class="gallery">
      <section><h2>FormField</h2><FormField v-model="email" label="Email address" required hint="We'll never share it." /></section>
      <section><h2>SearchInput</h2><SearchInput v-model="query" clearable aria-label="Search" /></section>
      <section>
        <h2>FieldGroup</h2>
        <FieldGroup aria-label="Invite link">
          <Input model-value="https://example.com/join" aria-label="Link" />
          <Button variant="outline">Copy</Button>
        </FieldGroup>
      </section>
      <section><h2>PinInput</h2><PinInput v-model="code" aria-label="Code" /></section>
      <section>
        <h2>Menus</h2>
        <div class="row">
          <DropdownMenu :items="menu()"><Button variant="outline" trailing-icon="chevron-down">Actions</Button></DropdownMenu>
          <Tooltip text="More about this"><Button icon="info" variant="ghost" square aria-label="Info" /></Tooltip>
          <Popover>
            <template #trigger><Button variant="outline">Rename</Button></template>
            <FormField label="Name" model-value="Apollo" />
          </Popover>
        </div>
        <ContextMenu :items="menu()"><p tabindex="0" style="padding:16px;border:1px dashed">Right-click here</p></ContextMenu>
      </section>
      <section>
        <h2>Modal</h2>
        <Button @click="open = true">Open modal</Button>
        <Modal v-model:open="open" title="Example" description="Anything fits in here.">
          <p>Modal body content goes here.</p>
          <template #footer="{ close }">
            <Button variant="ghost" @click="close">Cancel</Button>
            <Button @click="close">Confirm</Button>
          </template>
        </Modal>
      </section>
      <section><h2>Alert</h2><Alert variant="warning" title="Your card has expired" description="Update it to keep your plan." /></section>
      <section>
        <h2>User and AvatarGroup</h2>
        <div class="row"><User name="Ada Lovelace" description="Engineer" /><AvatarGroup :people="people" label="Members" /></div>
      </section>
      <section><h2>Accordion</h2><Accordion :items="questions" /></section>
      <section><h2>Collapsible</h2><Collapsible title="Advanced settings">Most people never need these.</Collapsible></section>
      <section>
        <h2>Tabs</h2>
        <Tabs :items="[{ value: 'a', label: 'One' }, { value: 'b', label: 'Two', badge: 2 }]" label="Example">
          <template #default="{ item }">Panel {{ item.label }}</template>
        </Tabs>
      </section>
      <section><h2>Calendar</h2><Calendar v-model="date" label="Date" /></section>
      <section class="wide"><h2>Pagination</h2><Pagination v-model:page="page" :total="240" /></section>
      <section class="wide">
        <h2>Breadcrumb</h2>
        <Breadcrumb :items="[{ label: 'Home', to: '/' }, { label: 'People', to: '/people' }, { label: 'Ada' }]" />
      </section>
      <section class="wide">
        <h2>Stepper</h2>
        <Stepper v-model="step" :items="[{ title: 'Account' }, { title: 'Plan' }, { title: 'Payment' }]" />
      </section>
    </div>
  </PageLayout>
</template>

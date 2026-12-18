<script setup lang="ts">
import { ref } from 'vue';
import {
  Accordion,
  Alert,
  AvatarGroup,
  Breadcrumb,
  Button,
  Calendar,
  CheckboxGroup,
  Collapsible,
  Combobox,
  ConfirmDialog,
  ContextMenu,
  DatePicker,
  Drawer,
  DropdownMenu,
  FieldGroup,
  FileUpload,
  FormField,
  Input,
  InputNumber,
  InputPassword,
  InputTags,
  Kbd,
  Modal,
  Pagination,
  PinInput,
  Popover,
  RadioGroup,
  SearchInput,
  Select,
  Stepper,
  Tabs,
  Tooltip,
  User,
  useToast,
  type MenuItems,
} from '@neelameghashyam/ui-kit';
import CatalogPage from '../components/CatalogPage.vue';
import { layers } from '../catalog';

const layer = layers.find(({ id }) => id === 'molecules')!;
const toast = useToast();

const options = (...labels: string[]) => labels.map((label) => ({ value: label.toLowerCase(), label }));

const email = ref('');
const query = ref('');
const code = ref('');
const day = ref<string | null>(null);
const birthday = ref<string | null>(null);
const contact = ref(['email']);
const country = ref<string | null>(null);
const plan = ref('team');
const food = ref<string | null>(null);
const guests = ref(2);
const password = ref('');
const topics = ref(['Design', 'Vue']);
const files = ref<File[]>([]);
const modalOpen = ref(false);
const confirmOpen = ref(false);
const page = ref(3);
const step = ref(1);
const compact = ref(false);

const menu = (): MenuItems => [
  { label: 'Edit', icon: 'file', shortcut: ['mod', 'E'] },
  { label: 'Compact view', checked: compact.value, onSelect: (checked) => (compact.value = checked) },
  { label: 'Share', children: [{ label: 'By email' }, { label: 'With a link' }] },
  { items: [{ label: 'Delete', icon: 'close', danger: true }] },
];
const questions = [
  { value: 'cancel', title: 'Can I cancel at any time?', content: 'Yes. Your plan stays active until the end of the month.' },
  { value: 'team', title: 'Can I add my team?', content: 'Yes, up to ten people on the Team plan.' },
  { value: 'data', title: 'Where is my data kept?', content: 'In the European Union.' },
];
const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Joan Clarke', 'Mary Jackson', 'Katherine Johnson'].map(
  (name) => ({ name })
);
const plans = [
  { value: 'solo', label: 'Solo', description: 'For one person.' },
  { value: 'team', label: 'Team', description: 'Up to ten people.' },
  { value: 'company', label: 'Company', description: 'As many as you need.' },
];
</script>

<template>
  <CatalogPage :layer="layer">
    <template #Accordion>
      <div class="stack"><Accordion :items="questions" /></div>
    </template>
    <template #Alert>
      <div class="stack">
        <Alert title="New version" description="Rating is now part of the kit." />
        <Alert variant="success" title="Saved" description="Your changes are live." />
        <Alert variant="warning" title="Your card expires soon" description="Update it to keep your plan." />
        <Alert variant="danger" title="The import stopped" description="3 of 40 rows had no email address." />
      </div>
    </template>
    <template #AvatarGroup>
      <AvatarGroup :people="people" label="Project members" />
      <AvatarGroup :people="people" :max="3" size="sm" label="Reviewers" />
    </template>
    <template #Breadcrumb>
      <Breadcrumb :items="[{ label: 'Overview', to: '/' }, { label: 'Molecules', to: '/molecules' }, { label: 'Breadcrumb' }]" />
    </template>
    <template #Calendar>
      <Calendar v-model="day" label="Delivery day" />
    </template>
    <template #CheckboxGroup>
      <FormField label="How may we contact you?">
        <CheckboxGroup v-model="contact" :items="options('Email', 'Phone', 'Post')" orientation="horizontal" />
      </FormField>
    </template>
    <template #Collapsible>
      <div class="stack">
        <Collapsible title="Advanced settings">Most people never need these.</Collapsible>
      </div>
    </template>
    <template #Combobox>
      <FormField label="Country" class="field">
        <Combobox v-model="country" :items="options('Austria', 'Belgium', 'Denmark', 'France', 'Germany', 'India', 'Italy', 'Spain')" />
      </FormField>
    </template>
    <template #ConfirmDialog>
      <Button variant="danger" @click="confirmOpen = true">Delete project</Button>
      <ConfirmDialog
        v-model:open="confirmOpen"
        title="Delete this project?"
        description="This can't be undone."
        confirm-label="Delete"
        danger
        @confirm="(confirmOpen = false), toast.add({ title: 'Project deleted', variant: 'success' })"
      />
    </template>
    <template #ContextMenu>
      <ContextMenu :items="menu()">
        <div class="demo-target" tabindex="0">Right-click here, or press Shift+F10</div>
      </ContextMenu>
    </template>
    <template #DatePicker>
      <FormField label="Date of birth" class="field"><DatePicker v-model="birthday" /></FormField>
    </template>
    <template #Drawer>
      <Drawer title="Filters" description="Narrow down the list.">
        <template #trigger><Button variant="outline" icon="panel">Open filters</Button></template>
        <FormField label="Name"><Input /></FormField>
        <template #footer="{ close }"><Button @click="close">Apply</Button></template>
      </Drawer>
    </template>
    <template #DropdownMenu>
      <DropdownMenu :items="menu()">
        <Button variant="outline" trailing-icon="chevron-down">Actions</Button>
      </DropdownMenu>
    </template>
    <template #FieldGroup>
      <FieldGroup aria-label="Invite link">
        <Input model-value="https://example.com/join/x7f2" aria-label="Link" readonly />
        <Button variant="outline" @click="toast.add({ title: 'Link copied' })">Copy</Button>
      </FieldGroup>
    </template>
    <template #FileUpload>
      <div class="stack stack--narrow">
        <FileUpload v-model="files" multiple hint="PDF or images, up to 5 MB" accept=".pdf,image/*" :max-size="5_000_000" />
      </div>
    </template>
    <template #FormField>
      <div class="stack stack--narrow">
        <FormField v-model="email" label="Email address" required hint="We'll never share it." />
        <FormField label="Username" model-value="ada" error="This name is taken." />
      </div>
    </template>
    <template #InputNumber>
      <FormField label="Guests" class="field"><InputNumber v-model="guests" :min="1" :max="10" /></FormField>
    </template>
    <template #InputPassword>
      <FormField label="Password" class="field">
        <InputPassword v-model="password" autocomplete="new-password" />
      </FormField>
    </template>
    <template #InputTags>
      <FormField label="Topics" class="field"><InputTags v-model="topics" placeholder="Add a topic" /></FormField>
    </template>
    <template #Modal>
      <Button @click="modalOpen = true">Invite people</Button>
      <Modal v-model:open="modalOpen" title="Invite people" description="They'll get an email with a link.">
        <FormField label="Email addresses" hint="Separate them with commas."><Input /></FormField>
        <template #footer="{ close }">
          <Button variant="ghost" @click="close">Cancel</Button>
          <Button @click="close(), toast.add({ title: 'Invitations sent', variant: 'success' })">Send</Button>
        </template>
      </Modal>
    </template>
    <template #Pagination>
      <Pagination v-model:page="page" :total="240" />
    </template>
    <template #PinInput>
      <FormField label="Code from your app"><PinInput v-model="code" /></FormField>
    </template>
    <template #Popover>
      <Popover>
        <template #trigger><Button variant="outline">Rename</Button></template>
        <FormField label="Project name" model-value="Apollo" />
      </Popover>
    </template>
    <template #RadioGroup>
      <FormField label="Plan" class="field--wide"><RadioGroup v-model="plan" :items="plans" variant="card" /></FormField>
    </template>
    <template #SearchInput>
      <SearchInput v-model="query" clearable aria-label="Search orders" placeholder="Search orders…" class="field" />
    </template>
    <template #Select>
      <FormField label="Food" class="field">
        <Select v-model="food" :items="options('Pizza', 'Pasta', 'Salad', 'Soup')" placeholder="Choose one" />
      </FormField>
    </template>
    <template #Stepper>
      <div class="stack">
        <Stepper v-model="step" :items="[{ title: 'Account' }, { title: 'Plan' }, { title: 'Payment' }]" />
      </div>
    </template>
    <template #Tabs>
      <div class="stack">
        <Tabs
          :items="[
            { value: 'details', label: 'Details' },
            { value: 'activity', label: 'Activity', badge: 3 },
            { value: 'settings', label: 'Settings' },
          ]"
          label="Project"
        >
          <template #default="{ item }"><p class="demo-note">The {{ item.label.toLowerCase() }} of the project.</p></template>
        </Tabs>
      </div>
    </template>
    <template #Tooltip>
      <Tooltip text="Copy the link"><Button icon="file" variant="outline" square aria-label="Copy" /></Tooltip>
      <Tooltip>
        <Button variant="outline">Save</Button>
        <template #content>Save <Kbd size="sm" :keys="['mod', 'S']" /></template>
      </Tooltip>
    </template>
    <template #User>
      <User name="Ada Lovelace" description="Engineer" />
      <User name="Grace Hopper" description="Admiral" size="lg" />
    </template>
  </CatalogPage>
</template>

<style scoped>
.stack { display: grid; flex: 1 1 100%; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-width: 0; }
.stack--narrow { max-width: 28rem; }
.field { width: min(100%, 20rem); }
.field--wide { flex: 1 1 100%; }
.demo-target {
  padding: var(--space-5);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.demo-target:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.demo-note { margin: var(--space-3) 0 0; color: var(--color-text-muted); }
</style>

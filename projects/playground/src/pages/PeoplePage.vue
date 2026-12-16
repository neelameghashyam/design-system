<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Badge,
  Button,
  DataTable,
  DatePicker,
  Drawer,
  DropdownMenu,
  Form,
  FormField,
  Input,
  Link,
  PageLayout,
  SearchInput,
  Select,
  Tabs,
  useConfirm,
  useToast,
  type DataTableSort,
  type FormErrors,
} from '@neelameghashyam/ui-kit';
import { listPeople, removePeople, savePerson, ValidationError, type Person, type Status } from '../server';

const PAGE_SIZE = 8;
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
];
const tabs = [
  { value: 'all', label: 'Everyone' },
  { value: 'active', label: 'Active' },
  { value: 'invited', label: 'Invited' },
];
const roles = ['Admin', 'Editor', 'Viewer'].map((role) => ({ value: role, label: role }));

const toast = useToast();
const confirm = useConfirm();

// What the list shows lives in the address, so the back button and links work.
const route = useRoute();
const router = useRouter();

const query = computed(() => ({
  tab: String(route.query.tab ?? 'all'),
  page: Number(route.query.page ?? 1),
  search: String(route.query.search ?? ''),
}));
const setQuery = (changes: Partial<(typeof query)['value']>) =>
  router.push({ query: { ...route.query, page: undefined, ...changes } });

const sort = ref<DataTableSort | null>(null);
const selected = ref<(string | number)[]>([]);
const rows = ref<Person[]>([]);
const total = ref(0);
const loading = ref(false);

let latest = 0;

async function load() {
  const run = ++latest;
  loading.value = true;
  const { tab, page, search } = query.value;
  const status = tab === 'all' ? undefined : (tab as Status);
  const result = await listPeople({ search, status, sort: sort.value, page, pageSize: PAGE_SIZE });
  if (run !== latest) return; // a newer question is on its way
  rows.value = result.rows;
  total.value = result.total;
  loading.value = false;
}
watch([query, sort], load, { immediate: true });

// Searches when typing pauses, rather than for every letter.
const search = ref(query.value.search);
let timer: ReturnType<typeof setTimeout> | undefined;

watch(search, (text) => {
  clearTimeout(timer);
  if (text !== query.value.search) timer = setTimeout(() => setQuery({ search: text || undefined }), 300);
});
watch(() => query.value.search, (text) => (search.value = text));
onBeforeUnmount(() => clearTimeout(timer));

// Adding and editing ----------------------------------------------------------

type Draft = Omit<Person, 'id' | 'joined'> & { id?: number; joined: string | null };

const editing = ref(false);
const draft = ref<Draft>(blank());
const form = useTemplateRef<{ setErrors: (errors: FormErrors) => void }>('form');

function blank(): Draft {
  return { name: '', email: '', role: 'Viewer', status: 'invited', joined: null };
}

function edit(person?: Person) {
  draft.value = person ? { ...person } : blank();
  editing.value = true;
}

const validate = ({ name, email, joined }: Draft): FormErrors => ({
  name: name.trim() ? undefined : 'Enter a name',
  email: /\S+@\S+/.test(email) ? undefined : 'Enter an email address',
  joined: joined ? undefined : 'Choose a date',
});

async function save(person: Draft) {
  try {
    await savePerson(person as Person);
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    form.value?.setErrors(error.errors);
    return;
  }
  editing.value = false;
  toast.add({ title: person.id ? 'Changes saved' : `${person.name} was invited`, variant: 'success' });
  await load();
}

// Removing --------------------------------------------------------------------

async function remove(people: (string | number)[]) {
  const count = people.length === 1 ? 'this person' : `${people.length} people`;
  const yes = await confirm({
    title: `Remove ${count}?`,
    description: 'They lose access right away.',
    confirmLabel: 'Remove',
    danger: true,
    onConfirm: () => removePeople(people as number[]),
  });
  if (!yes) return;
  selected.value = selected.value.filter((id) => !people.includes(id));
  toast.add({ title: 'Removed', variant: 'success' });
  await load();
}

const actions = (person: Person) => [
  { label: 'Edit', icon: 'file' as const, onSelect: () => edit(person) },
  { label: 'Open', to: `/people/${person.id}` },
  { items: [{ label: 'Remove', icon: 'close' as const, danger: true, onSelect: () => remove([person.id]) }] },
];
</script>

<template>
  <PageLayout title="People" description="Everyone who can sign in to this workspace.">
    <template #actions>
      <Button v-if="selected.length" variant="outline" @click="remove(selected)">Remove {{ selected.length }}</Button>
      <Button icon="plus" @click="edit()">Invite</Button>
    </template>

    <SearchInput
      class="people__search"
      v-model="search"
      clearable
      placeholder="Name or email"
      aria-label="Search people"
    />

    <Tabs :model-value="query.tab" :items="tabs" label="Show" @update:model-value="(tab) => setQuery({ tab })">
      <DataTable
        v-model:selected="selected"
        v-model:sort="sort"
        :columns="columns"
        :rows="rows"
        row-key="id"
        manual
        :page="query.page"
        :page-size="PAGE_SIZE"
        :total="total"
        :loading="loading"
        empty-text="Nobody here"
        @update:page="(page) => setQuery({ page })"
      >
        <template #cell-name="{ row }"><Link :to="`/people/${row.id}`">{{ row.name }}</Link></template>
        <template #cell-status="{ value }">
          <Badge :variant="value === 'active' ? 'success' : 'warning'">{{ value }}</Badge>
        </template>
        <template #actions="{ row }">
          <DropdownMenu :items="actions(row)" align="end">
            <Button icon="more" variant="ghost" size="sm" square :aria-label="`Actions for ${row.name}`" />
          </DropdownMenu>
        </template>
      </DataTable>
    </Tabs>

    <Drawer v-model:open="editing" :title="draft.id ? 'Edit person' : 'Invite someone'">
      <Form ref="form" v-slot="{ submitting }" v-model="draft" :validate="validate" @submit="save">
        <FormField name="name" label="Name" required><Input v-model="draft.name" /></FormField>
        <FormField name="email" label="Email" required><Input v-model="draft.email" type="email" /></FormField>
        <FormField name="role" label="Role"><Select v-model="draft.role" :items="roles" /></FormField>
        <FormField name="joined" label="First day" required><DatePicker v-model="draft.joined" /></FormField>
        <Button type="submit" :loading="submitting">Save</Button>
      </Form>
    </Drawer>
  </PageLayout>
</template>

<style scoped>
.people__search { max-width: 320px; margin-bottom: var(--space-4); }
</style>

<script setup lang="ts">
import { ref } from 'vue';
import {
  Badge,
  Button,
  CommandPalette,
  DataTable,
  DescriptionList,
  EmptyState,
  Footer,
  Form,
  FormField,
  Header,
  Input,
  NavigationMenu,
  Sidebar,
  Timeline,
  Tree,
  useConfirm,
  useToast,
  type NavigationItem,
  type TreeNode,
} from '@neelameghashyam/ui-kit';
import CatalogPage from '../components/CatalogPage.vue';
import { layers } from '../catalog';

const layer = layers.find(({ id }) => id === 'organisms')!;
const toast = useToast();
const confirm = useConfirm();

const searching = ref(false);
const commands = [
  {
    label: 'Projects',
    items: [
      { id: 'apollo', label: 'Apollo', icon: 'file' as const, onSelect: () => toast.add({ title: 'Opened Apollo' }) },
      { id: 'gemini', label: 'Gemini', icon: 'file' as const, onSelect: () => toast.add({ title: 'Opened Gemini' }) },
    ],
  },
  {
    label: 'Actions',
    items: [{ id: 'invite', label: 'Invite people', icon: 'user' as const, shortcut: ['mod', 'I'], onSelect: () => toast.add({ title: 'Invite sent' }) }],
  },
];

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
];
const rows = [
  { name: 'Ada Lovelace', role: 'Engineer', status: 'Active' },
  { name: 'Grace Hopper', role: 'Admiral', status: 'Invited' },
  { name: 'Alan Turing', role: 'Mathematician', status: 'Active' },
  { name: 'Joan Clarke', role: 'Cryptanalyst', status: 'Invited' },
];
const selected = ref<string[]>([]);

const account = ref({ name: '', email: '' });
const validate = ({ name, email }: typeof account.value) => ({
  name: name ? undefined : 'Enter your name',
  email: email.includes('@') ? undefined : 'Enter an email address',
});

const nav: NavigationItem[] = [
  { label: 'Overview', to: '/' },
  { label: 'Organisms', to: '/organisms' },
  { label: 'Resources', children: [{ label: 'Storybook', href: 'https://neelameghashyam.github.io/design-system/', external: true }] },
];
const sidebar: NavigationItem[] = [
  { label: 'Dashboard', icon: 'panel', to: '/' },
  { label: 'People', icon: 'user', to: '/people' },
  { label: 'Files', icon: 'file', to: '/organisms' },
];
const collapsed = ref(false);

const files: TreeNode[] = [
  { value: 'src', label: 'src', children: [{ value: 'app', label: 'App.vue', icon: 'file' }, { value: 'main', label: 'main.ts', icon: 'file' }] },
  { value: 'remote', label: 'Loads when opened', lazy: true },
];
const file = ref('app');
const loadFiles = async () => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return [{ value: 'late', label: 'Late.vue', icon: 'file' as const }];
};

async function remove() {
  const yes = await confirm({ title: 'Delete this project?', description: "This can't be undone.", danger: true });
  toast.add(yes ? { title: 'Project deleted', variant: 'success' } : { title: 'Nothing was deleted' });
}
</script>

<template>
  <CatalogPage :layer="layer">
    <template #CommandPalette>
      <Button variant="outline" icon="search" @click="searching = true">Find a project</Button>
      <CommandPalette v-model:open="searching" :groups="commands" recent-key="playground-demo-recent" />
    </template>
    <template #DataTable>
      <div class="stack">
        <DataTable v-model:selected="selected" :columns="columns" :rows="rows" row-key="name" :page-size="3">
          <template #cell-status="{ value }">
            <Badge :variant="value === 'Active' ? 'success' : 'warning'">{{ value }}</Badge>
          </template>
          <template #expanded="{ row }">More about {{ row.name }}.</template>
        </DataTable>
      </div>
    </template>
    <template #DescriptionList>
      <div class="stack">
        <DescriptionList
          :items="[
            { label: 'Name', value: 'Ada Lovelace' },
            { label: 'Email', value: 'ada@example.com' },
            { label: 'Phone' },
          ]"
        />
      </div>
    </template>
    <template #EmptyState>
      <div class="stack">
        <EmptyState title="No projects yet" description="Create your first project to get started.">
          <template #action><Button icon="plus">Create project</Button></template>
        </EmptyState>
      </div>
    </template>
    <template #Footer>
      <div class="stack">
        <Footer company-name="Acme">
          <template #links><a href="#footer">Privacy</a><a href="#footer">Terms</a></template>
        </Footer>
      </div>
    </template>
    <template #Form>
      <div class="stack stack--narrow">
        <Form v-model="account" :validate="validate" @submit="toast.add({ title: 'Account created', variant: 'success' })">
          <FormField name="name" label="Name"><Input v-model="account.name" autocomplete="name" /></FormField>
          <FormField name="email" label="Email"><Input v-model="account.email" type="email" autocomplete="email" /></FormField>
          <Button type="submit">Create account</Button>
        </Form>
      </div>
    </template>
    <template #Header>
      <div class="stack">
        <Header product-name="Acme" user-name="Ada Lovelace" :items="[{ label: 'Home', to: '/' }, { label: 'People', to: '/people' }]" />
      </div>
    </template>
    <template #NavigationMenu>
      <NavigationMenu :items="nav" label="Example" />
    </template>
    <template #Sidebar>
      <div class="frame">
        <Sidebar v-model:collapsed="collapsed" :items="sidebar" title="Workspace" />
      </div>
    </template>
    <template #Timeline>
      <Timeline
        :items="[
          { title: 'Order placed', time: '9 March', status: 'success', statusLabel: 'Done' },
          { title: 'Sent', description: 'With the courier.', time: '10 March', status: 'success', statusLabel: 'Done' },
          { title: 'Delivered', time: 'Expected 12 March' },
        ]"
      />
    </template>
    <template #Toaster>
      <Button variant="outline" @click="toast.add({ title: 'Message sent', action: { label: 'Undo', onClick: () => {} } })">
        Show a message
      </Button>
      <Button variant="danger" @click="remove">Delete with a question</Button>
    </template>
    <template #Tree>
      <Tree v-model="file" :items="files" :load-children="loadFiles" label="Files" />
    </template>
  </CatalogPage>
</template>

<style scoped>
.stack { display: grid; flex: 1 1 100%; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-width: 0; }
.stack--narrow { max-width: 24rem; }
.frame {
  height: 18rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
}
</style>

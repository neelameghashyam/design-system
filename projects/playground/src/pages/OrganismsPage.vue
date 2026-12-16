<script setup lang="ts">
import { ref } from 'vue';
import {
  Badge,
  Button,
  DataTable,
  DescriptionList,
  Drawer,
  EmptyState,
  Footer,
  Header,
  PageLayout,
  Timeline,
  Tree,
  useConfirm,
  useToast,
  type TreeNode,
} from '@neelameghashyam/ui-kit';

const toast = useToast();
const confirm = useConfirm();

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
];
const rows = [
  { name: 'Ada Lovelace', role: 'Engineer', status: 'Active' },
  { name: 'Grace Hopper', role: 'Admiral', status: 'Invited' },
];

const files: TreeNode[] = [
  { value: 'src', label: 'src', children: [{ value: 'app', label: 'App.vue', icon: 'file' }] },
  { value: 'remote', label: 'Loads when opened', lazy: true },
];
const file = ref('app');

const loadFiles = async () => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return [{ value: 'late', label: 'Late.vue', icon: 'file' as const }];
};

async function ask() {
  const yes = await confirm({ title: 'Delete this project?', description: "This can't be undone.", danger: true });
  toast.add(yes ? { title: 'Deleted', variant: 'success' } : { title: 'Nothing happened' });
}
</script>

<template>
  <PageLayout title="Organisms" description="Complete parts of a page.">
    <div class="gallery">
      <section class="wide">
        <h2>Header</h2>
        <Header product-name="Acme" user-name="Ada Lovelace" :items="[{ label: 'Home', to: '/' }, { label: 'People', to: '/people' }]" />
      </section>
      <section class="wide">
        <h2>DataTable</h2>
        <DataTable :columns="columns" :rows="rows" row-key="name">
          <template #cell-status="{ value }">
            <Badge :variant="value === 'Active' ? 'success' : 'warning'">{{ value }}</Badge>
          </template>
          <template #expanded="{ row }">More about {{ row.name }}.</template>
        </DataTable>
      </section>
      <section>
        <h2>Toaster, confirm and Drawer</h2>
        <div class="row">
          <Button variant="outline" @click="toast.add({ title: 'Message sent', action: { label: 'Undo', onClick: () => {} } })">Toast</Button>
          <Button variant="danger" @click="ask">Delete…</Button>
          <Drawer title="Filters">
            <template #trigger><Button variant="outline">Drawer</Button></template>
            Anything fits in here.
          </Drawer>
        </div>
      </section>
      <section><h2>Tree</h2><Tree v-model="file" :items="files" :load-children="loadFiles" label="Files" /></section>
      <section><h2>Timeline</h2><Timeline :items="[{ title: 'Ordered', time: '9 March' }, { title: 'Sent', time: '10 March' }]" /></section>
      <section>
        <h2>DescriptionList</h2>
        <DescriptionList :items="[{ label: 'Name', value: 'Ada Lovelace' }, { label: 'Phone' }]" />
      </section>
      <section class="wide">
        <h2>EmptyState</h2>
        <EmptyState title="No projects yet" description="Create your first project to get started.">
          <template #action><Button>Create project</Button></template>
        </EmptyState>
      </section>
      <section class="wide">
        <h2>Footer</h2>
        <Footer company-name="Acme"><template #links><a href="#">Privacy</a></template></Footer>
      </section>
    </div>
  </PageLayout>
</template>

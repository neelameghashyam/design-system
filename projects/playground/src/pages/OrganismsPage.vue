<script setup lang="ts">
import { Button, DataTable, EmptyState, Footer, Header, Sidebar } from '@neelameghashyam/ui-kit';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
];
const rows = [
  { name: 'Ada Lovelace', role: 'Engineer' },
  { name: 'Grace Hopper', role: 'Admiral' },
];
</script>

<template>
  <section>
    <h2>Organisms</h2>

    <h3>Header</h3>
    <Header product-name="Core UI" user-name="Ada Lovelace">
      <template #nav>
        <a href="#">Overview</a>
        <a href="#">Components</a>
      </template>
    </Header>

    <h3 style="margin-top:24px;">Sidebar</h3>
    <div style="height:240px;">
      <Sidebar title="Navigation">
        <a href="#">Dashboard</a>
        <a href="#">Projects</a>
        <a href="#">Settings</a>
      </Sidebar>
    </div>

    <h3 style="margin-top:24px;">DataTable</h3>
    <DataTable :columns="columns" :rows="rows" />

    <h3 style="margin-top:24px;">EmptyState</h3>
    <EmptyState title="No projects yet" description="Create your first project to get started.">
      <template #action>
        <Button>Create project</Button>
      </template>
    </EmptyState>

    <h3 style="margin-top:24px;">Footer</h3>
    <Footer company-name="Your Company">
      <template #links>
        <a href="#">Privacy</a>
        <a href="#">Terms</a>
      </template>
    </Footer>
  </section>
</template>

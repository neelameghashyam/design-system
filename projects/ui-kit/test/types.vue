<script setup lang="ts">
/** Never rendered. It fails `npm run typecheck` when slots or events lose their types. */
import { ref } from 'vue';
import { DataTable, Form, Select, Tabs, type RowKey } from '../src';

interface Person {
  id: number;
  name: string;
  joined: Date;
}

const people: Person[] = [];
const selected = ref<RowKey[]>([]);
const state = ref({ email: '' });
const size = ref<'s' | 'm'>('s');
const sizes = [
  { value: 's' as const, label: 'Small' },
  { value: 'm' as const, label: 'Medium' },
];
</script>

<template>
  <DataTable v-model:selected="selected" :columns="[]" :rows="people" row-key="id">
    <template #cell-joined="{ value, row }">{{ value.getFullYear() }} {{ row.name.toUpperCase() }}</template>
    <template #actions="{ row }">{{ row.id.toFixed() }}</template>
  </DataTable>
  <!-- @vue-expect-error not a field of a person -->
  <DataTable :columns="[]" :rows="people" row-key="nope" />

  <!-- eslint-disable vuejs-accessibility/form-control-has-label -->
  <Form v-model="state" @submit="(value) => value.email.trim()" />
  <Select v-model="size" :items="sizes" />
  <!-- @vue-expect-error a value the options don't have -->
  <Select :model-value="'xl'" :items="sizes" @update:model-value="(value: 'xl') => value" />
  <Tabs :items="sizes"><template #panel-s="{ item }">{{ item.label }}</template></Tabs>
</template>

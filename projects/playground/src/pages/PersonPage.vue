<script setup lang="ts">
import { ref, watch } from 'vue';
import { Button, DescriptionList, EmptyState, PageLayout, Skeleton, User } from '@neelameghashyam/ui-kit';
import { getPerson, type Person } from '../server';

const props = defineProps<{ id: string }>();

const person = ref<Person>();
const loading = ref(true);

watch(
  () => props.id,
  async (id) => {
    loading.value = true;
    person.value = await getPerson(Number(id));
    loading.value = false;
  },
  { immediate: true }
);
</script>

<template>
  <PageLayout
    narrow
    :title="person?.name ?? 'Person'"
    :breadcrumb="[{ label: 'Examples', to: '/examples' }, { label: 'People', to: '/people' }, { label: person?.name ?? '…' }]"
  >
    <Skeleton v-if="loading" shape="rect" />
    <EmptyState v-else-if="!person" title="Nobody has this number" description="They may have been removed.">
      <template #action><Button to="/people">Back to people</Button></template>
    </EmptyState>
    <template v-else>
      <User :name="person.name" :description="person.role" size="lg" />
      <DescriptionList
        :items="[
          { label: 'Email', value: person.email },
          { label: 'Status', value: person.status },
          { label: 'First day', value: person.joined },
        ]"
      />
    </template>
  </PageLayout>
</template>

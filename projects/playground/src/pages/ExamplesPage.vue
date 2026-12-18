<script setup lang="ts">
import { Badge, PageLayout } from '@neelameghashyam/ui-kit';

/** Whole pages, built only from the kit, to see the components working together. */
const examples = [
  {
    to: '/people',
    title: 'People',
    text: 'A list with search, tabs, sorting, pages and invitations, from a mock server that sometimes says no.',
    uses: ['DataTable', 'Tabs', 'Modal', 'Form', 'Toaster'],
  },
  {
    to: '/people/1',
    title: 'A person',
    text: 'The details of one person, with a breadcrumb back to the list.',
    uses: ['PageLayout', 'DescriptionList', 'Breadcrumb'],
  },
  {
    to: '/form',
    title: 'Form',
    text: 'Every form control in one form, checked as you go and when you submit.',
    uses: ['Form', 'Combobox', 'DatePicker', 'FileUpload'],
  },
  {
    to: '/sign-in',
    title: 'Sign in',
    text: 'A page of its own, without the playground around it.',
    uses: ['AuthLayout', 'InputPassword', 'Form'],
  },
];
</script>

<template>
  <PageLayout title="Examples" description="Whole pages built only from the kit, to see the components work together.">
    <ul class="examples">
      <li v-for="example in examples" :key="example.to">
        <RouterLink :to="example.to" class="example">
          <span class="example__title">{{ example.title }}</span>
          <span class="example__text">{{ example.text }}</span>
          <span class="example__uses">
            <Badge v-for="name in example.uses" :key="name" size="sm">{{ name }}</Badge>
          </span>
        </RouterLink>
      </li>
    </ul>
  </PageLayout>
</template>

<style scoped>
.examples {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: var(--space-4);
  margin: var(--space-5) 0 0;
  padding: 0;
  list-style: none;
}
.example {
  display: grid;
  align-content: start;
  gap: var(--space-2);
  height: 100%;
  box-sizing: border-box;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-sm);
  color: var(--color-text);
  text-decoration: none;
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-fast) ease;
}
.example:hover { border-color: var(--color-primary); box-shadow: var(--shadow-md); }
.example:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.example__title { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); }
.example__text { color: var(--color-text-muted); font-size: var(--font-size-sm); }
.example__uses { display: flex; flex-wrap: wrap; gap: var(--space-1); margin-top: var(--space-2); }
</style>

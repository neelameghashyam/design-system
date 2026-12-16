<script setup lang="ts">
import { Alert, Card, Link, PageLayout, Timeline } from '@neelameghashyam/ui-kit';

const news = [
  { title: 'Grace accepted your invitation', time: '2 hours ago', status: 'success' as const, statusLabel: 'Done' },
  { title: 'The import stopped', description: '3 of 40 rows had no email address.', time: 'Yesterday', status: 'danger' as const, statusLabel: 'Failed' },
  { title: 'Workspace created', time: '9 March' },
];
</script>

<template>
  <PageLayout title="Home" description="A small app made of every layer of the kit.">
    <Alert title="Try it">
      <Link to="/people" underline="always">People</Link> is a full page with a mock server. Press Ctrl+K or ⌘K to go anywhere.
    </Alert>
    <Card class="home__news" title="Recent activity"><Timeline :items="news" /></Card>
  </PageLayout>
</template>

<style scoped>
.home__news { max-width: 560px; margin-top: var(--space-5); }
</style>

<script setup lang="ts">
import { ref } from 'vue';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Divider,
  Input,
  Spinner,
  Switch,
  Textarea,
} from '@neelameghashyam/ui-kit';

const name = ref('');
const notes = ref('');
const agreed = ref(false);
const enabled = ref(true);
</script>

<template>
  <section>
    <h2>Atoms</h2>

    <h3>Button</h3>
    <div style="display:flex; gap:12px; margin-bottom:24px;">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button loading>Saving…</Button>
    </div>

    <h3>Input</h3>
    <div style="max-width:320px; margin-bottom:24px;">
      <Input v-model="name" aria-label="Name" placeholder="Type something…" />
    </div>

    <h3>Textarea</h3>
    <div style="max-width:320px; margin-bottom:24px;">
      <Textarea v-model="notes" aria-label="Notes" placeholder="Add notes…" />
    </div>

    <h3>Checkbox</h3>
    <div style="margin-bottom:24px;">
      <Checkbox v-model="agreed" label="I agree to the terms" />
    </div>

    <h3>Switch</h3>
    <div style="margin-bottom:24px;">
      <Switch v-model="enabled" label="Enable notifications" />
    </div>

    <h3>Spinner</h3>
    <div style="display:flex; gap:12px; align-items:center; margin-bottom:24px;">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>

    <h3>Divider</h3>
    <Divider />

    <h3>Card</h3>
    <Card style="max-width:320px; margin-bottom:24px;">
      <p>This is a card.</p>
    </Card>

    <h3>Badge</h3>
    <div style="display:flex; gap:8px; margin-bottom:24px;">
      <Badge variant="neutral">Neutral</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="danger">Danger</Badge>
    </div>

    <h3>Avatar</h3>
    <div style="display:flex; gap:8px; align-items:center;">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" size="md" />
      <Avatar name="Alan Turing" size="lg" />
    </div>
  </section>
</template>

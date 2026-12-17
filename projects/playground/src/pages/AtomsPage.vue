<script setup lang="ts">
import { ref } from 'vue';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Divider,
  Icon,
  Input,
  Kbd,
  Link,
  PageLayout,
  Progress,
  Rating,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Textarea,
  Toggle,
} from '@neelameghashyam/ui-kit';

const name = ref('');
const notes = ref('');
const agreed = ref(false);
const enabled = ref(true);
const bold = ref(true);
const volume = ref(60);
const stars = ref(4);
</script>

<template>
  <PageLayout title="Atoms" description="The smallest parts.">
    <div class="gallery">
      <section class="wide">
        <h2>Button</h2>
        <div class="row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Saving…</Button>
          <Button icon="plus" trailing-icon="chevron-down">With icons</Button>
          <Button icon="more" variant="outline" square aria-label="More" />
        </div>
      </section>
      <section><h2>Input</h2><Input v-model="name" icon="search" aria-label="Name" placeholder="Type something…" /></section>
      <section><h2>Textarea</h2><Textarea v-model="notes" autoresize aria-label="Notes" placeholder="Add notes…" /></section>
      <section>
        <h2>Checkbox, Switch, Toggle</h2>
        <div class="row">
          <Checkbox v-model="agreed" label="I agree" />
          <Switch v-model="enabled" label="Notify me" />
          <Toggle v-model:pressed="bold">Bold</Toggle>
        </div>
      </section>
      <section><h2>Slider</h2><Slider v-model="volume" aria-label="Volume" /></section>
      <section><h2>Rating</h2><Rating v-model="stars" label="Your rating" /></section>
      <section>
        <h2>Badge</h2>
        <div class="row">
          <Badge>Neutral</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="success" icon="check">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
        </div>
      </section>
      <section>
        <h2>Avatar and Chip</h2>
        <div class="row">
          <Avatar name="Ada Lovelace" size="sm" />
          <Chip text="3" label="3 messages"><Avatar name="Grace Hopper" /></Chip>
          <Avatar icon="user" size="lg" />
        </div>
      </section>
      <section>
        <h2>Progress, Spinner, Skeleton</h2>
        <Progress :model-value="volume" label="Uploading" show-value />
        <div class="row"><Spinner size="sm" /><Spinner /><Spinner size="lg" /></div>
        <Skeleton /><Skeleton width="60%" />
      </section>
      <section>
        <h2>Link, Icon, Kbd</h2>
        <div class="row">
          <Link to="/">Home</Link>
          <Link href="https://vuejs.org" external>Vue</Link>
          <Icon name="calendar" label="Calendar" />
          <Kbd :keys="['mod', 'K']" />
        </div>
      </section>
      <section><h2>Card</h2><Card title="Title" description="Description">Content</Card></section>
      <section><h2>Divider</h2><Divider label="or" /></section>
    </div>
  </PageLayout>
</template>

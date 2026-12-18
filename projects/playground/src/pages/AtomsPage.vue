<script setup lang="ts">
import { ref } from 'vue';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  Divider,
  Icon,
  Input,
  Kbd,
  Label,
  Link,
  Progress,
  Rating,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Textarea,
  Toggle,
  VisuallyHidden,
} from '@neelameghashyam/ui-kit';
import CatalogPage from '../components/CatalogPage.vue';
import { layers } from '../catalog';

const layer = layers.find(({ id }) => id === 'atoms')!;

const name = ref('');
const notes = ref('');
const agreed = ref(true);
const notify = ref(true);
const bold = ref(true);
const italic = ref(false);
const volume = ref(60);
const stars = ref(4);
</script>

<template>
  <CatalogPage :layer="layer">
    <template #Avatar>
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" size="lg" />
      <Avatar icon="user" size="lg" />
    </template>
    <template #Badge>
      <Badge>Neutral</Badge>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="success" icon="check">Paid</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="danger">Overdue</Badge>
    </template>
    <template #Button>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="danger" icon="close">Delete</Button>
      <Button loading>Saving…</Button>
      <Button icon="plus" trailing-icon="chevron-down" variant="outline">New</Button>
      <Button icon="more" variant="ghost" square aria-label="More actions" />
    </template>
    <template #Card>
      <Card title="Monthly plan" description="Renews on 1 April" class="demo-card">
        €12 a month, for up to ten people.
      </Card>
    </template>
    <template #Checkbox>
      <Checkbox v-model="agreed" label="I accept the terms" />
      <Checkbox label="Send me news" description="About once a month." />
      <Checkbox label="Can't change this" disabled />
    </template>
    <template #Chip>
      <Chip text="3" label="3 unread messages"><Avatar name="Grace Hopper" /></Chip>
      <Chip text="120" label="120 notifications"><Button icon="inbox" variant="outline" square aria-label="Inbox" /></Chip>
      <Chip label="Online"><Avatar name="Alan Turing" /></Chip>
    </template>
    <template #Container>
      <div class="stack">
        <Container size="sm" class="demo-container">Content stays this wide, however wide the window.</Container>
      </div>
    </template>
    <template #Divider>
      <div class="stack">
        <span>Sign in with a password</span>
        <Divider label="or" />
        <span>Get a link by email</span>
      </div>
    </template>
    <template #Icon>
      <Icon name="search" label="Search" />
      <Icon name="calendar" label="Calendar" />
      <Icon name="user" label="Person" />
      <Icon name="star" label="Star" />
      <Icon name="upload" label="Upload" />
      <Icon name="warning" label="Warning" />
      <Icon name="success" label="Done" />
    </template>
    <template #Input>
      <div class="stack stack--narrow">
        <Input v-model="name" icon="search" aria-label="Search people" placeholder="Search people…" />
        <Input model-value="ada@example.com" aria-label="Email" trailing-icon="check" />
        <Input aria-label="Disabled" placeholder="Disabled" disabled />
      </div>
    </template>
    <template #Kbd>
      <Kbd :keys="['mod', 'K']" />
      <Kbd :keys="['shift', 'Enter']" />
      <Kbd keys="Esc" />
    </template>
    <template #Label>
      <div class="stack stack--narrow">
        <Label for="demo-label">Full name</Label>
        <Input id="demo-label" />
        <Label required for="demo-label-required">Email</Label>
        <Input id="demo-label-required" type="email" />
      </div>
    </template>
    <template #Link>
      <Link to="/molecules">Molecules</Link>
      <Link href="https://vuejs.org" external>Vue</Link>
      <Link to="/organisms" underline="always">Always underlined</Link>
    </template>
    <template #Progress>
      <div class="stack stack--narrow">
        <Progress :model-value="volume" label="Uploading" show-value />
        <Progress label="Loading" />
      </div>
    </template>
    <template #Rating>
      <Rating v-model="stars" label="Your rating" />
      <Rating readonly :model-value="4.5" size="sm" />
    </template>
    <template #Skeleton>
      <div class="stack stack--narrow" aria-hidden="true">
        <Skeleton />
        <Skeleton width="80%" />
        <Skeleton width="60%" />
      </div>
    </template>
    <template #Slider>
      <div class="stack stack--narrow">
        <Slider v-model="volume" aria-label="Volume" />
        <span class="demo-note">Volume: {{ volume }}</span>
      </div>
    </template>
    <template #Spinner>
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
    </template>
    <template #Switch>
      <Switch v-model="notify" label="Email me" description="When someone mentions me." />
      <Switch label="Saving…" loading />
    </template>
    <template #Textarea>
      <div class="stack stack--narrow">
        <Textarea v-model="notes" autoresize aria-label="Notes" placeholder="Grows as you type…" />
      </div>
    </template>
    <template #Toggle>
      <Toggle v-model:pressed="bold" icon="check">Bold</Toggle>
      <Toggle v-model:pressed="italic">Italic</Toggle>
      <Toggle icon="panel" aria-label="Show sidebar" />
    </template>
    <template #VisuallyHidden>
      <p class="demo-note">
        This sentence has more for screen readers.<VisuallyHidden> Only they read this part.</VisuallyHidden>
      </p>
    </template>
  </CatalogPage>
</template>

<style scoped>
.stack { display: grid; flex: 1 1 100%; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-width: 0; }
.stack--narrow { max-width: 24rem; }
.demo-card { max-width: 22rem; }
.demo-container { padding: var(--space-4); border: 1px dashed var(--color-border-strong); border-radius: var(--radius-md); }
.demo-note { margin: 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }
</style>

<script setup lang="ts">
import { Button } from '@neelameghashyam/ui-kit';
import CatalogPage from '../components/CatalogPage.vue';
import { layers } from '../catalog';

const layer = layers.find(({ id }) => id === 'templates')!;
</script>

<!--
  A template is a whole page, with its own main landmark and skip link, so it can't run
  inside this one. Each card shows the template's regions, and where it runs for real.
-->
<template>
  <CatalogPage :layer="layer">
    <template #DashboardLayout>
      <figure class="wireframe wireframe--dashboard" aria-label="Regions of DashboardLayout">
        <div class="region region--header">header</div>
        <div class="region region--sidebar">sidebar</div>
        <div class="region region--main">main <span>default slot</span></div>
        <div class="region region--aside">aside</div>
        <div class="region region--footer">footer</div>
      </figure>
      <div class="live">
        <p>
          This playground is a DashboardLayout, with the header and tabs in its header slot. Give it a
          Sidebar too, and on a phone the sidebar moves into a menu.
        </p>
        <Button to="/organisms#sidebar" variant="outline" trailing-icon="arrow-right">See the Sidebar</Button>
      </div>
    </template>
    <template #PageLayout>
      <figure class="wireframe wireframe--page" aria-label="Regions of PageLayout">
        <div class="region region--crumb">breadcrumb</div>
        <div class="region region--title">title and description</div>
        <div class="region region--actions">actions</div>
        <div class="region region--content">default slot</div>
      </figure>
      <div class="live">
        <p>Every page here starts with one. A person's page also has a breadcrumb.</p>
        <Button to="/people/1" variant="outline" trailing-icon="arrow-right">See a person's page</Button>
      </div>
    </template>
    <template #AuthLayout>
      <figure class="wireframe wireframe--auth" aria-label="Regions of AuthLayout">
        <div class="region region--brand">brand</div>
        <div class="region region--card">title, form <span>default slot</span></div>
        <div class="region region--below">footer</div>
      </figure>
      <div class="live">
        <p>Fills the window, with the card in the middle.</p>
        <Button to="/sign-in" variant="outline" trailing-icon="arrow-right">Open the sign-in page</Button>
      </div>
    </template>
  </CatalogPage>
</template>

<style scoped>
.wireframe {
  display: grid;
  gap: var(--space-2);
  flex: 1 1 22rem;
  min-width: 0;
  max-width: 30rem;
  height: 14rem;
  margin: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
}
.region {
  display: grid;
  place-content: center;
  gap: 2px;
  min-width: 0;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-primary-light);
  color: var(--color-primary-dark);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  text-align: center;
}
.region span { font-weight: normal; }

.wireframe--dashboard {
  grid-template: 'header header header' 2rem 'sidebar main aside' 1fr 'sidebar footer footer' 1.75rem / 5rem 1fr 5rem;
}
.region--header { grid-area: header; }
.region--sidebar { grid-area: sidebar; }
.region--main { grid-area: main; }
.region--aside { grid-area: aside; }
.region--footer { grid-area: footer; }

.wireframe--page { grid-template: 'crumb crumb' 1.5rem 'title actions' 3rem 'content content' 1fr / 1fr 6rem; }
.region--crumb { grid-area: crumb; justify-content: start; padding-inline: var(--space-2); }
.region--title { grid-area: title; justify-content: start; padding-inline: var(--space-2); }
.region--actions { grid-area: actions; }
.region--content { grid-area: content; }

.wireframe--auth {
  grid-template-rows: 1.5rem 1fr 1.5rem;
  justify-items: center;
  background: var(--color-surface);
}
.region--brand,
.region--below { width: 8rem; }
.region--card { width: min(100%, 14rem); background: var(--color-bg); }

.live { display: grid; flex: 1 1 14rem; gap: var(--space-3); align-content: center; justify-items: start; }
.live p { margin: 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Badge, EmptyState, Link, PageLayout, SearchInput } from '@neelameghashyam/ui-kit';
import { anchor, docsUrl, type Layer } from '../catalog';

/** One layer of the kit: a card with a live example for each of its components. */
const props = defineProps<{ layer: Layer }>();

// A demo for each component, in a slot named after it.
defineSlots<Record<string, () => unknown>>();

const query = ref('');
const shown = computed(() => {
  const words = query.value.trim().toLowerCase();
  return props.layer.entries.filter(
    ({ name, description }) => !words || name.toLowerCase().includes(words) || description.toLowerCase().includes(words)
  );
});
</script>

<template>
  <PageLayout :description="layer.summary">
    <template #title>
      {{ layer.title }} <Badge variant="primary" class="catalog__count">{{ layer.entries.length }}</Badge>
    </template>
    <template #actions>
      <SearchInput
        v-model="query"
        class="catalog__filter"
        clearable
        :aria-label="`Filter ${layer.title.toLowerCase()}`"
        :placeholder="`Filter ${layer.title.toLowerCase()}…`"
      />
    </template>

    <div class="catalog">
      <nav class="catalog__index" :aria-label="`${layer.title} on this page`">
        <p class="catalog__index-title" aria-hidden="true">On this page</p>
        <ul>
          <li v-for="entry in shown" :key="entry.name">
            <a :href="`#${anchor(entry.name)}`">{{ entry.name }}</a>
          </li>
        </ul>
      </nav>

      <div class="catalog__cards">
        <p class="catalog__status" role="status">
          <template v-if="query">{{ shown.length }} of {{ layer.entries.length }} shown</template>
        </p>
        <section
          v-for="entry in shown"
          :id="anchor(entry.name)"
          :key="entry.name"
          class="showcase"
          :aria-labelledby="`${anchor(entry.name)}-title`"
        >
          <div class="showcase__head">
            <h2 :id="`${anchor(entry.name)}-title`" class="showcase__title">{{ entry.name }}</h2>
            <Link :href="docsUrl(layer.id, entry.name)" external class="showcase__docs">
              Docs<span class="sr-only"> for {{ entry.name }}</span>
            </Link>
          </div>
          <p class="showcase__text">{{ entry.description }}</p>
          <div class="showcase__demo"><slot :name="entry.name" /></div>
        </section>
        <EmptyState
          v-if="!shown.length"
          icon="search"
          :title="`No ${layer.title.toLowerCase()} match “${query}”`"
          description="Try another name, or a word from what it does."
        />
      </div>
    </div>
  </PageLayout>
</template>

<style scoped>
.catalog__count { vertical-align: middle; margin-inline-start: var(--space-2); }
.catalog__filter { width: min(100%, 18rem); }

.catalog {
  display: grid;
  grid-template-columns: 11rem minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
  margin-top: var(--space-5);
}

/* Stays in view below the header and tabs while the cards scroll. */
.catalog__index {
  position: sticky;
  top: calc(var(--app-top, 7rem) + var(--space-4));
  max-height: calc(100vh - var(--app-top, 7rem) - var(--space-6));
  overflow-y: auto;
  font-size: var(--font-size-sm);
}
.catalog__index-title {
  margin: 0 0 var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.catalog__index ul { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.catalog__index a {
  display: block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  text-decoration: none;
}
.catalog__index a:hover { background: var(--color-surface); color: var(--color-text); }
.catalog__index a:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 1px; }

.catalog__cards { display: grid; gap: var(--space-5); min-width: 0; }
.catalog__status { margin: 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }
.catalog__status:empty { display: none; }

.showcase {
  min-width: 0;
  /* Clears the sticky header when a link jumps here. */
  scroll-margin-top: calc(var(--app-top, 7rem) + var(--space-4));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-sm);
}
.showcase__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5) 0;
}
.showcase__title { margin: 0; font-size: var(--font-size-lg); }
.showcase__docs { flex-shrink: 0; font-size: var(--font-size-sm); }
.showcase__text { margin: var(--space-1) var(--space-5) var(--space-4); color: var(--color-text-muted); font-size: var(--font-size-sm); }
.showcase__demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-5);
  border-top: 1px solid var(--color-border);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  background: var(--color-surface);
}
/* Demos that are a whole block, such as a table, take the full width. */

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 1024px) {
  .catalog { grid-template-columns: minmax(0, 1fr); }
  .catalog__index { display: none; }
}
</style>

<script setup lang="ts">
import { Button, Icon, Kbd, PageLayout } from '@neelameghashyam/ui-kit';
import { version } from '../../../ui-kit/package.json';
import { componentCount, layers, STORYBOOK } from '../catalog';

const principles = [
  { icon: 'check', title: 'Accessible', text: 'Every component works with the keyboard and screen readers, and in high-contrast mode.' },
  { icon: 'panel', title: 'Themeable', text: 'Light and dark themes, and your brand from a single colour.' },
  { icon: 'file', title: 'Typed', text: 'Props, events and slots are fully typed, and render on a server.' },
  { icon: 'info', title: 'Translatable', text: 'Every built-in text can be replaced, all at once.' },
] as const;

const install = `npm install @neelameghashyam/ui-kit`;
const setup = `import { createCoreUi } from '@neelameghashyam/ui-kit';
import '@neelameghashyam/ui-kit/styles';

app.use(createCoreUi());`;
</script>

<template>
  <PageLayout>
    <section class="hero" aria-labelledby="hero-title">
      <p class="hero__eyebrow">Core UI {{ version }}</p>
      <h1 id="hero-title" class="hero__title">{{ componentCount }} Vue components, from a button to a whole page.</h1>
      <p class="hero__text">
        Built in layers, the way pages are: atoms make molecules, molecules make organisms, and templates frame them.
        Try any of them here, then read how in Storybook.
      </p>
      <div class="hero__actions">
        <Button to="/atoms" trailing-icon="arrow-right">Browse components</Button>
        <Button :href="STORYBOOK" external variant="outline">Open Storybook</Button>
      </div>
      <p class="hero__hint">Or press <Kbd :keys="['mod', 'K']" size="sm" /> to find any component.</p>
    </section>

    <section class="block" aria-labelledby="layers-title">
      <h2 id="layers-title" class="block__title">The layers</h2>
      <ul class="layers">
        <li v-for="layer in layers" :key="layer.id">
          <RouterLink :to="`/${layer.id}`" class="layer">
            <span class="layer__count">{{ layer.entries.length }}</span>
            <span class="layer__title">{{ layer.title }}</span>
            <span class="layer__text">{{ layer.summary }}</span>
            <span class="layer__names" aria-hidden="true">
              {{ layer.entries.slice(0, 4).map((entry) => entry.name).join(', ') }}…
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <div class="columns">
      <section class="block" aria-labelledby="start-title">
        <h2 id="start-title" class="block__title">Get started</h2>
        <p class="block__text">Install the package from GitHub Packages, then add it to your app:</p>
        <pre class="code"><code>{{ install }}</code></pre>
        <pre class="code"><code>{{ setup }}</code></pre>
      </section>

      <section class="block" aria-labelledby="principles-title">
        <h2 id="principles-title" class="block__title">What every component does</h2>
        <ul class="principles">
          <li v-for="principle in principles" :key="principle.title" class="principle">
            <span class="principle__icon"><Icon :name="principle.icon" /></span>
            <span>
              <strong>{{ principle.title }}</strong>
              <span class="principle__text">{{ principle.text }}</span>
            </span>
          </li>
        </ul>
      </section>
    </div>
  </PageLayout>
</template>

<style scoped>
.hero {
  padding: var(--space-7) var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(circle at 100% 0%, var(--color-primary-light), transparent 55%),
    var(--color-bg);
}
.hero__eyebrow {
  margin: 0;
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
}
.hero__title {
  max-width: 36rem;
  margin: var(--space-2) 0 var(--space-3);
  font-size: clamp(1.5rem, 4vw, 2.25rem);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}
.hero__text { max-width: 40rem; margin: 0; color: var(--color-text-muted); font-size: var(--font-size-md); }
.hero__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-5); }
.hero__hint { margin: var(--space-4) 0 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }

.block { margin-top: var(--space-7); min-width: 0; }
.block__title { margin: 0 0 var(--space-4); font-size: var(--font-size-lg); }
.block__text { margin: 0 0 var(--space-3); color: var(--color-text-muted); }

.layers {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.layer {
  display: grid;
  gap: var(--space-1);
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
.layer:hover { border-color: var(--color-primary); box-shadow: var(--shadow-md); }
.layer:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.layer__count { color: var(--color-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); }
.layer__title { font-weight: var(--font-weight-bold); }
.layer__text { color: var(--color-text-muted); font-size: var(--font-size-sm); }
.layer__names { margin-top: var(--space-2); color: var(--color-text-muted); font-size: var(--font-size-xs); }

.columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: var(--space-6); }

/* Wraps long lines, so the box never scrolls sideways on a phone. */
.code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 0 0 var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

.principles { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.principle { display: flex; gap: var(--space-3); }
.principle__icon {
  display: inline-grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--radius-md);
  background: var(--color-primary-light);
  color: var(--color-primary-dark);
}
.principle__text { display: block; color: var(--color-text-muted); font-size: var(--font-size-sm); }
</style>

<script setup lang="ts">
import { useId } from 'vue';
import Card from '../atoms/Card.vue';
import SkipLink from '../internal/SkipLink.vue';
import { useText } from '../internal/messages';

/** One form in the middle of the screen: signing in, signing up, a new password. */
const props = defineProps<{
  title?: string;
  description?: string;
  skipLabel?: string;
}>();

const text = useText(props, { skipLabel: 'skipToContent' });

defineSlots<{
  /** Your logo or name, above the card. */
  brand?: () => unknown;
  default: () => unknown;
  /** Below the card, such as a link to sign up instead. */
  footer?: () => unknown;
}>();

const mainId = useId();
</script>

<template>
  <div class="cu-auth">
    <SkipLink :target="mainId" :label="text.skipLabel" />
    <header v-if="$slots.brand" class="cu-auth__brand"><slot name="brand" /></header>
    <main :id="mainId" class="cu-auth__main" tabindex="-1">
      <Card>
        <h1 v-if="title" class="cu-auth__title">{{ title }}</h1>
        <p v-if="description" class="cu-auth__description">{{ description }}</p>
        <div class="cu-auth__content"><slot /></div>
      </Card>
    </main>
    <footer v-if="$slots.footer" class="cu-auth__footer"><slot name="footer" /></footer>
  </div>
</template>

<style scoped lang="scss">
.cu-auth {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-5);
  min-height: 100vh;
  padding: var(--space-5) var(--space-4);
  background: var(--color-surface);
  color: var(--color-text);
}

.cu-auth__brand { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); }
.cu-auth__main { width: 100%; max-width: 400px; outline: none; }
.cu-auth__title { margin: 0; font-size: var(--font-size-lg); line-height: var(--line-height-tight); }
.cu-auth__description { margin: var(--space-1) 0 0; color: var(--color-text-muted); font-size: var(--font-size-sm); }
.cu-auth__content:not(:first-child) { margin-top: var(--space-5); }
.cu-auth__footer { color: var(--color-text-muted); font-size: var(--font-size-sm); }
</style>

<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import type { LinkTarget } from '../internal/types';
import { warn } from '../internal/warn';
import VisuallyHidden from './VisuallyHidden.vue';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    /** A path or vue-router location. Uses the app's router when it has one. */
    to?: LinkTarget;
    /** A plain address, which always loads a new page. */
    href?: string;
    /** Opens in a new tab. */
    external?: boolean;
    externalLabel?: string;
    disabled?: boolean;
    underline?: 'always' | 'hover' | 'none';
    /** Drops the link styling, for components that bring their own. */
    unstyled?: boolean;
  }>(),
  {
    disabled: false,
    external: false,
    underline: 'hover',
    unstyled: false,
  }
);

const text = useText(props, { externalLabel: 'opensInNewTab' });

// Registered by `app.use(router)`. Looking it up keeps vue-router optional.
const RouterLink = getCurrentInstance()?.appContext.components.RouterLink;

const usesRouter = computed(
  () => !!RouterLink && props.to !== undefined && !props.external && !props.disabled
);

const address = computed(() => {
  if (props.disabled) return undefined;
  if (props.href !== undefined) return props.href;
  if (typeof props.to === 'string' || props.to === undefined) return props.to;
  warn('Link', 'a route object in `to` needs vue-router. Pass a string, or use `href`.');
  return undefined;
});

const classes = computed(() =>
  props.unstyled ? undefined : ['cu-link', `cu-link--underline-${props.underline}`]
);
</script>

<template>
  <component :is="RouterLink" v-if="usesRouter" :to="to" :class="classes"><slot /></component>
  <a
    v-else
    :href="address"
    :class="classes"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :role="disabled ? 'link' : undefined"
    :aria-disabled="disabled || undefined"
  >
    <slot />
    <VisuallyHidden v-if="external">{{ text.externalLabel }}</VisuallyHidden>
  </a>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-link {
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  text-underline-offset: 2px;

  &:hover { color: var(--color-primary-dark); }
  &:focus-visible { @include focus-ring; }

  &--underline-always { text-decoration: underline; }
  &--underline-hover { text-decoration: none; }
  &--underline-hover:hover { text-decoration: underline; }
  &--underline-none { text-decoration: none; }

  &[aria-disabled='true'] { color: var(--color-text-muted); cursor: not-allowed; text-decoration: none; }
}
</style>

<script setup lang="ts">
import { computed } from 'vue';
import Icon from '../atoms/Icon.vue';
import { statusIcons } from '../internal/status';
import type { IconSource, Status } from '../internal/types';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    variant?: Status;
    title?: string;
    description?: string;
    /** Replaces the icon of the variant. Pass `false` for none. */
    icon?: IconSource | false;
    closable?: boolean;
    closeLabel?: string;
  }>(),
  { variant: 'info', icon: undefined, closable: false }
);

const text = useText(props, { closeLabel: 'close' });

defineEmits<{ (e: 'close'): void }>();
defineSlots<{
  /** Replaces `description`. */
  default?: () => unknown;
  actions?: () => unknown;
}>();

const shownIcon = computed(() => props.icon ?? statusIcons[props.variant]);
</script>

<template>
  <!-- An alert interrupts screen readers when it appears, so only errors are one. -->
  <div class="cu-alert" :class="`cu-alert--${variant}`" :role="variant === 'danger' ? 'alert' : undefined">
    <Icon v-if="shownIcon" class="cu-alert__icon" :name="shownIcon" />
    <div class="cu-alert__content">
      <p v-if="title" class="cu-alert__title">{{ title }}</p>
      <div v-if="description || $slots.default" class="cu-alert__description">
        <slot>{{ description }}</slot>
      </div>
      <div v-if="$slots.actions" class="cu-alert__actions"><slot name="actions" /></div>
    </div>
    <button v-if="closable" type="button" class="cu-alert__close" :aria-label="text.closeLabel" @click="$emit('close')">
      <Icon name="close" size="sm" />
    </button>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-alert {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);

  &--neutral { background: var(--color-surface); color: var(--color-text); }
  &--info { background: var(--color-info-light); color: var(--color-info-dark); }
  &--success { background: var(--color-success-light); color: var(--color-success-dark); }
  &--warning { background: var(--color-warning-light); color: var(--color-warning-dark); }
  &--danger { background: var(--color-danger-light); color: var(--color-danger-dark); }
}

.cu-alert__icon { margin-top: 2px; }
.cu-alert__content { flex: 1; min-width: 0; }
.cu-alert__title { margin: 0; font-weight: var(--font-weight-medium); }
.cu-alert__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-2); }

.cu-alert__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: inherit;
  cursor: pointer;

  &:focus-visible { @include focus-ring; }
}
</style>

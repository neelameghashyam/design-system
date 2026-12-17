<script setup lang="ts">
import { ToastAction, ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport } from 'reka-ui';
import { computed, onMounted, onUnmounted } from 'vue';
import Button from '../atoms/Button.vue';
import Icon from '../atoms/Icon.vue';
import { useToast, useToastState, type Toast } from '../composables/use-toast';
import { statusIcons } from '../internal/status';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    position?: 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
    /** How many to show. The newest win, and older ones come back when there is room. */
    max?: number;
    /** Name of the area for screen readers. F8 moves focus there. */
    label?: string;
    closeLabel?: string;
  }>(),
  { position: 'bottom-end', max: 5 }
);

const text = useText(props, { label: 'notifications', closeLabel: 'close' });

const state = useToastState();
const { remove } = useToast();

const shown = computed(() => state.toasts.slice(-props.max));

onMounted(() => state.toasters++);
onUnmounted(() => state.toasters--);

function duration({ duration, variant }: Toast) {
  return duration ?? (variant === 'danger' ? Infinity : 5000);
}
</script>

<template>
  <ToastProvider :label="text.label" disable-swipe>
    <ToastRoot
      v-for="toast in shown"
      :key="`${toast.id}-${toast.version}`"
      class="cu-toast"
      :class="`cu-toast--${toast.variant ?? 'neutral'}`"
      :type="toast.variant === 'danger' ? 'foreground' : 'background'"
      :duration="duration(toast)"
      open
      @update:open="remove(toast.id)"
    >
      <Icon class="cu-toast__icon" :name="toast.icon ?? statusIcons[toast.variant ?? 'neutral']" />
      <div class="cu-toast__content">
        <ToastTitle class="cu-toast__title">{{ toast.title }}</ToastTitle>
        <ToastDescription v-if="toast.description" class="cu-toast__description">{{ toast.description }}</ToastDescription>
        <ToastAction v-if="toast.action" as-child :alt-text="toast.action.label">
          <Button class="cu-toast__action" variant="link" size="sm" @click="toast.action.onClick()">{{ toast.action.label }}</Button>
        </ToastAction>
      </div>
      <ToastClose class="cu-control__button" :aria-label="text.closeLabel"><Icon name="close" size="sm" /></ToastClose>
    </ToastRoot>
    <ToastViewport class="cu-toaster" :class="`cu-toaster--${position}`" :label="text.label" />
  </ToastProvider>
</template>

<style lang="scss">
@use '../../styles/mixins' as *;

.cu-toaster {
  position: fixed;
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: min(23.75rem, 100vw);
  max-height: 100vh;
  margin: 0;
  padding: var(--space-4);
  overflow-y: auto;
  list-style: none;
  outline: none;

  &:empty { pointer-events: none; }

  &--top-start,
  &--top-center,
  &--top-end { top: 0; }
  &--bottom-start,
  &--bottom-center,
  &--bottom-end { bottom: 0; }

  &--top-start,
  &--bottom-start { inset-inline-start: 0; }
  &--top-center,
  &--bottom-center { left: 50%; transform: translateX(-50%); } // physical on purpose: centred either way
  &--top-end,
  &--bottom-end { inset-inline-end: 0; }
}

.cu-toast {
  --cu-toast-accent: var(--color-text-muted);

  display: flex;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-inline-start: 3px solid var(--cu-toast-accent);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
  animation: cu-toast-in var(--duration-slow) var(--ease-standard);

  &--info { --cu-toast-accent: var(--color-info); }
  &--success { --cu-toast-accent: var(--color-success); }
  &--warning { --cu-toast-accent: var(--color-warning); }
  &--danger { --cu-toast-accent: var(--color-danger); }

  &:focus-visible { @include focus-ring; }
}

.cu-toast__icon { margin-top: 2px; color: var(--cu-toast-accent); }
.cu-toast__content { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.cu-toast__title { font-weight: var(--font-weight-medium); }
.cu-toast__description { color: var(--color-text-muted); }
.cu-toast__action { margin-top: var(--space-1); }

@keyframes cu-toast-in { from { opacity: 0; transform: translateY(0.5rem); } }
</style>

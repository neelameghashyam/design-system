<script setup lang="ts">
/** Behaviour and structure shared by Modal and Drawer. */
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import Icon from '../atoms/Icon.vue';
import VisuallyHidden from '../atoms/VisuallyHidden.vue';
import { currentOpener, restoreFocus } from './return-focus';
import { useText } from './messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Class prefix: `cu-modal` or `cu-drawer`. */
    base: string;
    modifiers?: string[];
    open?: boolean;
    title?: string;
    description?: string;
    dismissible?: boolean;
    closeLabel?: string;
    /** Drops the close button, for dialogs whose footer has one. */
    hideClose?: boolean;
  }>(),
  // Undefined means the app doesn't control it, and the trigger slot does.
  { open: undefined, dismissible: true, hideClose: false }
);

const text = useText(props, { closeLabel: 'close' });

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'close'): void;
}>();

const localOpen = ref(false);
const isOpen = computed(() => props.open ?? localOpen.value);

function setOpen(value: boolean) {
  if (value === isOpen.value) return;
  if (props.open === undefined) localOpen.value = value;
  emit('update:open', value);
  if (!value) emit('close');
}

// A press that starts inside and ends on the backdrop, such as selecting text,
// also counts as a click on the backdrop. Only close when it started there.
let pressedInside = false;

function onPress(event: PointerEvent) {
  pressedInside = event.target !== event.currentTarget;
}

function onBackdropClick() {
  if (!pressedInside && props.dismissible) setOpen(false);
  pressedInside = false;
}

// Remembered when the dialog opens, because Safari often has nothing focused then.
let opener: HTMLElement | null = null;
watch(
  isOpen,
  (open) => {
    if (open && typeof document !== 'undefined') opener = currentOpener();
  },
  { immediate: true, flush: 'sync' }
);

function returnFocus(event: Event) {
  if (restoreFocus(opener)) event.preventDefault();
  opener = null;
}

/** Starts on the dialog itself, so screen readers announce its title first. */
function focusDialog(event: Event) {
  event.preventDefault();
  const dialog = event.target as HTMLElement;
  if (dialog.contains(document.activeElement)) return;
  (dialog.querySelector<HTMLElement>('[autofocus]') ?? dialog).focus();
}
</script>

<template>
  <DialogRoot :open="isOpen" @update:open="setOpen">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        :class="[`${base}-overlay`, 'cu-dialog-overlay']"
        @pointerdown="onPress"
        @click.self="onBackdropClick"
      >
        <DialogContent
          :class="[base, modifiers]"
          aria-modal="true"
          tabindex="-1"
          v-bind="{ ...$attrs, ...(description ? {} : { 'aria-describedby': $attrs['aria-describedby'] }) }"
          @open-auto-focus="focusDialog"
          @close-auto-focus="returnFocus"
          @escape-key-down="(event) => !dismissible && event.preventDefault()"
          @interact-outside.prevent
        >
          <header v-if="title || (dismissible && !hideClose) || $slots.header" :class="[`${base}__header`, 'cu-dialog__header']">
            <slot name="header">
              <div>
                <DialogTitle v-if="title" as="h3">{{ title }}</DialogTitle>
                <DialogDescription v-if="description" class="cu-dialog__description">
                  {{ description }}
                </DialogDescription>
              </div>
            </slot>
            <button
              v-if="dismissible && !hideClose"
              type="button"
              class="cu-control__button cu-dialog__close"
              :class="`${base}__close`"
              :aria-label="text.closeLabel"
              @click="setOpen(false)"
            >
              <Icon name="close" />
            </button>
          </header>
          <VisuallyHidden v-if="!title && $attrs['aria-label']">
            <DialogTitle as="span">{{ $attrs['aria-label'] }}</DialogTitle>
          </VisuallyHidden>
          <div v-if="$slots.default" :class="[`${base}__body`, 'cu-dialog__body']"><slot :close="() => setOpen(false)" /></div>
          <footer v-if="$slots.footer" :class="[`${base}__footer`, 'cu-dialog__footer']">
            <slot name="footer" :close="() => setOpen(false)" />
          </footer>
        </DialogContent>
      </DialogOverlay>
    </DialogPortal>
  </DialogRoot>
</template>

<style lang="scss">
.cu-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  background: var(--color-overlay);

  &[data-state='open'] { animation: cu-fade-in var(--duration-slow) var(--ease-standard); }
  &[data-state='closed'] { animation: cu-fade-out var(--duration-base) var(--ease-standard); }
}

.cu-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);

  h3 { margin: 0; font-size: var(--font-size-lg); line-height: var(--line-height-tight); }
}

.cu-dialog__description {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.cu-dialog__close { margin-inline-start: auto; }
.cu-dialog__body { flex: 1; padding: var(--space-5); overflow-y: auto; }

.cu-dialog__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-border);
}

@keyframes cu-fade-in { from { opacity: 0; } }
@keyframes cu-fade-out { to { opacity: 0; } }
</style>

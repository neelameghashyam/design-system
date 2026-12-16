<script setup lang="ts">
/** Behaviour and structure shared by Modal and Drawer. */
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, ref } from 'vue';
import Icon from '../atoms/Icon.vue';
import VisuallyHidden from '../atoms/VisuallyHidden.vue';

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
  }>(),
  // Undefined means the app doesn't control it, and the trigger slot does.
  { open: undefined, dismissible: true, closeLabel: 'Close' }
);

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
          @escape-key-down="(event) => !dismissible && event.preventDefault()"
          @interact-outside.prevent
        >
          <header v-if="title || dismissible || $slots.header" :class="`${base}__header`">
            <slot name="header">
              <div>
                <DialogTitle v-if="title" as="h3">{{ title }}</DialogTitle>
                <DialogDescription v-if="description" :class="`${base}__description`">
                  {{ description }}
                </DialogDescription>
              </div>
            </slot>
            <button
              v-if="dismissible"
              type="button"
              class="cu-control__button"
              :class="`${base}__close`"
              :aria-label="closeLabel"
              @click="setOpen(false)"
            >
              <Icon name="close" />
            </button>
          </header>
          <VisuallyHidden v-if="!title && $attrs['aria-label']">
            <DialogTitle as="span">{{ $attrs['aria-label'] }}</DialogTitle>
          </VisuallyHidden>
          <div :class="`${base}__body`"><slot :close="() => setOpen(false)" /></div>
          <footer v-if="$slots.footer" :class="`${base}__footer`">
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

@keyframes cu-fade-in { from { opacity: 0; } }
@keyframes cu-fade-out { to { opacity: 0; } }
</style>

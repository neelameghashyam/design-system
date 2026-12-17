<script setup lang="ts">
import Button from '../atoms/Button.vue';
import DialogBase from '../internal/DialogBase.vue';
import { useText } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    /** For actions that can't be undone. Focus then starts on Cancel. */
    danger?: boolean;
    /** Keeps the dialog open and blocks both buttons while the app works. */
    loading?: boolean;
  }>(),
  { danger: false, loading: false }
);

const text = useText(props, { confirmLabel: 'confirm', cancelLabel: 'cancel' });

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  /** The dialog stays open until the app closes it, so it can show `loading`. */
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

defineSlots<{ default?: () => unknown }>();

function cancel() {
  if (props.loading) return;
  emit('update:open', false);
  emit('cancel');
}
</script>

<template>
  <DialogBase
    base="cu-modal"
    role="alertdialog"
    :modifiers="['cu-modal--sm']"
    :open="open"
    :title="title"
    :description="description"
    :dismissible="!loading"
    hide-close
    @update:open="cancel"
  >
    <template v-if="$slots.default" #default><slot /></template>
    <template #footer>
      <!-- A dialog has to start somewhere, and here the safest button is best. -->
      <!-- eslint-disable vuejs-accessibility/no-autofocus -->
      <Button variant="ghost" :disabled="loading" :autofocus="danger || undefined" @click="cancel">
        {{ text.cancelLabel }}
      </Button>
      <Button
        :variant="danger ? 'danger' : 'primary'"
        :loading="loading"
        :autofocus="!danger || undefined"
        @click="$emit('confirm')"
      >
        {{ text.confirmLabel }}
      </Button>
    </template>
  </DialogBase>
</template>

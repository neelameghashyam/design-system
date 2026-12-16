<script setup lang="ts">
withDefaults(defineProps<{ orientation?: 'horizontal' | 'vertical' }>(), {
  orientation: 'horizontal',
});
</script>

<template>
  <div class="cu-field-group" :class="`cu-field-group--${orientation}`" role="group"><slot /></div>
</template>

<style lang="scss">
// Joins the corners and borders of the controls and buttons inside it.
.cu-field-group {
  display: inline-flex;
  max-width: 100%;

  > * { position: relative; }
  > :focus-within,
  > :focus-visible { z-index: 1; }

  &--horizontal {
    > :not(:first-child) { margin-inline-start: -1px; }

    > :not(:first-child),
    > :not(:first-child) .cu-control { border-start-start-radius: 0; border-end-start-radius: 0; }

    > :not(:last-child),
    > :not(:last-child) .cu-control { border-start-end-radius: 0; border-end-end-radius: 0; }
  }

  &--vertical {
    flex-direction: column;

    > :not(:first-child) { margin-top: -1px; }

    > :not(:first-child),
    > :not(:first-child) .cu-control { border-start-start-radius: 0; border-start-end-radius: 0; }

    > :not(:last-child),
    > :not(:last-child) .cu-control { border-end-start-radius: 0; border-end-end-radius: 0; }
  }
}
</style>

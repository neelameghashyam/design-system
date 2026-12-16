<script setup lang="ts">
withDefaults(
  defineProps<{
    /** The id of the control it names. */
    for?: string;
    required?: boolean;
  }>(),
  { required: false }
);
</script>

<template>
  <label class="cu-label" :for="$props.for">
    <slot />
    <!-- Screen readers hear "required" from the control itself. -->
    <span v-if="required" class="cu-label__required" aria-hidden="true">*</span>
  </label>
</template>

<style lang="scss">
.cu-label {
  color: var(--color-text);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
}

.cu-label__required { color: var(--color-danger); }
</style>

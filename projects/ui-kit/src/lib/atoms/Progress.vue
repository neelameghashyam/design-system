<script setup lang="ts">
import { computed } from 'vue';
import type { Size } from '../internal/types';

const props = withDefaults(
  defineProps<{
    /** Leave out when the remaining time is unknown. */
    modelValue?: number;
    max?: number;
    label: string;
    showValue?: boolean;
    size?: Size;
    variant?: 'primary' | 'success' | 'warning' | 'danger';
  }>(),
  { max: 100, showValue: false, size: 'md', variant: 'primary' }
);

const percent = computed(() =>
  props.modelValue === undefined
    ? undefined
    : Math.round((Math.min(Math.max(props.modelValue, 0), props.max) / props.max) * 100)
);
</script>

<template>
  <div class="cu-progress">
    <div
      class="cu-progress__track"
      :class="`cu-progress__track--${size}`"
      role="progressbar"
      :aria-label="label"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="percent"
    >
      <div
        class="cu-progress__bar"
        :class="[
          `cu-progress__bar--${variant}`,
          { 'cu-progress__bar--indeterminate': percent === undefined },
        ]"
        :style="percent === undefined ? undefined : { width: `${percent}%` }"
      />
    </div>
    <span v-if="showValue && percent !== undefined" class="cu-progress__value" aria-hidden="true">
      {{ percent }}%
    </span>
  </div>
</template>

<style scoped lang="scss">
.cu-progress { display: flex; align-items: center; gap: var(--space-3); width: 100%; }

.cu-progress__track {
  flex: 1;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-border);

  &--sm { height: 0.25rem; }
  &--md { height: 0.5rem; }
  &--lg { height: 0.75rem; }
}

.cu-progress__bar {
  height: 100%;
  border-radius: inherit;
  transition: width var(--duration-slow) var(--ease-standard);

  &--primary { background: var(--color-primary); }
  &--success { background: var(--color-success); }
  &--warning { background: var(--color-warning); }
  &--danger { background: var(--color-danger); }

  &--indeterminate { width: 40%; animation: cu-progress-slide 1.2s ease-in-out infinite; }
}

.cu-progress__value {
  min-width: 4ch;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: end;
}

@keyframes cu-progress-slide {
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
}
</style>

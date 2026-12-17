<script setup lang="ts">
import { computed, useId } from 'vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import { useMessages } from '../internal/messages';
import type { Size } from '../internal/types';
import Icon from './Icon.vue';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** The number of stars chosen, from 1. 0 means none yet. */
    modelValue?: number;
    /** How many stars there are. */
    max?: number;
    /** Only shows the rating, which can then have a fraction, such as 3.5. */
    readonly?: boolean;
    disabled?: boolean;
    size?: Size;
    /** Names the stars for screen readers, unless a FormField or `aria-label` does. */
    label?: string;
    error?: string;
  }>(),
  { modelValue: 0, max: 5, readonly: false, disabled: false, size: 'md' }
);

const emit = defineEmits<{ (e: 'update:modelValue', value: number): void }>();

const messages = useMessages();
const { group, name, required, errorId, invalid } = useField(props, { isolate: true });
const groupName = useId();

const stars = computed(() => Array.from({ length: Math.max(0, Math.round(props.max)) }, (_, i) => i + 1));

/** How much of a read-only star is filled, from 0 to 100. */
const fill = (star: number) => Math.round(Math.min(Math.max(props.modelValue - star + 1, 0), 1) * 100);
</script>

<template>
  <span
    v-if="readonly"
    class="cu-rating cu-rating--readonly"
    :class="`cu-rating--${size}`"
    role="img"
    :aria-label="messages.rated(modelValue, stars.length)"
    v-bind="rootAttrs($attrs)"
  >
    <span v-for="star in stars" :key="star" class="cu-rating__star">
      <Icon name="star" :size="size" class="cu-rating__icon" />
      <Icon
        v-if="fill(star) > 0"
        name="star"
        :size="size"
        class="cu-rating__icon cu-rating__icon--on cu-rating__fill"
        :style="{ '--fill': `${100 - fill(star)}%` }"
      />
    </span>
  </span>

  <div v-else class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <div
      class="cu-rating"
      :class="[`cu-rating--${size}`, { 'cu-rating--disabled': disabled }]"
      role="radiogroup"
      v-bind="group({ ...$attrs, 'aria-label': $attrs['aria-label'] ?? label })"
      :aria-required="required || undefined"
      :aria-invalid="invalid || undefined"
      :aria-disabled="disabled || undefined"
    >
      <label v-for="star in stars" :key="star" class="cu-rating__star">
        <input
          type="radio"
          :name="($attrs.name as string) ?? name ?? groupName"
          :value="star"
          :checked="star === modelValue"
          :disabled="disabled"
          :aria-label="messages.stars(star)"
          @change="emit('update:modelValue', star)"
        />
        <Icon name="star" :size="size" class="cu-rating__icon" :class="{ 'cu-rating__icon--on': star <= modelValue }" />
      </label>
    </div>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style scoped lang="scss">
@use '../../styles/mixins' as *;

.cu-rating {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);

  // Bigger stars than icons next to text, so they are easy to press.
  &--sm { --star: 1rem; }
  &--md { --star: 1.375rem; }
  &--lg { --star: 1.875rem; }

  &--disabled { opacity: 0.5; }
}

.cu-rating__star {
  position: relative;
  display: inline-flex;
  cursor: pointer;

  .cu-rating--readonly &,
  .cu-rating--disabled & { cursor: default; }

  // Invisible, but over the star, so touch readers and tests find it there.
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  input:focus-visible + .cu-rating__icon {
    @include focus-ring;
    border-radius: var(--radius-sm);
  }
}

.cu-rating__icon {
  width: var(--star);
  height: var(--star);
  color: var(--color-border-strong);
  transition: color var(--duration-fast) ease;

  // Amber alone is too light on white to see; the darker outline gives it contrast.
  &--on {
    color: var(--color-warning-dark);
    fill: var(--color-warning);
  }
}

// While the mouse is over a star, the stars up to it light up, to show what a press chooses.
.cu-rating:not(.cu-rating--disabled):has(.cu-rating__star:hover) {
  .cu-rating__icon {
    color: var(--color-warning-dark);
    fill: var(--color-warning);
  }

  .cu-rating__star:hover ~ .cu-rating__star .cu-rating__icon {
    color: var(--color-border-strong);
    fill: none;
  }
}

// The filled part of a read-only star, from the start of the reading direction.
.cu-rating__fill {
  position: absolute;
  inset: 0;
  clip-path: inset(0 var(--fill) 0 0);

  &:dir(rtl) { clip-path: inset(0 0 0 var(--fill)); }
}

@media (forced-colors: active) {
  .cu-rating__icon { color: CanvasText; }
  .cu-rating__icon--on { color: Highlight; fill: Highlight; }
}
</style>

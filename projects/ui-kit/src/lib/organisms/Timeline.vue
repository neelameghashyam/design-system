<script setup lang="ts">
import Icon from '../atoms/Icon.vue';
import VisuallyHidden from '../atoms/VisuallyHidden.vue';
import { statusIcons } from '../internal/status';
import type { IconSource, Status } from '../internal/types';

export interface TimelineItem {
  title: string;
  description?: string;
  /** Shown as it is, such as "2 hours ago". */
  time?: string;
  /** The same moment for machines, such as `2026-03-12T09:30`. */
  dateTime?: string;
  icon?: IconSource;
  status?: Status;
  /** Says what the colour means, for people who can't see it. */
  statusLabel?: string;
}

defineProps<{
  /** In the order to show them. */
  items: TimelineItem[];
}>();
defineSlots<{
  /** Content under the title of one item. */
  default?: (props: { item: TimelineItem; index: number }) => unknown;
}>();
</script>

<template>
  <ol class="cu-timeline">
    <li v-for="(item, index) in items" :key="index" class="cu-timeline__item">
      <span class="cu-timeline__marker" :class="`cu-timeline__marker--${item.status ?? 'neutral'}`">
        <Icon v-if="item.icon || item.status" :name="item.icon ?? statusIcons[item.status!]" size="sm" />
      </span>
      <div class="cu-timeline__content">
        <p class="cu-timeline__title">
          {{ item.title }}
          <VisuallyHidden v-if="item.statusLabel">({{ item.statusLabel }})</VisuallyHidden>
        </p>
        <time v-if="item.time" class="cu-timeline__time" :datetime="item.dateTime">{{ item.time }}</time>
        <div v-if="item.description || $slots.default" class="cu-timeline__description">
          <slot :item="item" :index="index">{{ item.description }}</slot>
        </div>
      </div>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.cu-timeline {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

.cu-timeline__item {
  position: relative;
  display: flex;
  gap: var(--space-3);
  padding-bottom: var(--space-5);

  // The line to the next item.
  &:not(:last-child)::before {
    content: '';
    position: absolute;
    top: 1.75rem;
    bottom: 0;
    inset-inline-start: 0.8125rem;
    width: 2px;
    background: var(--color-border);
  }

  &:last-child { padding-bottom: 0; }
}

.cu-timeline__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;

  &--neutral { background: var(--color-surface); color: var(--color-text-muted); box-shadow: inset 0 0 0 2px var(--color-border); }
  &--info { background: var(--color-info-light); color: var(--color-info-dark); }
  &--success { background: var(--color-success-light); color: var(--color-success-dark); }
  &--warning { background: var(--color-warning-light); color: var(--color-warning-dark); }
  &--danger { background: var(--color-danger-light); color: var(--color-danger-dark); }
}

.cu-timeline__content { flex: 1; min-width: 0; padding-top: 3px; }
.cu-timeline__title { margin: 0; font-weight: var(--font-weight-medium); }
.cu-timeline__time { color: var(--color-text-muted); font-size: var(--font-size-xs); }
.cu-timeline__description { margin-top: var(--space-1); color: var(--color-text-muted); }
</style>

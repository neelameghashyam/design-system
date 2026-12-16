<script setup lang="ts" generic="T extends string = string, M extends boolean = false">
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui';
import Icon from '../atoms/Icon.vue';
import type { IconSource } from '../internal/types';

export interface AccordionEntry<V extends string = string> {
  value: V;
  title: string;
  /** Plain text. Use a slot for anything more. */
  content?: string;
  icon?: IconSource;
  disabled?: boolean;
}

withDefaults(
  defineProps<{
    items: AccordionEntry<T>[];
    /** The open item, or an array of them with `multiple`. Optional. */
    modelValue?: M extends true ? T[] : T;
    /** Lets several items be open at once. */
    multiple?: M & boolean;
    /** Level of the titles, to fit the headings of the page around it. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
  }>(),
  { headingLevel: 3 }
);

defineEmits<{ (e: 'update:modelValue', value: M extends true ? T[] : T): void }>();
defineSlots<
  {
    /** The content of every item that has no slot of its own. */
    default?: (props: { item: AccordionEntry<T> }) => unknown;
  } & {
    /** The content of one item. */
    [K in `content-${T}`]?: (props: { item: AccordionEntry<T> }) => unknown;
  }
>();
</script>

<template>
  <AccordionRoot
    class="cu-accordion"
    :type="multiple ? 'multiple' : 'single'"
    collapsible
    :model-value="(modelValue as string)"
    @update:model-value="(value) => $emit('update:modelValue', value as never)"
  >
    <AccordionItem v-for="item in items" :key="item.value" class="cu-accordion__item" :value="item.value" :disabled="item.disabled">
      <AccordionHeader class="cu-accordion__heading" :as="`h${headingLevel}`">
        <AccordionTrigger class="cu-disclosure">
          <Icon v-if="item.icon" :name="item.icon" size="sm" />
          {{ item.title }}
          <Icon class="cu-disclosure__icon" name="chevron-down" size="sm" />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent class="cu-accordion__content">
        <div class="cu-accordion__body">
          <slot v-if="$slots[`content-${item.value}`]" :name="`content-${item.value}`" :item="item" />
          <slot v-else :item="item">{{ item.content }}</slot>
        </div>
      </AccordionContent>
    </AccordionItem>
  </AccordionRoot>
</template>

<style lang="scss">
.cu-accordion { color: var(--color-text); }
.cu-accordion__item { border-bottom: 1px solid var(--color-border); }
.cu-accordion__heading { margin: 0; }

.cu-accordion__content {
  overflow: hidden;

  &[data-state='open'] { animation: cu-accordion-in var(--duration-slow) var(--ease-standard); }
  &[data-state='closed'] { animation: cu-accordion-out var(--duration-base) var(--ease-standard); }
}

.cu-accordion__body {
  padding-bottom: var(--space-4);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

@keyframes cu-accordion-in { from { height: 0; } to { height: var(--reka-accordion-content-height); } }
@keyframes cu-accordion-out { from { height: var(--reka-accordion-content-height); } to { height: 0; } }
</style>

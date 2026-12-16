<script setup lang="ts" generic="T extends OptionValue = string, M extends boolean = false">
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
  ComboboxVirtualizer,
} from 'reka-ui';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import Icon from '../atoms/Icon.vue';
import Spinner from '../atoms/Spinner.vue';
import { rootAttrs } from '../internal/attrs';
import { useField } from '../internal/field';
import { flatten, toGroups, type OptionItem, type Options, type OptionValue } from '../internal/options';
import type { IconSource, Size } from '../internal/types';

/** Longer lists only render the options on screen. */
const VIRTUAL_FROM = 200;
const CREATE = '\u0000create';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** One value, or an array with `multiple`. */
    modelValue?: (M extends true ? T[] : T) | null;
    items?: Options<T>;
    multiple?: M & boolean;
    /**
     * Fetches options for what was typed, instead of filtering `items`. Calls
     * wait until typing pauses, and a newer one aborts the one before it.
     */
    loadItems?: (search: string, context: { signal: AbortSignal }) => Promise<Options<T>>;
    /** Offers to add what was typed when nothing matches it exactly. See `create`. */
    creatable?: boolean;
    loading?: boolean;
    placeholder?: string;
    size?: Size;
    icon?: IconSource;
    disabled?: boolean;
    error?: string;
    emptyText?: string;
    errorText?: string;
    openLabel?: string;
    createLabel?: (search: string) => string;
    removeLabel?: (label: string) => string;
  }>(),
  {
    items: () => [],
    creatable: false,
    loading: false,
    placeholder: 'Search…',
    size: 'md',
    disabled: false,
    emptyText: 'No results',
    errorText: 'Could not load options',
    openLabel: 'Show options',
    createLabel: (search: string) => `Add “${search}”`,
    removeLabel: (label: string) => `Remove ${label}`,
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: M extends true ? T[] : T): void;
  /** The app adds the option, and selects it if it wants to. */
  (e: 'create', search: string): void;
}>();
defineSlots<{ item?: (props: { item: OptionItem<T> }) => unknown }>();

const { control, name, errorId, invalid } = useField(props);

const open = ref(false);
/** What was typed since the list opened. The input itself also shows labels. */
const search = ref('');

// Remote options --------------------------------------------------------------

const loaded = shallowRef<Options<T>>([]);
const fetching = ref(false);
const failed = ref(false);
let request: AbortController | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

function cancel() {
  clearTimeout(timer);
  request?.abort();
  fetching.value = false;
}

async function load() {
  request?.abort();
  const current = (request = new AbortController());
  try {
    const result = await props.loadItems!(search.value, { signal: current.signal });
    if (!current.signal.aborted) loaded.value = result;
  } catch {
    if (!current.signal.aborted) failed.value = true;
  } finally {
    if (!current.signal.aborted) fetching.value = false;
  }
}

watch([open, search], ([isOpen], [wasOpen]) => {
  if (!props.loadItems) return;
  cancel();
  if (!isOpen) return;
  fetching.value = true;
  failed.value = false;
  timer = setTimeout(load, wasOpen ? 250 : 0);
});
onBeforeUnmount(cancel);

// Options ---------------------------------------------------------------------

const source = computed(() => (props.loadItems ? loaded.value : props.items));

// Labels of earlier results, so a chosen option keeps its name when new results arrive.
const known = new Map<T, OptionItem<T>>();
const allItems = computed(() => {
  const items = flatten([...props.items, ...loaded.value]);
  for (const item of items) known.set(item.value, item);
  return items;
});

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();

const groups = computed(() => {
  const query = props.loadItems ? '' : normalize(search.value.trim());
  return toGroups(source.value)
    .map(({ label, items }) => ({
      label,
      items: query ? items.filter((item) => normalize(item.label).includes(query)) : items,
    }))
    .filter(({ items }) => items.length);
});
const visible = computed(() => groups.value.flatMap(({ items }) => items));
const virtual = computed(() => groups.value.length === 1 && !groups.value[0].label && visible.value.length > VIRTUAL_FROM);

const canCreate = computed(() => {
  const text = search.value.trim();
  return props.creatable && !!text && !visible.value.some((item) => normalize(item.label) === normalize(text));
});

// Value -----------------------------------------------------------------------

const labelOf = (value: T) =>
  allItems.value.find((item) => item.value === value)?.label ?? known.get(value)?.label ?? String(value);

const tags = computed(() => (props.multiple ? ((props.modelValue ?? []) as T[]) : []));

function select(value: unknown) {
  if (value === CREATE || (Array.isArray(value) && value.includes(CREATE))) return;
  emit('update:modelValue', value as never);
}

function create() {
  emit('create', search.value.trim());
  search.value = '';
  open.value = false;
}

function remove(value: T) {
  select(tags.value.filter((tag) => tag !== value));
}

function onBackspace() {
  if (!search.value && tags.value.length) remove(tags.value[tags.value.length - 1]);
}

watch(open, (isOpen) => {
  if (!isOpen) search.value = '';
});
</script>

<template>
  <div class="cu-control-wrap" v-bind="rootAttrs($attrs)">
    <ComboboxRoot
      v-model:open="open"
      :model-value="(modelValue as T)"
      :multiple="multiple"
      :name="($attrs.name as string) ?? name"
      :disabled="disabled"
      ignore-filter
      open-on-click
      @update:model-value="select"
    >
      <ComboboxAnchor
        class="cu-control"
        :class="[
          `cu-control--${size}`,
          { 'cu-control--error': invalid, 'cu-control--disabled': disabled, 'cu-control--tags': tags.length },
        ]"
      >
        <Icon v-if="icon" class="cu-input__icon" :name="icon" />
        <span v-for="tag in tags" :key="tag" class="cu-tag">
          {{ labelOf(tag) }}
          <button
            type="button"
            class="cu-tag__remove"
            :aria-label="removeLabel(labelOf(tag))"
            :disabled="disabled"
            @click="remove(tag)"
          >
            <Icon name="close" size="sm" />
          </button>
        </span>
        <ComboboxInput
          class="cu-control__native"
          v-bind="{ ...control($attrs), name: undefined }"
          :placeholder="tags.length ? undefined : placeholder"
          :display-value="(value) => (multiple || value == null || value === '' ? '' : labelOf(value))"
          autocomplete="off"
          @input="search = ($event.target as HTMLInputElement).value"
          @keydown.backspace="onBackspace"
        />
        <Spinner v-if="loading || fetching" size="sm" />
        <ComboboxTrigger class="cu-control__button" :aria-label="openLabel">
          <Icon name="chevron-down" />
        </ComboboxTrigger>
      </ComboboxAnchor>

      <ComboboxPortal>
        <ComboboxContent class="cu-menu cu-menu--match-trigger" position="popper" :side-offset="4">
          <ComboboxViewport class="cu-combobox__viewport">
            <ComboboxVirtualizer
              v-if="virtual"
              v-slot="{ option }"
              :options="visible.map((item) => item.value)"
              :text-content="(value) => labelOf(value as T)"
              :estimate-size="36"
            >
              <ComboboxItem
                class="cu-menu__item"
                :value="option"
                :disabled="allItems.find((item) => item.value === option)?.disabled"
              >
                <span class="cu-menu__check">
                  <ComboboxItemIndicator><Icon name="check" size="sm" /></ComboboxItemIndicator>
                </span>
                <span class="cu-menu__text">{{ labelOf(option as T) }}</span>
              </ComboboxItem>
            </ComboboxVirtualizer>

            <template v-else>
              <ComboboxGroup v-for="(itemGroup, i) in groups" :key="itemGroup.label ?? i">
                <ComboboxLabel v-if="itemGroup.label" class="cu-menu__label">{{ itemGroup.label }}</ComboboxLabel>
                <ComboboxItem
                  v-for="item in itemGroup.items"
                  :key="item.value"
                  class="cu-menu__item"
                  :value="item.value"
                  :disabled="item.disabled"
                  :text-value="item.label"
                >
                  <span class="cu-menu__check">
                    <ComboboxItemIndicator><Icon name="check" size="sm" /></ComboboxItemIndicator>
                  </span>
                  <span class="cu-menu__text">
                    <slot name="item" :item="item">
                      <Icon v-if="item.icon" class="cu-menu__icon" :name="item.icon" />{{ item.label }}
                      <span v-if="item.description" class="cu-menu__description">{{ item.description }}</span>
                    </slot>
                  </span>
                </ComboboxItem>
              </ComboboxGroup>
            </template>

            <ComboboxItem v-if="canCreate" class="cu-menu__item" :value="CREATE" @select.prevent="create">
              <span class="cu-menu__check"><Icon name="plus" size="sm" /></span>
              <span class="cu-menu__text">{{ createLabel(search.trim()) }}</span>
            </ComboboxItem>
            <div v-else-if="!visible.length && !fetching" class="cu-menu__empty" role="status">
              {{ failed ? errorText : emptyText }}
            </div>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>
    <span v-if="error" :id="errorId" class="cu-control-error">{{ error }}</span>
  </div>
</template>

<style lang="scss">
.cu-combobox__viewport { max-height: 300px; overflow-y: auto; }
</style>

<script lang="ts">
import type { MenuItem } from '../internal/menu';

export interface CommandItem extends Pick<
  MenuItem,
  'label' | 'icon' | 'description' | 'shortcut' | 'disabled' | 'to' | 'href' | 'external'
> {
  /** Has to be unique. Also what "recent" remembers. */
  id: string;
  /** Other words people may search for. */
  keywords?: string[];
  onSelect?: () => void;
}

export interface CommandGroup {
  label: string;
  items: CommandItem[];
}

/** Its texts. Each one defaults to the app's messages. */
export interface CommandPaletteLabels {
  title: string;
  placeholder: string;
  recent: string;
  empty: string;
  failed: string;
}

const RECENT_MAX = 5;
</script>

<script setup lang="ts">
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxRoot } from 'reka-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import Icon from '../atoms/Icon.vue';
import Link from '../atoms/Link.vue';
import Spinner from '../atoms/Spinner.vue';
import DialogBase from '../internal/DialogBase.vue';
import MenuItemContent from '../internal/MenuItemContent.vue';
import { useRemote, type Loader } from '../internal/remote';
import { normalize } from '../internal/text';
import { useMessages } from '../internal/messages';

const props = withDefaults(
  defineProps<{
    /** Optional. The keyboard shortcut opens it without this too. */
    open?: boolean;
    groups?: CommandGroup[];
    /** Fetches more groups for what was typed. They come after `groups`. */
    loadGroups?: Loader<CommandGroup[]>;
    /** The letter that opens it together with Ctrl, or ⌘ on a Mac. Pass `false` for none. */
    hotkey?: string | false;
    /** Where to remember recent choices in this browser. Leave out to not remember them. */
    recentKey?: string;
    labels?: Partial<CommandPaletteLabels>;
  }>(),
  { open: undefined, groups: () => [], loadGroups: undefined, hotkey: 'k', recentKey: undefined, labels: undefined }
);

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'select', item: CommandItem): void;
}>();

const messages = useMessages();
const text = computed<CommandPaletteLabels>(() => ({
  title: messages.value.commandsTitle,
  placeholder: messages.value.search,
  recent: messages.value.recent,
  empty: messages.value.noResults,
  failed: messages.value.loadResultsFailed,
  ...props.labels,
}));
const list = useTemplateRef('list');

// Opening ---------------------------------------------------------------------

const localOpen = ref(false);
const isOpen = computed(() => props.open ?? localOpen.value);
const search = ref('');

function setOpen(value: boolean) {
  localOpen.value = value;
  emit('update:open', value);
}

function onKeydown(event: KeyboardEvent) {
  if (!props.hotkey || event.key.toLowerCase() !== props.hotkey.toLowerCase()) return;
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
  event.preventDefault(); // browsers use Ctrl+K for the address bar
  setOpen(!isOpen.value);
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));

watch(isOpen, () => (search.value = ''));

// Recent choices --------------------------------------------------------------

const recentIds = shallowRef<string[]>([]);

// Browsers can refuse storage, and then there is simply nothing recent.
function readRecent(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(props.recentKey!) ?? '[]');
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function remember(id: string) {
  if (!props.recentKey) return;
  recentIds.value = [id, ...readRecent().filter((other) => other !== id)].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(props.recentKey, JSON.stringify(recentIds.value));
  } catch {
    // Kept for as long as this page is open.
  }
}
onMounted(() => {
  if (props.recentKey) recentIds.value = readRecent();
});

// Results ---------------------------------------------------------------------

const { results, loading, failed } = useRemote(() => props.loadGroups, isOpen, search, [] as CommandGroup[]);

const shown = computed<CommandGroup[]>(() => {
  const query = normalize(search.value.trim());
  const matches = ({ label, description, keywords = [] }: CommandItem) =>
    [label, description ?? '', ...keywords].some((word) => normalize(word).includes(query));

  let groups = props.groups;
  if (query) {
    groups = groups.map(({ label, items }) => ({ label, items: items.filter(matches) }));
  } else {
    const all = groups.flatMap(({ items }) => items);
    const recent = recentIds.value.flatMap((id) => all.find((item) => item.id === id) ?? []);
    groups = [
      { label: text.value.recent, items: recent },
      ...groups.map(({ label, items }) => ({ label, items: items.filter((item) => !recent.includes(item)) })),
    ];
  }
  return [...groups, ...results.value].filter(({ items }) => items.length);
});

// Enter then takes the first result, also when results arrive later.
watch([isOpen, shown], async () => {
  if (!isOpen.value) return;
  await nextTick();
  list.value?.highlightFirstItem();
});

function select(item: CommandItem) {
  remember(item.id);
  setOpen(false);
  item.onSelect?.();
  emit('select', item);
}
</script>

<template>
  <DialogBase base="cu-command" :open="isOpen" :aria-label="text.title" hide-close @update:open="setOpen">
    <ListboxRoot ref="list" class="cu-command__root" highlight-on-hover>
      <div class="cu-command__search">
        <Icon name="search" />
        <ListboxFilter
          v-model="search"
          class="cu-control__native"
          :placeholder="text.placeholder"
          :aria-label="text.title"
          auto-focus
          autocomplete="off"
          spellcheck="false"
        />
        <Spinner v-if="loading" size="sm" />
      </div>
      <ListboxContent class="cu-command__list" :aria-label="text.title">
        <ListboxGroup v-for="group in shown" :key="group.label">
          <ListboxGroupLabel class="cu-menu__label">{{ group.label }}</ListboxGroupLabel>
          <ListboxItem
            v-for="item in group.items"
            :key="item.id"
            class="cu-menu__item"
            :value="item.id"
            :disabled="item.disabled"
            :as="item.to !== undefined || item.href !== undefined ? Link : 'div'"
            v-bind="
              item.to !== undefined || item.href !== undefined
                ? { to: item.to, href: item.href, external: item.external, unstyled: true, tabindex: -1 }
                : {}
            "
            @select="select(item)"
          >
            <MenuItemContent :item="item" />
          </ListboxItem>
        </ListboxGroup>
      </ListboxContent>
      <div v-if="!shown.length && !loading" class="cu-menu__empty" role="status">
        {{ failed ? text.failed : text.empty }}
      </div>
    </ListboxRoot>
  </DialogBase>
</template>

<style lang="scss">
.cu-command-overlay {
  align-items: flex-start;
  justify-content: center;
  padding: min(15vh, 7.5rem) var(--space-4) var(--space-4);
}

.cu-command {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 35rem;
  max-height: min(27.5rem, 100%);
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: var(--shadow-lg);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
  outline: none;

  .cu-command__body { display: flex; flex-direction: column; min-height: 0; padding: 0; }
}

.cu-command__root { display: flex; flex-direction: column; min-height: 0; }

.cu-command__search {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 3.25rem;
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-muted);

  .cu-control__native { color: var(--color-text); font-size: var(--font-size-md); }
}

.cu-command__list { padding: var(--space-2); overflow-y: auto; outline: none; }
.cu-command__list:empty { display: none; }
</style>

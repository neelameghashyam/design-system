<script setup lang="ts">
import Icon from '../atoms/Icon.vue';
import Kbd from '../atoms/Kbd.vue';
import type { MenuItem } from './menu';

defineProps<{ item: MenuItem }>();
</script>

<template>
  <Icon v-if="item.icon" :name="item.icon" size="sm" />
  <span class="cu-menu__text">
    {{ item.label }}
    <span v-if="item.description" class="cu-menu__description">{{ item.description }}</span>
  </span>
  <Kbd v-if="item.shortcut" class="cu-menu__shortcut" :keys="item.shortcut" size="sm" />
</template>

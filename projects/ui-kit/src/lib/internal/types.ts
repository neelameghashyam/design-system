import type { Component } from 'vue';
import type { IconName } from './icons';

export type { IconName };
export type Size = 'sm' | 'md' | 'lg';

/** A built-in icon name, or any Vue component that renders an icon. */
export type IconSource = IconName | Component;

/** Where a link goes: a path, or a vue-router location. */
export type LinkTarget = string | Record<string, unknown>;

/** Which side of its trigger a floating panel opens on. It flips when there is no room. */
export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';

/** What a message is about. */
export type Status = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

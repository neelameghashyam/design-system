/**
 * Core UI — Vue 3 Design System
 * Public API surface — everything exported here is what consumers get
 * via `import { X } from '@neelameghashyam/ui-kit'`
 */

// Base styles (bundled into dist/index.css)
import './styles/main.scss';

// Plugin
export { createCoreUi } from './plugin';
export type { CoreUiConfig } from './plugin';
export { defaultMessages } from './lib/internal/messages';
export type { CoreUiMessages, CoreUiSettings } from './lib/internal/messages';

// Utilities
export * from './lib/utils';

// Shared types
export type { Align, IconName, IconSource, LinkTarget, Side, Size, Status } from './lib/internal/types';
export type { MenuGroup, MenuItem, MenuItems } from './lib/internal/menu';
export type { FormErrors, FormSchema } from './lib/internal/form';
export type { NavigationItem } from './lib/internal/navigation';
export type { DateRange } from './lib/internal/dates';
export type { OptionGroup, OptionItem, OptionValue, Options } from './lib/internal/options';

// Composables
export * from './lib/composables';

// Components — Atoms
export * from './lib/atoms';

// Components — Molecules
export * from './lib/molecules';

// Components — Organisms
export * from './lib/organisms';


// Components — Templates
export * from './lib/templates';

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

// Utilities
export * from './lib/utils';

// Shared types
export type { IconName, IconSource, LinkTarget, Size } from './lib/internal/types';
export type { DateRange } from './lib/internal/dates';
export type { OptionGroup, OptionItem, OptionValue, Options } from './lib/internal/options';

// Components — Atoms
export * from './lib/atoms';

// Components — Molecules
export * from './lib/molecules';

// Components — Organisms
export * from './lib/organisms';

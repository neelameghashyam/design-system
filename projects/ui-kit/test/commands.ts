import type { Page } from 'playwright';

declare module 'vitest/browser' {
  interface BrowserCommands {
    /** Emulates media features such as `forcedColors: 'active'`. Pass `null` to reset one. */
    emulateMedia: (media: Parameters<Page['emulateMedia']>[0]) => Promise<void>;
    /** Moves the mouse to a point of the page. */
    movePointer: (x: number, y: number) => Promise<void>;
  }
}

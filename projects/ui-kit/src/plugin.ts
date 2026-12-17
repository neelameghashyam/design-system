import type { App, Plugin } from 'vue';
import { SETTINGS, type CoreUiSettings } from './lib/internal/messages';

export interface CoreUiConfig extends CoreUiSettings {
  /**
   * Colour theme. Sets `data-theme` on the <html> element, which switches the
   * design tokens. Change that attribute at runtime to switch themes.
   */
  theme?: 'light' | 'dark';
}

/**
 * Sets the kit up for an app: `app.use(createCoreUi({ locale: 'de-DE', messages: de }))`.
 * Pass a `reactive()` object to change the locale or messages while the app runs.
 */
export function createCoreUi(config: CoreUiConfig = {}): Plugin {
  return {
    install(app: App) {
      app.provide(SETTINGS, config);
      if (config.theme && typeof document !== 'undefined') {
        document.documentElement.dataset.theme = config.theme;
      }
    },
  };
}

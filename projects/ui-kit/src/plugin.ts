import type { App, Plugin } from 'vue';

export interface CoreUiConfig {
  /**
   * Colour theme. Sets `data-theme` on the <html> element, which switches the
   * design tokens. Change that attribute at runtime to switch themes.
   */
  theme?: 'light' | 'dark';
}

export function createCoreUi(config: CoreUiConfig = {}): Plugin {
  return {
    install(app: App) {
      app.provide('core-ui-config', config);
      if (config.theme && typeof document !== 'undefined') {
        document.documentElement.dataset.theme = config.theme;
      }
    },
  };
}

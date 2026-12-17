import type { Meta, StoryObj } from '@storybook/vue3-vite';

const meta: Meta = { title: 'Design System/Tokens' };

export default meta;
type Story = StoryObj;

/** Finds the variables in the loaded styles, so this page can't fall behind. */
function tokens(prefix: string): string[] {
  const rules = [...document.styleSheets].flatMap((sheet) => {
    try {
      return [...sheet.cssRules];
    } catch {
      return []; // a sheet from another address
    }
  });
  const names = rules.flatMap((rule) =>
    rule instanceof CSSStyleRule && rule.selectorText === ':root' ? [...rule.style] : []
  );
  return [...new Set(names)].filter((name) => name.startsWith(prefix));
}

const row = 'display:flex;align-items:center;gap:16px;font-size:14px;color:var(--color-text);';

const list = (prefix: string, sample: string): Story => ({
  render: () => ({
    setup: () => ({
      names: tokens(prefix),
      value: (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name),
      row,
    }),
    template: `
      <ul style="display:grid;gap:12px;margin:0;padding:0;list-style:none;">
        <li v-for="name in names" :key="name" :style="row">
          ${sample}
          <code>{{ name }}</code>
          <span style="color:var(--color-text-muted);">{{ value(name) }}</span>
        </li>
      </ul>
    `,
  }),
});

export const Colors = list(
  '--color-',
  '<span :style="{ width: \'48px\', height: \'32px\', borderRadius: \'4px\', border: \'1px solid var(--color-border)\', background: `var(${name})` }" />'
);
export const Spacing = list('--space-', '<span :style="{ width: `var(${name})`, height: \'16px\', background: \'var(--color-primary)\' }" />');
export const Radius = list(
  '--radius-',
  '<span :style="{ width: \'48px\', height: \'48px\', border: \'2px solid var(--color-primary)\', borderRadius: `var(${name})` }" />'
);
export const FontSizes = list('--font-size-', '<span :style="{ fontSize: `var(${name})` }">Aa</span>');
export const ControlHeights = list(
  '--control-height-',
  '<span :style="{ width: \'48px\', height: `var(${name})`, border: \'1px solid var(--color-border-strong)\' }" />'
);
export const Shadows = list(
  '--shadow-',
  '<span :style="{ width: \'72px\', height: \'48px\', borderRadius: \'8px\', background: \'var(--color-bg)\', boxShadow: `var(${name})` }" />'
);
export const Layers = list('--z-', '');
export const Durations = list('--duration-', '');

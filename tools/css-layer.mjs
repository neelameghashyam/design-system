/**
 * Puts every style of the kit in the CSS layer `ui-kit`. An app's own CSS, which is
 * usually in no layer, then always wins, whatever its specificity, so overriding a
 * component needs no `!important`.
 *
 * Used by the library build, the tests, Storybook and the playground, so they all
 * show what apps get.
 */
export const LAYER = 'ui-kit';

const KIT_SOURCE = /[\\/]projects[\\/]ui-kit[\\/]src[\\/]/;

/** @returns {import('postcss').Plugin} */
export function cssLayer() {
  return {
    postcssPlugin: 'ui-kit-css-layer',
    Once(root, { AtRule }) {
      const file = root.source?.input.file ?? '';
      if (!KIT_SOURCE.test(file) || root.nodes.length === 0) return;
      if (root.nodes.length === 1 && root.first?.type === 'atrule' && root.first.name === 'layer') return;
      const layer = new AtRule({ name: 'layer', params: LAYER });
      layer.append(root.nodes);
      root.append(layer);
    },
  };
}
cssLayer.postcss = true;

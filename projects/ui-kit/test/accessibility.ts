import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Fails with a readable list when `root` breaks a WCAG 2.2 A/AA rule or an axe
 * best practice. Run it in a browser test: jsdom can't measure colour contrast.
 */
export async function expectAccessible(root: Element = document.body) {
  // Colours must not be measured halfway through a fade.
  for (const animation of document.getAnimations()) {
    if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
  }

  const { violations } = await axe.run(root, {
    rules: {
      // These judge a whole page, and a test shows a single component.
      region: { enabled: false },
      'page-has-heading-one': { enabled: false },
      'landmark-one-main': { enabled: false },
      'heading-order': { enabled: false },
    },
  });

  const problems = violations.flatMap(({ id, help, nodes }) =>
    nodes.map((node) => `${id}: ${help}\n  ${node.html}\n  ${node.any[0]?.message ?? ''}`)
  );
  expect(problems, problems.join('\n')).toEqual([]);
}

import js from '@eslint/js';
import vue from 'eslint-plugin-vue';
import vueA11y from 'eslint-plugin-vuejs-accessibility';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Atomic design: a layer may use its own layer and the ones before it.
const LAYERS = ['atoms', 'molecules', 'organisms', 'templates'];

const layerRules = LAYERS.map((layer, index) => ({
  files: [`projects/ui-kit/src/lib/${layer}/**/*.{ts,vue}`],
  // Stories show components together, so they may use any layer.
  ignores: ['**/*.stories.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: LAYERS.slice(index + 1).map((higher) => `**/${higher}/**`),
            message: `${layer} must not import from a higher layer.`,
          },
          {
            group: ['@neelameghashyam/ui-kit', '**/src/index', '../index', './index'],
            message: 'Import the component file directly, to avoid circular imports.',
          },
        ].filter(({ group }) => group.length > 0),
      },
    ],
  },
}));

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', 'storybook-static/**', 'plan/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],
  ...vueA11y.configs['flat/recommended'],
  {
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_' }],
      // Types already describe optional props.
      'vue/require-default-prop': 'off',
      // Component names match HTML elements on purpose: Button, Header, Footer…
      'vue/multi-word-component-names': 'off',
      'vue/no-reserved-component-names': 'off',
      // Layout is a matter of taste; keep the linter on correctness.
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-self-closing': 'off',
      'vue/html-closing-bracket-newline': 'off',
      'vue/html-indent': 'off',
      'vue/attributes-order': 'off',
      // A label is valid when it is linked by id or wraps its control.
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
    },
  },
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  { files: ['tools/**', '*.mjs', '**/*.config.ts', '**/.storybook/main.ts'], languageOptions: { globals: globals.node } },
  {
    // Labels reach these controls through attributes the rule can't see. The
    // browser tests check the rendered result of every story instead.
    files: ['projects/ui-kit/src/lib/**/*.vue', 'projects/ui-kit/test/*.vue', 'projects/playground/**/*.vue'],
    rules: {
      'vuejs-accessibility/form-control-has-label': 'off',
      // Takes our Link component for the HTML element <link>.
      'vuejs-accessibility/aria-unsupported-elements': 'off',
      'vuejs-accessibility/label-has-for': 'off',
    },
  },
  { files: ['**/*.spec.ts'], rules: { 'vue/one-component-per-file': 'off' } },
  // Story mistakes, such as a story without a name or a wrong import.
  ...storybook.configs['flat/recommended'],
  ...layerRules
);

#!/usr/bin/env node
/**
 * Installs the packed library in a throwaway Vue app, then type-checks and
 * builds that app, and renders it the way a server would. Catches missing files, exports, types and dependencies that
 * this repo would hide, because here the source is always available.
 *
 * Run `npm run build` first.
 */
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const kit = join(root, 'projects/ui-kit');
const { name } = JSON.parse(readFileSync(join(kit, 'package.json'), 'utf8'));
const { devDependencies, dependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

if (!existsSync(join(kit, 'dist/index.mjs'))) {
  console.error('Nothing to check. Run `npm run build` first.');
  process.exit(1);
}

const app = mkdtempSync(join(tmpdir(), 'ui-kit-check-'));
const run = (command, cwd = app) => execSync(command, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString();

const components = ['atoms', 'molecules', 'organisms', 'templates']
  .map((layer) => join(kit, 'src/lib', layer))
  .filter(existsSync)
  .flatMap((dir) => readdirSync(dir))
  .filter((file) => file.endsWith('.vue'))
  .map((file) => file.replace('.vue', ''));

const files = {
  'package.json': JSON.stringify({ name: 'check', private: true, type: 'module' }),
  'index.html': '<div id="app"></div><script type="module" src="/src/main.ts"></script>',
  'vite.config.ts': `import vue from '@vitejs/plugin-vue';\nexport default { plugins: [vue()] };\n`,
  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      lib: ['ES2022', 'DOM', 'DOM.Iterable'],
      types: ['vite/client'],
      strict: true,
      noEmit: true,
      // Off on purpose: the library's own type files must be valid too.
      skipLibCheck: false,
    },
    include: ['src'],
  }),
  'src/main.ts': `
    import { createApp } from 'vue';
    import { createCoreUi } from '${name}';
    import '${name}/styles';
    import App from './App.vue';
    createApp(App).use(createCoreUi({ theme: 'dark' })).mount('#app');
  `,
  'src/App.vue': `
    <script setup lang="ts">
    import { ref } from 'vue';
    import { Button, FormField } from '${name}';
    const email = ref('');
    </script>
    <template>
      <FormField v-model="email" label="Email" />
      <Button variant="primary">Save</Button>
    </template>
  `,
  'src/exports.ts': `
    import { h } from 'vue';
    import { ${components.join(', ')} } from '${name}';
    export const all = [${components.join(', ')}];
    // Fails if the props have lost their types.
    // @ts-expect-error unknown variant
    h(Button, { variant: 'no-such-variant' });
  `,
  // Fails if a component touches the browser before it is mounted.
  'server.mjs': `
    import { createSSRApp, h } from 'vue';
    import { renderToString } from 'vue/server-renderer';
    import * as kit from '${name}';

    const items = [{ value: 'a', label: 'One', title: 'One' }, { value: 'b', label: 'Two', title: 'Two' }];
    const field = (control, props) => h(kit.FormField, { label: 'Field', name: 'field' }, () => h(control, { items, ...props }));
    const page = () =>
      h(kit.DashboardLayout, null, {
        header: () => h(kit.Header, { items, sticky: true }),
        sidebar: () => h(kit.Sidebar, { items, collapsed: false }),
        default: () => [
          h(kit.Form, { modelValue: {} }, () => [
            field(kit.Select), field(kit.Combobox), field(kit.RadioGroup, { modelValue: 'a' }), field(kit.CheckboxGroup),
            field(kit.DatePicker), field(kit.FileUpload), field(kit.PinInput), field(kit.InputTags), field(kit.Slider),
          ]),
          h(kit.Tabs, { items }), h(kit.Accordion, { items }), h(kit.Stepper, { items }), h(kit.Calendar),
          h(kit.DataTable, { columns: [{ key: 'label', label: 'Label' }], rows: items, rowKey: 'value', selected: [], pageSize: 1 }),
          h(kit.Tree, { items }), h(kit.CommandPalette), h(kit.Toaster), h(kit.Modal, { open: true, title: 'Open' }),
        ],
      });

    const html = await renderToString(createSSRApp({ render: page }).use(kit.createCoreUi({ theme: 'dark' })));
    if (!html.includes('cu-table') || !html.includes('cu-tabs')) throw new Error('Parts of the page are missing: ' + html);
  `,
};

try {
  mkdirSync(join(app, 'src'));
  for (const [file, content] of Object.entries(files)) writeFileSync(join(app, file), content);

  const [{ filename }] = JSON.parse(run(`npm pack --json --pack-destination "${app}"`, kit));
  const tools = ['vite', '@vitejs/plugin-vue', 'typescript', 'vue-tsc'].map((tool) => `"${tool}@${devDependencies[tool]}"`);
  run(`npm install --no-audit --no-fund "./${filename}" "vue@${dependencies.vue}" ${tools.join(' ')}`);

  run('npx vue-tsc -p tsconfig.json');
  run('npx vite build');
  run('node server.mjs');
  console.log(`${filename} installs, type-checks, builds and renders on a server in a new app (${components.length} components).`);
} catch (error) {
  console.error(error.stdout?.toString() || error.message);
  process.exitCode = 1;
} finally {
  rmSync(app, { recursive: true, force: true, maxRetries: 5 });
}

# Core UI — Design System

A Vue 3 component library, built as a monorepo with a **Storybook** for isolated
component docs and a **Playground** app for testing components together in real
pages. Structured so it can be published as a private npm package via
**GitHub Packages**.

## Structure

```
core-ds/
├── projects/
│   ├── ui-kit/           # the publishable component library
│   │   ├── .storybook/   # Storybook config
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── atoms/       # the smallest parts: Button, Input, Badge…
│   │       │   ├── molecules/   # atoms that work together: FormField, Select, Modal…
│   │       │   ├── organisms/   # complete parts of a page: Form, DataTable, Header…
│   │       │   ├── templates/   # page frames: DashboardLayout, PageLayout, AuthLayout
│   │       │   ├── composables/ # useToast, useConfirm
│   │       │   └── internal/    # shared code that isn't exported
│   │       ├── docs/            # guides and the tokens page in Storybook
│   │       ├── styles/          # design tokens (_tokens.scss) + base styles
│   │       ├── plugin.ts        # Vue plugin: app.use(createCoreUi())
│   │       └── index.ts         # public API — what gets exported to consumers
│   └── playground/       # a sample app built with ui-kit, with a mock server
├── tools/
│   └── generate.mjs      # scaffolds new components (see below)
└── .github/workflows/    # CI: test pull requests, publish, deploy Storybook
```

## Getting started

Requires Node 22.12 or later.

```bash
npm install

# Storybook — isolated component docs, live reload
npm run storybook          # → http://localhost:6006

# Playground — a real app importing the library, for testing components together
npm run dev                # → http://localhost:5173

# Build the publishable library (dist/)
npm run build

# Run the tests
npx playwright install chromium-headless-shell   # once, for the browser tests
npm test

# Run everything CI runs, except the Storybook build
npm run check
```

| Script | What it checks |
|---|---|
| `npm run lint` | Code problems, accessibility mistakes, and that no layer imports from a higher one |
| `npm run typecheck` | Types, including inside templates |
| `npm run test:unit` | Component behaviour, in jsdom (fast) |
| `npm run test:browser` | Keyboard and focus behaviour, and the accessibility of every story in both themes, in Chromium. Tests are named `*.browser.spec.ts` |
| `npm run size` | Bundle size, against the limits in `.size-limit.json` |
| `npm run check:package` | That the built package installs, type-checks, builds and renders on a server in a new Vue app |

## Adding a new component

Instead of hand-writing boilerplate every time, use the generator:

```bash
npm run generate atoms Rating
npm run generate molecules ColorPicker
npm run generate organisms PricingTable
npm run generate templates SettingsLayout
```

This creates `Component.vue`, `Component.stories.ts` and `Component.spec.ts` in the
right layer folder and adds the export to that layer's `index.ts`. Then:
1. Fill in the template/props/styles in the `.vue` file
2. Add real story variants in the `.stories.ts` file
3. Test its behaviour in the `.spec.ts` file
4. Add a page/section to `projects/playground/src/pages/*Page.vue` if you want
   to see it alongside other components

## Publishing to GitHub Packages

### One-time setup

1. Create a GitHub Personal Access Token (classic) with `write:packages` and
   `read:packages` scopes (Settings → Developer settings → Personal access tokens).
2. Log in locally:
   ```bash
   npm login --registry=https://npm.pkg.github.com
   # username: your GitHub username
   # password: the token you just created
   ```

### Publish automatically (recommended)

`.github/workflows/publish.yml` tests, builds and publishes whenever you push a
git tag starting with `v`. npm doesn't create the tag when the package is in a
subfolder, so commit the new version and tag it yourself:

```bash
cd projects/ui-kit
npm version minor          # or patch / major; prints the new version
cd ../..
git commit -am "Bump ui-kit to 0.4.0"
git tag v0.4.0
git push origin main v0.4.0
```

Add what changed to `projects/ui-kit/CHANGELOG.md` in the same commit. A version with
a hyphen, such as `1.0.0-rc.1`, is published as a prerelease: projects only get it when
they ask for `@neelameghashyam/ui-kit@next`.

No local token is needed: the workflow uses the `GITHUB_TOKEN` that GitHub provides.

### Publish manually

After bumping the version as above:

```bash
npm test
npm run build
npm run publish:package
```

### Installing it in another project

In the consuming project, add a `.npmrc`:
```
@neelameghashyam:registry=https://npm.pkg.github.com
```
Then:
```bash
npm install @neelameghashyam/ui-kit
```
```ts
import { Button, createCoreUi } from '@neelameghashyam/ui-kit';
import '@neelameghashyam/ui-kit/styles';

app.use(createCoreUi());
```

Requires Vue 3.5.22 or later. [The package's README](projects/ui-kit/README.md) lists all
components, and [its changelog](projects/ui-kit/CHANGELOG.md) what changed.

The library styles only its own components. If you want the page itself to match,
add this to your app:

```css
body {
  margin: 0;
  font-family: var(--font-family-base);
  color: var(--color-text);
  background: var(--color-bg);
}
```

### Passing attributes to form controls

`class` and `style` go on the component's outer element. Everything else (`id`,
`name`, `maxlength`, `aria-*`, listeners) goes on the native control.

## Publishing Storybook 

`.github/workflows/storybook.yml` builds Storybook and deploys it to GitHub
Pages on every push to `main`, so your team has a live, browsable component
catalog without hosting anything yourselves.

## Design tokens

All colors, spacing, radii, and typography live in
`projects/ui-kit/src/styles/_tokens.scss` as CSS custom properties. Change
values there and every component updates — this is the single place to apply
your brand.

### Dark theme

```ts
app.use(createCoreUi({ theme: 'dark' }));
```

This sets `data-theme="dark"` on `<html>`. To switch at runtime, change that
attribute: `document.documentElement.dataset.theme = 'light'`. Dark values are in
the `[data-theme='dark']` block of `_tokens.scss`. Use `--color-bg` for
backgrounds that should follow the theme.

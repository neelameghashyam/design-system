# Contributing

## Set up

Node 22.19 or later (`.nvmrc` names the version CI uses).

```bash
npm ci
npx playwright install chromium-headless-shell   # once, for the browser tests
npm run storybook                                # components on their own
npm run dev                                      # the sample app
```

## Make a change

1. Branch from `main`.
2. For a new component, run `npm run generate <layer> <Name>`. A layer may import only
   from its own layer or a lower one: atoms, then molecules, organisms and templates.
3. Meet [the standards](#standards) below.
4. Run `npm run check`. It runs everything CI runs except the other browsers and Storybook.
5. Open a pull request. CI must pass, and it runs the browser tests in Chromium, Firefox
   and WebKit.

To run the browser tests in other browsers locally:

```bash
npx playwright install firefox webkit
BROWSERS=chromium,firefox,webkit npm run test:browser
```

## Standards

Every component:

- **Works with the keyboard alone**, with a visible focus ring, including in Windows
  high-contrast mode.
- **Passes the accessibility checks** in its stories, in the light and dark themes. The
  browser tests run axe over every story.
- **Uses tokens only**: colours, spacing, sizes, radii, shadows and timing come from
  `_tokens.scss`. Sizes are in `rem`, so they follow the reader's font size.
- **Uses logical properties** (`margin-inline-start`, not `margin-left`), so right-to-left
  pages work.
- **Has no fixed English text**: every word on screen comes from a prop, a slot or the
  kit's messages, so apps can translate it.
- **Looks as approved**: screenshot tests compare each story, in both themes, with its
  approved image. See [Screenshots](#screenshots).
- **Has tests** for its events, keys and states. Coverage can't fall below the limits in
  `vitest.config.ts`.
- **Has stories** for its variants and states, and a realistic example.

## Screenshots

CI compares every story with its approved screenshot, in Chromium on Linux. Fonts render
differently on each system, so the approved images come from CI too, and the test skips
on other systems.

When a pull request changes how something looks on purpose:

1. Push the branch.
2. In GitHub, open **Actions → Update screenshots → Run workflow** and pick the branch.
   It takes new screenshots, commits them to the branch and starts CI on that commit.
3. Look at the changed images in the pull request, and wait for CI to pass.

When CI fails on screenshots you didn't mean to change, download the
`screenshot-differences` artifact from the failed run: it shows each difference.

## Versions and releases

The kit follows [semantic versioning](https://semver.org).

| Change | Version |
|---|---|
| Fix that changes no API | patch, `0.5.1` |
| New component, prop, event, slot or token | minor, `0.6.0` |
| Removed or renamed API, or a changed default | major, `2.0.0` (before 1.0.0: minor) |

`api/ui-kit.api.md` records the public API. When a change alters it, CI fails until you
run `npm run api:update` and commit the new file, so every API change is reviewed on
purpose.

**To release**, in a pull request:

1. Raise the version in `projects/ui-kit/package.json`.
2. Describe the release in `projects/ui-kit/CHANGELOG.md` under `## <version>`, with what
   to check when upgrading first. CI fails if the section is missing.
3. Merge. The release workflow runs every check, publishes the package, tags the merge
   commit and writes the GitHub release from the changelog. Don't tag by hand.

A version with a hyphen, such as `1.0.0-rc.1`, is published under `next`: projects get it
only when they ask for `@neelameghashyam/ui-kit@next`.

## Deprecating

Nothing is removed without warning:

1. Mark it with `@deprecated` and what to use instead, in the JSDoc. Editors strike it
   through.
2. Warn once in development with `warn()` from `internal/warn.ts`.
3. List it under "Deprecated" in the changelog.
4. Remove it in the next major version at the earliest.

## Supported browsers

The last two versions of Chrome, Edge, Firefox and Safari, on desktop and mobile.
Older browsers may work, but nothing is tested there.

## Screen readers

Automated checks catch about half of accessibility problems. Before a release that adds
or changes an interactive component, try it with NVDA and Firefox on Windows and with
VoiceOver and Safari on macOS or iOS. Check that its name, role and state are read, and
that messages such as toasts are announced.

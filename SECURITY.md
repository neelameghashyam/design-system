# Security

## Reporting a problem

Please don't open a public issue. Report it privately through
[a security advisory](https://github.com/neelameghashyam/design-system/security/advisories/new).
You get an answer within five working days. A fix is released as a patch version, and
the advisory is published once projects have had time to update.

## Supported versions

Only the latest minor version gets fixes. Before 1.0.0 that means the newest 0.x release.

## What the kit does to stay safe

- It never renders HTML from props or slots as markup: there is no `v-html`.
- Links with `target="_blank"` get `rel="noopener noreferrer"`.
- It has two runtime dependencies, Reka UI and `@internationalized/date`. Dependabot
  proposes updates every week, and CI must pass before they are merged.

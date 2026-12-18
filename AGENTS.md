# AGENTS Rules — hugo-theme-keystack

## Repository Overview

`hugo-theme-keystack` is a Hugo Module theme (`github.com/techstay/hugo-theme-keystack`) supporting English (`en`), Simplified Chinese (`zh`), and Japanese (`ja`).

- Theme defaults live in `hugo.toml`; layouts, partials, shortcodes, and render hooks live in `layouts/`.
- Shared build and Algolia indexing scripts live in `scripts/build.mjs` and `scripts/sync-algolia.mjs`.
- `exampleSite/` is the local development and GitHub Pages demo site; standalone user blogs should start from [`techstay/keystack-starter`](https://github.com/techstay/keystack-starter).

## Release & Tagging Workflow

- **Routine changes**: Commit and push incremental improvements directly to `main` without requiring a version tag.
- **Optional version tags**: Whenever changes are verified and ready for a release milestone, create and push a semantic version tag (e.g., `v1.0.0`, `v1.1.0`). Do not enforce a zero-tag restriction.
- Downstream sites (`techblog`, `keystack-starter`) can track `@main` via `.\UpdateTheme.ps1` or pin an explicit tag (`.\UpdateTheme.ps1 v1.0.0`).

## Verification

Before pushing theme changes:

```sh
node tests/sync.mjs
node tests/site.mjs
```

Keep theme code, comments, documentation updates, and commit messages in standard English (Gitmoji + Conventional Commits), and keep `jj` + Git co-located history clean without orphan or conflicted heads.

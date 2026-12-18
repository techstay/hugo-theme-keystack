<div align="center">

# KeyStack

A multilingual (English, Simplified Chinese, Japanese) mechanical desktop Hugo theme for technical writing.

[![Hugo](https://img.shields.io/badge/Hugo-%E2%89%A50.171.0-7050ED?style=flat-square&logo=hugo&logoColor=white)](https://gohugo.io/)
[![CI](https://img.shields.io/github/actions/workflow/status/techstay/hugo-theme-keystack/test.yml?branch=main&style=flat-square&label=CI)](https://github.com/techstay/hugo-theme-keystack/actions/workflows/test.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-7050ED?style=flat-square&logo=githubpages&logoColor=white)](https://techstay.github.io/hugo-theme-keystack/)
[![Last Commit](https://img.shields.io/github/last-commit/techstay/hugo-theme-keystack?style=flat-square&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/commits/main)
[![Stars](https://img.shields.io/github/stars/techstay/hugo-theme-keystack?style=flat-square&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ea073?style=flat-square)](LICENSE)

[Live Demo](https://techstay.github.io/hugo-theme-keystack/) | [Changelog](CHANGELOG.md) | **English** | [简体中文](README.zh-cn.md)

![KeyStack example site](images/screenshot.png)

</div>

## Features

- **Tactile Mechanical Aesthetic** — Physical keycap shadows, light/dark modes, dynamic accent lighting with WCAG contrast protection, and per-article banner color extraction.
- **Interactive 3D Macropad** — Three.js 3×3 keypad with orbital drag, explode/assemble view, rotary hue/theme dial, blurred WebP preview with CSS lighting, and CSS 3D fallback.
- **Fast Reading & Browsing** — In-place category filtering, list/grid views with mirrored diagonal list covers, staggered 3D View Transitions, sticky TOC, reading progress, and resume support.
- **Developer-Grade Code Blocks** — Language badges, non-selectable line numbers, automatic folding for long snippets (>18 lines), one-click copy, custom dark scrollbars, and FLIP fullscreen mode (`Esc` to shrink back).
- **Technical Writing Extras** — GitHub-style alert blockquotes (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`), KaTeX math, Mermaid diagrams with live theme redraw, and archive activity heatmap.
- **Command Palette & Search** — Press `Ctrl/Cmd + K`, `/`, or `` ` `` for instant offline search, optional Algolia integration, navigation commands, and `/matrix` + `/pipes` terminal toys.
- **Multi-Provider Comments** — Opt-in lazy-loaded support for Giscus, Waline, Twikoo, Utterances, and Disqus.

## One-click deploy

Create a clean Hugo Module blog repository from the official [`keystack-starter`](https://github.com/techstay/keystack-starter) template in one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ftechstay%2Fkeystack-starter&project-name=keystack-blog&repository-name=keystack-blog)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/techstay/keystack-starter)

`keystack-starter` imports `hugo-theme-keystack` via Hugo Modules (`go.mod` + `vercel.json`), automatically resolves the Vercel/Netlify deployment URL (`KEYSTACK_BASE_URL` overrides), and lets you update the theme cleanly without cloning the theme source files. The home RSS feed follows `params.mainSections`.

## Run the example

Use Hugo 0.171.0 or later. No Node.js, npm dependencies, API credentials, database, or Sass compiler are required to build (Node.js 22+ is only used for the test/build helper scripts).

```sh
git clone https://github.com/techstay/hugo-theme-keystack.git
cd hugo-theme-keystack/exampleSite
hugo server
```

Open <http://localhost:1313/> or <http://localhost:1313/zh/>. Run `npm test` to execute the bilingual test suite, or `npm run build` to produce a minified build.

## Install into an existing site

Three.js is loaded automatically from jsDelivr via an import map, so no npm dependencies are required in your site.

### Option 1: Hugo Module (Recommended)

```sh
hugo mod init github.com/<your-username>/<your-site>
```

Add to `hugo.toml`:

```toml
[[module.imports]]
  path = "github.com/techstay/hugo-theme-keystack"
```

Track the latest commit on `main` (Go Modules writes a pinned pseudo-version into `go.mod` — or pass a release tag such as `@v1.0.0`):

```sh
GOPROXY=direct hugo mod get github.com/techstay/hugo-theme-keystack@main
hugo mod tidy
```

### Option 2: Git Submodule

```sh
git submodule add https://github.com/techstay/hugo-theme-keystack.git themes/hugo-theme-keystack
```

Add to `hugo.toml`:

```toml
baseURL = "https://example.org/"
title = "My notes"
theme = "hugo-theme-keystack"
defaultContentLanguage = "en"

[outputs]
home = ["HTML", "RSS", "JSON"]

[pagination]
pagerSize = 12

[params]
author = "Writer"
description = "Notes about software and design."
mainSections = ["posts"]
toc = true
show_update_time = true
share = ["copy"]

[params.footer]
since = 2024
powered = true
count = true
```

Use `content/posts/` for articles, `content/archives/_index.md` for the archive calendar, and `content/about.md` for the About page.

## Configure the theme

See [theme defaults](hugo.toml) for all switches and [the example config](exampleSite/hugo.toml) for overrides. Disable the 3D keypad with `params.keyboard.enable = false` to skip loading Three.js altogether.

- **Identity** — Set `params.lab_name`, `lab_title`, `subtitle.text`, `favicon`, `avatar`, and `banner`. Put images under `static/` (and mirror banners in `assets/` for build-time color extraction).
- **Navigation** — Automatically discovers posts, archives, categories, tags, and About, or override with `[[params.menu]]`. Profile pages use `layout: profile` with `greeting`, `role`, and `picks_title`.
- **Reading & Code** — Font size, theme, hue, list/grid layout, and scroll position persist in browser storage. Native CSS CJK/Latin spacing (`text-autospace: normal`) is enabled by default (`params.autospace = true`). Code blocks highlight out of the box via a built-in `render-codeblock` hook (no `[markup.highlight]` copy required) and include language labels, line numbers, auto-folding (>18 lines), copy, and FLIP fullscreen (`Esc` to exit).
- **Alerts, Math & Visualizations** — GitHub-style alert blockquotes work out of the box. Opt-in per page or globally for KaTeX (`math: true`), MathJax 4 (`math: "mathjax"`), Mermaid (`mermaid: true`), ECharts (`echarts: true`), Chart.js (`chartjs: true`), and Markmap (`markmap: true`). Global diagram bundles are loaded on demand only on pages containing matching code blocks.
- **Shortcodes** — Built-in shortcodes include `details`, `tabs`/`tab`, `spoiler`, `badge`, `card-link`, `grid`, and `bilibili`, with matching `.xml` templates for clean RSS output (see `exampleSite/content/en/posts/shortcodes-showcase.md` and `diagrams-and-charts.md` for live examples).
- **Article extras** — Configure `params.share` (`copy`, `twitter`, `weibo`), `params.article_copyright`, `params.outdate`, and `params.sponsor`.
- **Privacy & Analytics** — Analytics and visitor counters are off by default. Optional production-only support for Google Analytics (`params.google_analytics`), Microsoft Clarity (`params.clarity`), Cloudflare Web Analytics (`params.cloudflare_analytics`), Umami (`params.umami.website_id`), plus footer counters (`params.footer.vercount`, `params.footer.busuanzi`, `params.footer.count`) and `params.icp.icpnumber`.

```toml
[params.outdate]
enable = true
daysAgo = 365

[params.article_copyright]
enable = true
license_type = "by-nc-nd"
[params.article_copyright.content]
author = true
link = true
license = true

[markup.goldmark.extensions.passthrough]
enable = true
[markup.goldmark.extensions.passthrough.delimiters]
block = [['\[', '\]'], ['$$', '$$']]
inline = [['\(', '\)']]
```

## Search and sharing metadata

KeyStack uses the same title and description for search and Open Graph previews.
Set `description` in page front matter. For articles without one, the theme uses a plain-text summary and then the site description.
Set `seoTitle` to customize the page label without changing its visible heading.
The home page uses `params.subtitle.text` when no label is supplied. Later pages include the localized page number.

Override the `seo*` translation keys in your site's locale file to customize collection titles and descriptions.
For individual tags, you can optionally supply a display name and descriptions in `data/tagGuides.yaml`.
Use the tag identifier as the key and your Hugo language IDs for the descriptions.

```yaml
api:
  name: API
  en: "Notes on designing and maintaining APIs."
```

## Interface translations

Hugo loads [English](i18n/en.toml), [Simplified Chinese](i18n/zh.toml), and [Japanese](i18n/ja.toml) strings for both templates and browser controls. The theme also mounts the Chinese table as `zh-CN`, `zh-Hans`, and `zh-Hans-CN`, the English table as `en-US` and `en-GB`, and the Japanese table as `ja-JP`.

To customize the demo's Chinese UI, create `i18n/zh-CN.toml` in your site. Match the locale in your site configuration. Only include the entries you want to change.

```toml
latest = "近期文章"
copy = "复制代码"
```

To add a language, copy the English table to your site's `i18n/<locale>.toml`, translate the values and preserve the placeholders. Add a short switcher label such as `languageFr = "FR"` to the source languages. Run `hugo --printI18nWarnings` to check coverage.

## Search and commands

Press `Ctrl/Cmd + K` or `/` to search, or `` ` `` for commands (including `/random`, `/theme`, `/matrix`, `/pipes`, and navigation shortcuts). The local index covers titles, tags, categories, and article text. Set `excludeFromSearch: true` to omit a page from search and random selection.

Algolia is optional — only place a restricted **search-only** key in public configuration:

```toml
[params.algolia_search]
enable = true
appID = "YOUR_APP_ID"
apiKey = "YOUR_SEARCH_ONLY_KEY"
indexName = "posts-en"
[params.algolia_search.hits]
per_page = 10
[languages.zh.params.algolia_search]
indexName = "posts-zh"
```

## Comments

All providers are opt-in and lazy-loaded when selected. Supported providers: `giscus`, `waline`, `twikoo`, `utterances`, and `disqus`. Set `comments: false` on individual pages or `params.comment.enable = false` site-wide.

```toml
[params.comment]
default = "giscus"

[params.giscus]
enable = true
repo = "OWNER/REPO"
repoId = "REPOSITORY_ID"
category = "Announcements"
categoryId = "CATEGORY_ID"
mapping = "pathname"
inputPosition = "bottom"
[params.giscus.theme]
light = "light"
dark = "dark"
```

## GitHub Pages demo

The repository includes `.github/workflows/pages.yml` to build and deploy `exampleSite` automatically on pushes to `main` (or via manual dispatch). In your repository settings, set **Settings → Pages → Source** to **GitHub Actions**.

## Star History

<a href="https://www.star-history.com/#techstay/hugo-theme-keystack&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date" />
  </picture>
</a>

## License

[MIT](LICENSE). The 3D keyboard uses Three.js under its MIT license.

## Deployment and dependency checks

Set `adsense.enable` and `adsense.client` under site params to enable AdSense. Remove previous manual ad scripts. Set `HUGO_DEPLOY_ENV=preview` for preview builds to omit ads, analytics and visitor counts.

Run `node <theme>/scripts/sync-algolia.mjs --dry-run` from the built site root. Supply `ALGOLIA_APP_ID` and `ALGOLIA_WRITE_API_KEY` only in private deployment settings. Automatic writes require Vercel or Netlify production, or `ALGOLIA_SYNC_PRODUCTION=true` on other runners. Use `--force` only for intentional manual uploads.

Run `node scripts/check-dependencies.mjs` from the theme root to check npm versions and CDN integrity. The weekly workflow reports drift without publishing changes.

Use `node scripts/check-dependencies.mjs --site ../my-blog` to include site YAML and TOML CDN pins. Deprecated direct packages, inconsistent pins, stale versions and failed integrity checks fail the audit. Packages without a stable release for two years, selected polyfills and older child dependency ranges are advisory. These checks examine declarations, not the contents of prebuilt bundles.

Use `examples/vercel.json` for a module deployment. Merge the optional `examples/markup.toml` into the site config and enable raw HTML only for trusted content. From the site root, `node <theme>/scripts/build.mjs --dry-run` builds and checks `public/search-manifest.json` without uploading. Only enabled indexes are included. The upload key needs permission to copy settings, synonyms and rules, write temporary indexes, move them and delete failed staging indexes.

Set `BROWSER_TEST=1` when running `node tests/site.mjs` from the theme to include Chrome checks via uv and Playwright.

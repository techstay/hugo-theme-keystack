<div align="center">

# KeyStack

A bilingual mechanical desktop Hugo theme for technical writing.

[![Hugo](https://img.shields.io/badge/Hugo-%E2%89%A50.171.0-7050ED?style=flat-square&logo=hugo&logoColor=white)](https://gohugo.io/)
[![CI](https://img.shields.io/github/actions/workflow/status/techstay/hugo-theme-keystack/test.yml?branch=main&style=flat-square&label=CI)](https://github.com/techstay/hugo-theme-keystack/actions/workflows/test.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-7050ED?style=flat-square&logo=githubpages&logoColor=white)](https://techstay.github.io/hugo-theme-keystack/)
[![Release](https://img.shields.io/github/v/tag/techstay/hugo-theme-keystack?style=flat-square&label=version&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/tags)
[![Stars](https://img.shields.io/github/stars/techstay/hugo-theme-keystack?style=flat-square&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ea073?style=flat-square)](LICENSE)

[Live Demo](https://techstay.github.io/hugo-theme-keystack/) | [Changelog](CHANGELOG.md) | **English** | [简体中文](README.zh-cn.md)

![KeyStack example site](images/screenshot.png)

</div>

## Features

- **Tactile Mechanical Aesthetic** — Physical keycap shadows, light/dark modes, dynamic accent lighting with WCAG contrast protection, and per-article banner color extraction.
- **Interactive 3D Macropad** — Three.js 3×3 keypad with orbital drag, explode/assemble view, rotary hue/theme dial, dual-layer blurred placeholder, and CSS 3D fallback.
- **Fast Reading & Browsing** — In-place category filtering, list/grid views with mirrored diagonal list covers, staggered 3D View Transitions, sticky TOC, reading progress, and resume support.
- **Developer-Grade Code Blocks** — Language badges, non-selectable line numbers, automatic folding for long snippets (>18 lines), one-click copy, custom dark scrollbars, and FLIP fullscreen mode (`Esc` to shrink back).
- **Technical Writing Extras** — GitHub-style alert blockquotes (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`), KaTeX math, Mermaid diagrams with live theme redraw, and archive activity heatmap.
- **Command Palette & Search** — Press `Ctrl/Cmd + K`, `/`, or `` ` `` for instant offline search, optional Algolia integration, navigation commands, and `/matrix` + `/pipes` terminal toys.
- **Multi-Provider Comments** — Opt-in lazy-loaded support for Giscus, Waline, Twikoo, Utterances, and Disqus.

## One-click deploy

Launch a working copy of the example site in one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ftechstay%2Fhugo-theme-keystack&root-directory=exampleSite&project-name=keystack-blog&repository-name=keystack-blog)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/techstay/hugo-theme-keystack)

Set `KEYSTACK_BASE_URL` to override the deployment URL on Vercel or Netlify. Include the scheme and any path prefix. The home RSS feed follows `params.mainSections`.

## Run the example

Use Hugo 0.171.0 or later, Node.js 22 or later, and npm. No API credentials, database, or Sass compiler are required.

```sh
git clone https://github.com/techstay/hugo-theme-keystack.git
cd hugo-theme-keystack/exampleSite
npm ci
npm run dev
```

Open <http://localhost:1313/> or <http://localhost:1313/zh/>. Run `npm test` to execute the bilingual test suite, or `npm run build` to produce a minified build.

## Install into an existing site

Keep `three` installed in your **site** so Hugo's built-in esbuild can bundle the 3D keypad.

### Option 1: Hugo Module (Recommended)

```sh
hugo mod init github.com/<your-username>/<your-site>
npm install --save-exact three@0.180.0
```

Add to `hugo.toml`:

```toml
[[module.imports]]
  path = "github.com/techstay/hugo-theme-keystack"
```

### Option 2: Git Submodule

```sh
git submodule add https://github.com/techstay/hugo-theme-keystack.git themes/hugo-theme-keystack
npm install --save-exact three@0.180.0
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

See [theme defaults](hugo.toml) for all switches and [the example config](exampleSite/hugo.toml) for overrides. Disable the 3D keypad with `params.keyboard.enable = false` to skip the Three.js bundle and build without Node dependencies.

- **Identity** — Set `params.lab_name`, `lab_title`, `subtitle.text`, `favicon`, `avatar`, and `banner`. Put images under `static/` (and mirror banners in `assets/` for build-time color extraction).
- **Navigation** — Automatically discovers posts, archives, categories, tags, and About, or override with `[[params.menu]]`. Profile pages use `layout: profile` with `greeting`, `role`, and `picks_title`.
- **Reading & Code** — Font size, theme, hue, list/grid layout, and scroll position persist in browser storage. Code blocks support language labels, line numbers, auto-folding (>18 lines), copy, and FLIP fullscreen (`Esc` to exit).
- **Alerts, Math & Visualizations** — GitHub-style alert blockquotes work out of the box. Opt-in per page or globally for KaTeX (`math: true`), MathJax 3 (`math: "mathjax"`), Mermaid (`mermaid: true`), ECharts (`echarts: true`), Chart.js (`chartjs: true`), and Markmap (`markmap: true`).
- **Shortcodes** — Built-in shortcodes include `details`, `tabs`/`tab`, `spoiler`, `badge`, `card-link`, `grid`, and `bilibili` (see `exampleSite/content/en/posts/concurrency.md` for live examples).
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

## Interface translations

Hugo loads [English](i18n/en.toml) and [Simplified Chinese](i18n/zh.toml) strings for both templates and browser controls. The theme also mounts the Chinese table as `zh-CN`, `zh-Hans`, and `zh-Hans-CN`, and the English table as `en-US` and `en-GB`.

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

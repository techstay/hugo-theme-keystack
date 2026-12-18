---
title: "KeyStack Feature Checklist & Quick Start"
date: 2026-03-15
categories: ["Guide"]
tags: ["KeyStack", "Layout"]
description: "Overview of KeyStack's core desktop interactions, theme controls, search palette, and links to every live feature test post."
---

Use this site as a visual regression checklist whenever you customize or upgrade KeyStack. This post covers the core shell, navigation, search palette, reading controls, and links to each dedicated feature showcase.

<!--more-->

## Desktop & Shell Controls

Check these interactive elements right from the header and home page:

- **3D Mechanical Keypad** — Drag on the home page to orbit 360°, click **Explode** to inspect layers, scroll or drag the top-right dial to tune the accent hue, or click the dial to toggle light/dark mode.
- **Wave Language Switcher** — Click the language key in the header to switch between English, Chinese, and Japanese. Press <kbd>Esc</kbd> to dismiss it cleanly without trapping keyboard focus.
- **In-Place Feed Filtering** — On the home page, switch between list and grid layouts or click category filter chips without reloading the 3D keypad canvas.
- **Archive Activity Heatmap** — Visit the Archives page to verify multi-year switching (`2026`, `2025`, `2024`) and click any highlighted day to filter posts for that date.

## Command Palette & Search

Press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>Cmd</kbd> + <kbd>K</kbd> on macOS), <kbd>/</kbd>, or <kbd>`</kbd> to open the modal command palette:

| Input | Expected behavior |
| --- | --- |
| `mermaid` or `shortcodes` | Instant offline full-text search across titles, tags, categories, and body text |
| `/theme` | Toggle light and dark mode immediately |
| `/random` | Jump to a random post |
| `/matrix` | Launch the full-screen digital rain terminal toy (`Esc` to close) |
| `/pipes` | Launch the neon pipes terminal toy (`Esc` to close) |
| `neofetch` | Display KeyStack runtime summary and localized post count |

## Reading Bar & Typography

Use the controls at the top of this article sheet to verify reading state persistence:

1. Click **A−** / **A+** to adjust prose font size and reload to confirm persistence.
2. Scroll down to watch the top reading progress bar and sticky table of contents highlight active headings.
3. Native CSS CJK/Latin autospace (`text-autospace: normal`) is enabled by default via `params.autospace = true` — for example: KeyStack支持Hugo 0.172与原生CSS排版，无需加载pangu.js脚本。

## Dedicated Test Posts

Inspect every major capability across the remaining showcase posts:

- **Shortcodes Showcase** — All 7 built-in shortcodes (`badge`, `details`, `tabs`/`tab`, `spoiler`, `card-link`, `grid`, `bilibili`) and clean RSS output.
- **Diagrams & Charts** — Mermaid 13, ECharts 6, Chart.js 4, and Markmap 1 loaded strictly on demand.
- **Code Blocks & Typography** — Built-in syntax highlighting, >18-line auto-folding, FLIP fullscreen, 5 GitHub alerts, tables, footnotes, and image zoom lightbox.
- **Math with KaTeX** — Fast client-side TeX typesetting via KaTeX.
- **MathJax 4 & Page Options** — MathJax 4 fallback, outdated-post banner, single-column `toc: false`, and `comments: false`.

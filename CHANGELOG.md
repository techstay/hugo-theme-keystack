# Changelog

All notable changes to KeyStack are documented in this file.

## [v0.1.1] - 2026-12-15

### Changed
- Reduced the keyboard preview from two WebP files (21,606 bytes) to one 200 × 175 WebP (4,518 bytes) with CSS key and edge lighting.

## [v0.1.0] - 2026-12-15

### Added
- Bilingual (English / Simplified Chinese) Hugo theme with tactile mechanical keycap styling and light/dark modes.
- Interactive 3D Three.js 3×3 macropad with orbital rotation, explode/assemble view, rotary hue/theme dial, keyboard shortcut sync, and dual-layer dynamic-hue blurred placeholder (`pad-base.webp` + `pad-glow.webp`).
- Dynamic accent lighting with WCAG contrast protection and automatic per-article banner color extraction.
- In-place category filtering, list/grid views with mirrored diagonal list covers, and paginated feeds.
- Code block enhancements: language badges, non-selectable line numbers, automatic folding for long snippets (>18 lines), copy button, custom dark scrollbars, and FLIP-animated fullscreen mode (`Esc` to exit).
- Command palette (`Ctrl/Cmd + K`, `/`, `` ` ``) with local + optional Algolia search, plus `/matrix` and `/pipes` terminal toys.
- Archive activity heatmap (light and dark palettes), GitHub-style alert blockquotes, KaTeX math, Mermaid auto-redraw on theme switch, and multi-provider comments (Giscus, Waline, Twikoo, Utterances, Disqus).
- Automated bilingual test suite (`tests/site.mjs`), GitHub Actions CI (`test.yml`), GitHub Pages demo workflow (`pages.yml`), and one-click Vercel/Netlify deployment configs.

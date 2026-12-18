---
title: "Diagrams, Charts & Mind Maps"
date: 2026-01-18
categories: ["Features"]
tags: ["Charts", "Mermaid"]
mermaid: true
echarts: true
chartjs: true
markmap: true
description: "Live test page for Mermaid 13, ECharts 6, Chart.js 4, and Markmap 1 with on-demand loading and light/dark theme redraw."
---

KeyStack supports four visualization engines directly from fenced Markdown code blocks: **Mermaid 13**, **ECharts 6**, **Chart.js 4**, and **Markmap 1**. Toggle light/dark mode in the header to verify automatic theme redrawing.

<!--more-->

## Mermaid 13 (Flowchart & Sequence)

Flowchart showing KeyStack's build and on-demand script loading pipeline:

```mermaid
flowchart LR
  MD[Markdown Post] --> Hook[render-codeblock.html]
  Hook -->|Diagram block| Store[.Page.Store flag]
  Hook -->|Regular code| Chroma[Built-in Chroma highlight]
  Store --> Enhance[enhancements.html]
  Enhance --> CDN[Load only required CDN bundles]
```

Sequence diagram verifying multiple Mermaid diagrams on the same page:

```mermaid
sequenceDiagram
  participant Reader
  participant Browser
  participant Algolia
  Reader->>Browser: Press Ctrl+K and type query
  Browser-->>Reader: Instant local index.json results
  Browser->>Algolia: Optional debounced query
  Algolia-->>Browser: Ranked hits verified against local index
```

## ECharts 6 (Responsive Bar Chart)

Resize the viewport or switch between light and dark themes to confirm `ResizeObserver` and live theme re-initialization:

```echarts
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["HTML", "CSS", "JS", "WebP Pad"] },
  "yAxis": { "type": "value", "name": "KB (gzip)" },
  "series": [
    {
      "name": "Payload",
      "type": "bar",
      "data": [6, 9, 8, 5],
      "itemStyle": { "color": "#7050ed", "borderRadius": [6, 6, 0, 0] }
    }
  ]
}
```

## Chart.js 4 (Line Chart with Dark-Mode Rebuild)

Chart.js instances automatically destroy and rebuild with updated CSS `--ink` and `--line` tokens whenever you switch themes:

```chartjs
{
  "type": "line",
  "data": {
    "labels": ["Q1", "Q2", "Q3", "Q4"],
    "datasets": [
      {
        "label": "Build Time (ms)",
        "data": [420, 310, 240, 195],
        "borderColor": "#7050ed",
        "backgroundColor": "rgba(112, 80, 237, 0.18)",
        "tension": 0.35,
        "fill": true
      }
    ]
  },
  "options": {
    "responsive": true,
    "maintainAspectRatio": false
  }
}
```

## Markmap 1 (Native ESM Mind Map)

Interactive zoomable and collapsible mind map powered by `@markmap/autoloader@1.x`:

```markmap
# KeyStack Visualizations
## Diagrams
- Mermaid 13
  - Flowchart
  - Sequence
- Markmap 1
  - Native ES Module
  - Collapsible Branches
## Data Charts
- ECharts 6
  - ResizeObserver
  - Live Dark Theme
- Chart.js 4
  - Token-Aware Rebuild
```

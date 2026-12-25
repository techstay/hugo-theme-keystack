---
title: "Built-in Shortcodes Showcase"
date: 2026-02-20
categories: ["Features"]
tags: ["Shortcodes", "RSS"]
description: "Live test page covering all seven KeyStack shortcodes—badge, details, tabs, spoiler, card-link, grid, and bilibili—plus clean RSS XML output."
---

KeyStack ships seven built-in shortcodes with matching `.xml` templates so RSS feeds stay clean without leaking interactive widgets or raw iframes. {{< badge "7 Shortcodes" "tip" >}}

<!--more-->

## Badges (`badge`)

Inline status badges support five built-in variants:

- Default accent: {{< badge "KeyStack" >}}
- Note: {{< badge "Info" "note" >}}
- Tip: {{< badge "Ready" "tip" >}}
- Warning: {{< badge "Beta" "warning" >}}
- Caution: {{< badge "Breaking" "caution" >}}

## Collapsible Panels (`details`)

{{< details "Click to expand a collapsed panel" >}}
Supports full Markdown inside the body, including **bold text**, inline `code`, and lists:

- Works natively with `<details>` / `<summary>` (zero JavaScript required).
- Renders as clean expanded prose in RSS feeds via `details.xml`.
{{< /details >}}

{{< details title="Panel open by default (open=\"true\")" open="true" >}}
Pass `open="true"` when important context should be visible immediately on load while still allowing readers to fold it away.
{{< /details >}}

## Tabbed Code & Content (`tabs` / `tab`)

Click a tab or focus a tab button and press <kbd>←</kbd> / <kbd>→</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> to test WAI-ARIA keyboard navigation:

{{< tabs >}}
{{< tab "Python" >}}
```python
import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} ready"

async def main() -> None:
    results = await asyncio.gather(fetch("cache", 0.2), fetch("index", 0.2))
    print(results)

asyncio.run(main())
```
{{< /tab >}}
{{< tab "Go" >}}
```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	for _, name := range []string{"cache", "index"} {
		wg.Add(1)
		go func(n string) {
			defer wg.Done()
			fmt.Println(n, "ready")
		}(name)
	}
	wg.Wait()
}
```
{{< /tab >}}
{{< tab "Rust" >}}
```rust
fn main() {
    let items = ["cache", "index"];
    for item in items {
        println!("{item} ready");
    }
}
```
{{< /tab >}}
{{< /tabs >}}

## Inline Spoiler (`spoiler`)

Hover or click to reveal hidden inline text (and click again to re-hide): KeyStack loads Mermaid, ECharts, Chart.js, and Markmap {{< spoiler >}}only on pages that actually contain those code blocks{{< /spoiler >}}.

## Link Cards & Responsive Grid (`grid` + `card-link`)

Two-column card grid (`cols="2"`):

{{< grid cols="2" >}}
{{< card-link title="KeyStack on GitHub" url="https://github.com/techstay/hugo-theme-keystack" desc="Source code, issue tracker, and zero-tag Hugo Module updates." >}}
{{< card-link title="Hugo Documentation" url="https://gohugo.io/documentation/" desc="Static site generator powering KeyStack." >}}
{{< /grid >}}

Three-column card grid (`cols="3"`):

{{< grid cols="3" >}}
{{< card-link title="Diagrams & Charts" url="../diagrams-and-charts/" desc="Mermaid 13, ECharts 6, Chart.js 4, and Markmap 1." >}}
{{< card-link title="Code & Typography" url="../code-and-typography/" desc="Alerts, auto-folding code blocks, and lightbox zoom." >}}
{{< card-link title="Math with KaTeX" url="../math-katex/" desc="Fast inline and block TeX equations." >}}
{{< /grid >}}

## Bilibili Video Embed (`bilibili`)

Embeds a responsive 16:9 lazy-loaded player in HTML and degrades to a plain watch link in RSS feeds (`bilibili.xml`):

{{< bilibili bvid="BV1GJ411x7h7" p="1" >}}

## Adaptive Gallery (`gallery`)

By default `{{</* gallery */>}}` uses a justified equal-height row layout that reads each image's real aspect ratio (`naturalWidth / naturalHeight`), displays a hover caption pill, and opens KeyStack's multi-image lightbox. Pass `cols="2"` (or positional `2`) when you prefer a uniform fixed-column grid:

{{< gallery >}}
![KeyStack content and delivery pipeline](/img/keystack-flow.svg)
![Portrait 3:4 aspect card](/img/gallery-portrait.svg)
![Square 1:1 aspect card](/img/gallery-square.svg)
{{< /gallery >}}

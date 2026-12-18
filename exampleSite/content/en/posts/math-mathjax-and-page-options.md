---
title: "MathJax 4 & Page-Level Options"
date: 2024-06-01
categories: ["Guide"]
tags: ["Math", "Layout"]
math: "mathjax"
toc: false
comments: false
description: "Verifies MathJax 4 per-page switching, single-column layout (toc: false), disabled comments (comments: false), and the outdated-post notice."
---

This post combines four page-level overrides so you can verify them all in one place: `math: "mathjax"`, `toc: false`, `comments: false`, and an older date (`2024-06-01`) that triggers the outdated-content banner.

<!--more-->

## What to Check on This Page

1. **Outdated-post banner** — Because `params.outdate.enable = true` and `daysAgo = 365`, a warning callout should appear right at the top of the article body.
2. **Single-column layout (`toc: false`)** — The right-hand TOC sidebar is omitted and `.reader.single-column` centers the article sheet cleanly.
3. **Disabled comments (`comments: false`)** — Even when comment providers are enabled globally, no comment section renders below this post.
4. **Archive heatmap year range** — The `2024-06-01` publish date populates the `2024` option in the Archives calendar selector.

## MathJax 4 Verification

Setting `math: "mathjax"` in front matter loads `mathjax@4.x` instead of KaTeX for this post only.

Inline test: Given a linear transformation $T: \mathbb{R}^n \to \mathbb{R}^m$, the rank–nullity theorem states \(\operatorname{rank}(T) + \operatorname{nullity}(T) = n\).

Display equation test:

$$
\det(\mathbf{I} + \mathbf{A}\mathbf{B}) = \det(\mathbf{I} + \mathbf{B}\mathbf{A})
$$

$$
\sum_{k=0}^{\infty} \frac{x^k}{k!} = e^x, \qquad \forall x \in \mathbb{C}
$$

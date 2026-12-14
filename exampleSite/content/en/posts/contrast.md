---
title: "Design in two modes"
date: 2024-08-12
categories: ["Design"]
tags: ["CSS"]
---

Choose colors by purpose. A muted label should still be readable in both modes.

<!--more-->

## Try it

```css
:root { --ink: #202127; }
[data-mode="dark"] { --ink: #f5f4ef; }
```

## One more step

Change one value, predict the result, then run it again.

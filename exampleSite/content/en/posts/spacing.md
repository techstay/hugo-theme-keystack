---
title: "A fluid margin"
date: 2025-06-12
categories: ["Design"]
tags: ["CSS"]
---

Give the margin a lower bound for phones and an upper bound for wide displays.

<!--more-->

## Try it

```css
main { padding-inline: clamp(16px, 5vw, 64px); }
```

## One more step

Change one value, predict the result, then run it again.

---
title: "Keep a prefix"
date: 2024-07-12
categories: ["Code"]
tags: ["Data"]
comments: false
toc: false
---

Resolve a relative filename against a directory URL. Compare the result with a leading slash.

<!--more-->

## Try it

```js
new URL("index.json", "https://example.org/notes/").pathname;
```

## One more step

Change one value, predict the result, then run it again.

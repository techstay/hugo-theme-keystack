---
title: "Measure the wait"
date: 2025-09-12
categories: ["Code"]
tags: ["Timing"]
---

A slow request and a slow screen can feel identical. Time the network and the paint separately.

<!--more-->

## Try it

```js
performance.mark("start");
await fetch("/index.json");
performance.measure("index", "start");
```

## One more step

Change one value, predict the result, then run it again.

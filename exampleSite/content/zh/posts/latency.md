---
title: "测一测等待时间"
date: 2025-09-12
categories: ["编程"]
tags: ["计时"]
---

请求慢和页面绘制慢，体验可能完全一样。把网络和绘制分开计时，才知道该从哪里入手。

<!--more-->

## 动手试试

```js
performance.mark("start");
await fetch("/index.json");
performance.measure("index", "start");
```

## 再试一步

改一个值，先猜猜结果，再运行一次。

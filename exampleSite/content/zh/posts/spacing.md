---
title: "留白也能自适应"
date: 2025-06-12
categories: ["设计"]
tags: ["样式"]
---

给手机屏幕的留白设一个下限，再给宽屏设一个上限。

<!--more-->

## 动手试试

```css
main { padding-inline: clamp(16px, 5vw, 64px); }
```

## 再试一步

改一个值，先猜猜结果，再运行一次。

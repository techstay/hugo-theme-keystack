---
title: "MathJax 4 与页面级开关测试"
date: 2024-06-01
categories: ["指南"]
tags: ["数学", "布局"]
math: "mathjax"
toc: false
comments: false
description: "集中验证单篇切换 MathJax 4、单栏无目录布局（toc: false）、关闭评论（comments: false）及过时内容提醒横幅。"
---

本文同时开启四项页面级配置，方便在一页内集中核对：`math: "mathjax"`、`toc: false`、`comments: false`，以及早于 365 天的发布日期（`2024-06-01`）以触发过时提醒横幅。

<!--more-->

## 本页检查项

1. **过时文章提醒**：由于示例站开启了 `params.outdate.enable = true` 且 `daysAgo = 365`，正文最上方应自动显示一条过时提醒提示块。
2. **单栏宽屏阅读（`toc: false`）**：右侧目录栏自动隐藏，正文卡片通过 `.reader.single-column` 居中展开。
3. **单篇禁用评论（`comments: false`）**：即使站点全局配置了评论系统，本文底部也不会输出评论区。
4. **归档热力图跨年显示**：`2024-06-01` 让归档页的年份下拉框包含 `2024` 选项，可用于检验跨年热力图切换。

## MathJax 4 公式渲染

在 front matter 中指定 `math: "mathjax"` 后，本页会单独加载 `mathjax@4.x` 而非 KaTeX。

行内公式：对线性变换 $T: \mathbb{R}^n \to \mathbb{R}^m$，秩-零度定理写作 \(\operatorname{rank}(T) + \operatorname{nullity}(T) = n\)。

块级公式：

$$
\det(\mathbf{I} + \mathbf{A}\mathbf{B}) = \det(\mathbf{I} + \mathbf{B}\mathbf{A})
$$

$$
\sum_{k=0}^{\infty} \frac{x^k}{k!} = e^x, \qquad \forall x \in \mathbb{C}
$$

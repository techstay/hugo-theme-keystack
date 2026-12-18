---
title: "MathJax 4 とページ単位オプション検証"
date: 2024-06-01
categories: ["ガイド"]
tags: ["数式", "レイアウト"]
math: "mathjax"
toc: false
comments: false
description: "ページ個別の MathJax 4 切替、1 カラム表示（toc: false）、コメント無効化（comments: false）、古い記事の注意バナーをまとめて検証します。"
---

この記事は 4 つのページ単位設定を 1 ページで検証できるように組んでいます：`math: "mathjax"`、`toc: false`、`comments: false`、そして 365 日以上前の公開日（`2024-06-01`）による古い記事の注意バナーです。

<!--more-->

## このページでの確認項目

1. **古い記事の注意バナー** — `params.outdate.enable = true`・`daysAgo = 365` により、本文先頭に警告ブロックが表示されます。
2. **1 カラムレイアウト（`toc: false`）** — 右側目次が非表示になり、`.reader.single-column` で記事シートが中央配置されます。
3. **コメント個別無効化（`comments: false`）** — サイト全体でコメントが有効でも、この記事ではコメント欄が表示されません。
4. **アーカイブ年の切り替え** — `2024-06-01` の日付により、アーカイブのヒートマップに `2024` が追加されます。

## MathJax 4 描画確認

front matter に `math: "mathjax"` を指定すると、このページだけ KaTeX ではなく `mathjax@4.x` が読み込まれます。

インライン確認：線形写像 $T: \mathbb{R}^n \to \mathbb{R}^m$ に対する次元定理 \(\operatorname{rank}(T) + \operatorname{nullity}(T) = n\)。

ブロック数式確認：

$$
\det(\mathbf{I} + \mathbf{A}\mathbf{B}) = \det(\mathbf{I} + \mathbf{B}\mathbf{A})
$$

$$
\sum_{k=0}^{\infty} \frac{x^k}{k!} = e^x, \qquad \forall x \in \mathbb{C}
$$

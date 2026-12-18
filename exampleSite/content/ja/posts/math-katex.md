---
title: "KaTeX 数式組版テスト"
date: 2025-08-05
categories: ["機能"]
tags: ["数式", "KaTeX"]
math: true
description: "KaTeX によるインライン数式・ブロック数式・行列・場合分け・複数行揃いの検証記事。"
---

記事の front matter に `math: true`（またはサイト全体で `params.math.katex.enable = true`）を設定すると KaTeX が有効になります。Goldmark passthrough 経由で各種 LaTeX 記法を確認できます。

<!--more-->

## インライン数式

遅延が $t_1, t_2, \dots, t_N$ の独立した $N$ 個のタスクでは、直列実行時間は $\sum_{i=1}^{N} t_i$、並列実行時間は \(\max_{1 \le i \le N} t_i\) になります。オイラーの等式 $e^{i\pi} + 1 = 0$ もベースラインに揃って描画されます。

## ブロック数式

ガウス積分とスターリングの近似：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}, \qquad n! \sim \sqrt{2\pi n}\left(\frac{n}{e}\right)^n
$$

角括弧デリミタ（`\[ ... \]`）：

\[
\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}, \qquad \nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\]

## 行列と場合分け

$$
A = \begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}, \qquad
\text{ReLU}(x) = \begin{cases}
x & \text{if } x > 0 \\
0 & \text{if } x \le 0
\end{cases}
$$

## 複数行の数式展開

$$
\begin{aligned}
H(X) &= -\sum_{i=1}^{n} p(x_i) \log_2 p(x_i) \\
     &= \mathbb{E}\!\left[-\log_2 p(X)\right] \\
     &\le \log_2 n
\end{aligned}
$$

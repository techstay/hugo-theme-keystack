---
title: "KaTeX 数学公式渲染测试"
date: 2025-08-05
categories: ["功能"]
tags: ["数学", "KaTeX"]
math: true
description: "实景验证 KaTeX 行内公式、块级方程、矩阵、分段函数与多行对齐推导。"
---

在文章 front matter 中设置 `math: true`（或全站配置 `params.math.katex.enable = true`）即可启用 KaTeX。本文用于检查 Goldmark passthrough 透传下各类常见 LaTeX 公式的排版效果。

<!--more-->

## 行内公式

对于 $N$ 个耗时分别为 $t_1, t_2, \dots, t_N$ 的独立任务，串行总耗时为 $\sum_{i=1}^{N} t_i$，并发总耗时为 \(\max_{1 \le i \le N} t_i\)。欧拉恒等式 $e^{i\pi} + 1 = 0$ 应与正文基线自然对齐。

## 块级方程

高斯积分与斯特林近似公式：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}, \qquad n! \sim \sqrt{2\pi n}\left(\frac{n}{e}\right)^n
$$

方括号定界符（`\[ ... \]`）：

\[
\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}, \qquad \nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\]

## 矩阵与分段函数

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

## 多行对齐推导

$$
\begin{aligned}
H(X) &= -\sum_{i=1}^{n} p(x_i) \log_2 p(x_i) \\
     &= \mathbb{E}\!\left[-\log_2 p(X)\right] \\
     &\le \log_2 n
\end{aligned}
$$

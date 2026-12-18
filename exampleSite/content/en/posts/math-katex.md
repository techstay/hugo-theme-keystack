---
title: "Mathematical Typesetting with KaTeX"
date: 2025-08-05
categories: ["Features"]
tags: ["Math", "KaTeX"]
math: true
description: "Live KaTeX rendering test covering inline expressions, display equations, matrices, integrals, and aligned proofs."
---

Enable KaTeX on individual posts with `math: true` (or site-wide via `params.math.katex.enable = true`). This page verifies inline and block LaTeX delimiters with Hugo Goldmark passthrough.

<!--more-->

## Inline Expressions

For $N$ independent tasks with latencies $t_1, t_2, \dots, t_N$, sequential wall time is $\sum_{i=1}^{N} t_i$, while concurrent execution takes \(\max_{1 \le i \le N} t_i\). Euler's identity $e^{i\pi} + 1 = 0$ should sit cleanly on the baseline.

## Display Equations

Gaussian integral and Stirling's approximation:

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}, \qquad n! \sim \sqrt{2\pi n}\left(\frac{n}{e}\right)^n
$$

Bracket delimiters (`\[ ... \]`):

\[
\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}, \qquad \nabla \times \mathbf{B} = \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\]

## Matrices & Piecewise Functions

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

## Aligned Multi-Line Derivation

$$
\begin{aligned}
H(X) &= -\sum_{i=1}^{n} p(x_i) \log_2 p(x_i) \\
     &= \mathbb{E}\!\left[-\log_2 p(X)\right] \\
     &\le \log_2 n
\end{aligned}
$$

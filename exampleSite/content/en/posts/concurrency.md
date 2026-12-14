---
title: "Two clocks, one loop"
date: 2025-07-12
categories: ["Code"]
tags: ["Timing"]
math: true
mermaid: true
echarts: true
markmap: true
---

Start two independent timers together. How long until both finish? This article also showcases KeyStack's math, Mermaid, alert, and shortcode components {{< badge "v0.1.0" "tip" >}}.

<!--more-->

> [!TIP]
> Overlapping I/O waits turns total latency from a sum into a maximum.

## Math formula (KaTeX / MathJax)

For $N$ independent tasks with latencies $t_1, t_2, \dots, t_N$, sequential vs. concurrent wall time is:

$$
T_{\text{seq}} = \sum_{i=1}^{N} t_i, \qquad T_{\text{conc}} = \max_{1 \le i \le N} t_i
$$

## Mermaid diagram

```mermaid
flowchart LR
  A[Start] --> B[Task A: 2s]
  A --> C[Task B: 2s]
  B --> D[Gather: 2s total]
  C --> D
```

## ECharts bar chart

```echarts
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["Sequential", "Concurrent"] },
  "yAxis": { "type": "value", "name": "Seconds" },
  "series": [{ "type": "bar", "data": [6, 2], "itemStyle": { "color": "#7050ed", "borderRadius": [6, 6, 0, 0] } }]
}
```

## Markmap mind map

```markmap
# Concurrency
## I/O Bound
- Async Event Loop
- Non-blocking Sockets
## CPU Bound
- Worker Processes
- Thread Pools
```

## Multi-language tabs

{{< tabs >}}
{{< tab "Python" >}}
```python
import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} done"

async def main() -> None:
    results = await asyncio.gather(
        fetch("clock-a", 2.0),
        fetch("clock-b", 2.0),
    )
    print(results)

asyncio.run(main())
```
{{< /tab >}}
{{< tab "Go" >}}
```go
package main

import (
	"fmt"
	"sync"
	"time"
)

func main() {
	var wg sync.WaitGroup
	for _, name := range []string{"clock-a", "clock-b"} {
		wg.Add(1)
		go func(n string) {
			defer wg.Done()
			time.Sleep(2 * time.Second)
			fmt.Println(n, "done")
		}(name)
	}
	wg.Wait()
}
```
{{< /tab >}}
{{< /tabs >}}

## Shortcodes in action

{{< details "Why not always spawn thousands of tasks?" >}}
Concurrency hides I/O latency, not CPU contention. Bound in-flight work with a semaphore or worker pool so downstream services stay healthy.
{{< /details >}}

Quick quiz: What is the answer when three 2-second requests run concurrently? Hover or click to reveal: {{< spoiler >}}About 2 seconds, plus tiny scheduler overhead.{{< /spoiler >}}

{{< grid cols="2" >}}
{{< card-link title="KeyStack on GitHub" url="https://github.com/techstay/hugo-theme-keystack" desc="Source code, documentation, and issue tracker." >}}
{{< card-link title="Hugo Documentation" url="https://gohugo.io/documentation/" desc="Static site generator powering this theme." >}}
{{< /grid >}}

---
title: "两只时钟，一个循环"
date: 2025-07-12
categories: ["编程"]
tags: ["计时"]
math: true
mermaid: true
echarts: true
markmap: true
---

同时启动两个互不依赖的计时器，多久才能全部结束？本文同时演示 KeyStack 内置的数学公式、Mermaid 图表、提示块与常用短代码 {{< badge "v0.1.0" "tip" >}}。

<!--more-->

> [!TIP]
> 让相互独立的 I/O 等待重叠执行，总耗时就会从「累加」变成「取最大值」。

## 数学公式（KaTeX / MathJax）

对于 $N$ 个相互独立的任务，耗时分别为 $t_1, t_2, \dots, t_N$，顺序执行与并发执行的墙钟时间分别为：

$$
T_{\text{seq}} = \sum_{i=1}^{N} t_i, \qquad T_{\text{conc}} = \max_{1 \le i \le N} t_i
$$

## Mermaid 流程图

```mermaid
flowchart LR
  A[同时发起] --> B[任务 A: 2s]
  A --> C[任务 B: 2s]
  B --> D[汇总完成: 总计 2s]
  C --> D
```

## ECharts 柱状图

```echarts
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["顺序执行", "并发执行"] },
  "yAxis": { "type": "value", "name": "耗时 (秒)" },
  "series": [{ "type": "bar", "data": [6, 2], "itemStyle": { "color": "#7050ed", "borderRadius": [6, 6, 0, 0] } }]
}
```

## Markmap 思维导图

```markmap
# 并发模型
## I/O 密集型
- 异步事件循环
- 非阻塞网络请求
## CPU 密集型
- 多进程工作池
- 线程池调度
```

## 多语言标签页

{{< tabs >}}
{{< tab "Python" >}}
```python
import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} 完成"

async def main() -> None:
    results = await asyncio.gather(
        fetch("时钟 A", 2.0),
        fetch("时钟 B", 2.0),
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
	for _, name := range []string{"时钟 A", "时钟 B"} {
		wg.Add(1)
		go func(n string) {
			defer wg.Done()
			time.Sleep(2 * time.Second)
			fmt.Println(n, "完成")
		}(name)
	}
	wg.Wait()
}
```
{{< /tab >}}
{{< /tabs >}}

## 常用短代码演示

{{< details "为什么不建议无限制并发？" >}}
并发隐藏的是 I/O 等待时间，并不能凭空增加 CPU 核心或下游连接池容量。生产环境应配合信号量或工作池限制最大并发数。
{{< /details >}}

小测验：三个各耗时 2 秒的独立网络请求并发发起，总耗时大约是多少？悬停或点击查看答案：{{< spoiler >}}大约 2 秒（加上极小的调度开销）。{{< /spoiler >}}

{{< grid cols="2" >}}
{{< card-link title="KeyStack GitHub 仓库" url="https://github.com/techstay/hugo-theme-keystack" desc="主题源码、完整配置文档与问题反馈。" >}}
{{< card-link title="Hugo 官方文档" url="https://gohugo.io/documentation/" desc="驱动本主题的静态站点生成器文档。" >}}
{{< /grid >}}

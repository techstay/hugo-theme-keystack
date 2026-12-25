---
title: "内置短代码全家桶展示"
date: 2026-02-20
categories: ["功能"]
tags: ["短代码", "RSS"]
description: "集中测试 KeyStack 全部 7 个内置短代码（badge、details、tabs、spoiler、card-link、grid、bilibili）与干净的 RSS 输出。"
---

KeyStack 内置 7 个实用短代码，并全部配套同名 `.xml` 模板，在 RSS 订阅源中输出干净的语义内容，不泄露交互按钮或内嵌播放器。 {{< badge "7 个短代码" "tip" >}}

<!--more-->

## 内联徽章（`badge`）

支持五种内置状态配色：

- 默认强调色：{{< badge "KeyStack" >}}
- 信息备注：{{< badge "Info" "note" >}}
- 正常提示：{{< badge "Ready" "tip" >}}
- 警告状态：{{< badge "Beta" "warning" >}}
- 危险提醒：{{< badge "Breaking" "caution" >}}

## 折叠面板（`details`）

{{< details "点击展开默认收起的折叠面板" >}}
面板内部支持完整 Markdown 语法，包括 **加粗**、`行内代码` 与列表：

- 基于浏览器原生 `<details>` / `<summary>` 实现，零额外 JS 开销。
- 在 RSS 中通过 `details.xml` 展开为普通标题与段落。
{{< /details >}}

{{< details title="默认展开的面板（open=\"true\"）" open="true" >}}
传入 `open="true"` 可在页面加载时默认展示内容，读者仍可手动折叠收起。
{{< /details >}}

## 多标签页（`tabs` / `tab`）

点击切换标签，或将焦点移到标签按钮上按 <kbd>←</kbd> / <kbd>→</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> 测试 WAI-ARIA 键盘切换：

{{< tabs >}}
{{< tab "Python" >}}
```python
import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} ready"

async def main() -> None:
    results = await asyncio.gather(fetch("cache", 0.2), fetch("index", 0.2))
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
)

func main() {
	var wg sync.WaitGroup
	for _, name := range []string{"cache", "index"} {
		wg.Add(1)
		go func(n string) {
			defer wg.Done()
			fmt.Println(n, "ready")
		}(name)
	}
	wg.Wait()
}
```
{{< /tab >}}
{{< tab "Rust" >}}
```rust
fn main() {
    let items = ["cache", "index"];
    for item in items {
        println!("{item} ready");
    }
}
```
{{< /tab >}}
{{< /tabs >}}

## 剧透遮罩（`spoiler`）

悬停或点击即可显示隐藏文字（再次点击恢复隐藏）：KeyStack 的 Mermaid、ECharts、Chart.js 与 Markmap 脚本{{< spoiler >}}只在真正包含对应代码块的页面按需加载{{< /spoiler >}}。

## 外链卡片与响应式网格（`grid` + `card-link`）

两列卡片网格（`cols="2"`）：

{{< grid cols="2" >}}
{{< card-link title="KeyStack GitHub 仓库" url="https://github.com/techstay/hugo-theme-keystack" desc="主题源码、文档说明与零标签 Hugo Module 引入方式。" >}}
{{< card-link title="Hugo 官方文档" url="https://gohugo.io/documentation/" desc="驱动 KeyStack 主题的静态站点生成器。" >}}
{{< /grid >}}

三列卡片网格（`cols="3"`）：

{{< grid cols="3" >}}
{{< card-link title="图表与思维导图" url="../diagrams-and-charts/" desc="Mermaid 13、ECharts 6、Chart.js 4 与 Markmap 1。" >}}
{{< card-link title="代码块与正文排版" url="../code-and-typography/" desc="5 种提示块、长代码折叠、全屏与图片灯箱。" >}}
{{< card-link title="KaTeX 数学公式" url="../math-katex/" desc="轻量快速的行内与块级 TeX 排版。" >}}
{{< /grid >}}

## 哔哩哔哩视频嵌入（`bilibili`）

网页端渲染自适应 16:9 懒加载播放器，RSS 端通过 `bilibili.xml` 自动输出干净的观看链接：

{{< bilibili bvid="BV1GJ411x7h7" p="1" >}}

## 自适应图库墙（`gallery`）

默认不传参数时，`{{</* gallery */>}}` 会读取图片真实宽高比（`naturalWidth / naturalHeight`）自动排布等高自适应行，附带悬停图注并接入多图灯箱；传入 `cols="2"`（或位置参数 `2`）则切换为固定列数等比网格：

{{< gallery >}}
![KeyStack 内容处理与交付流水线](/img/keystack-flow.svg)
![竖版 3:4 比例卡片](/img/gallery-portrait.svg)
![方形 1:1 比例卡片](/img/gallery-square.svg)
{{< /gallery >}}

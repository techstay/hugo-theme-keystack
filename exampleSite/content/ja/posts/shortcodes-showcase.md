---
title: "組み込みショートコード一覧"
date: 2026-02-20
categories: ["機能"]
tags: ["ショートコード", "RSS"]
description: "KeyStack の全 7 種ショートコード（badge・details・tabs・spoiler・card-link・grid・bilibili）とクリーンな RSS 出力の実機テスト。"
---

KeyStack には 7 種類の組み込みショートコードがあり、すべて対応する `.xml` テンプレートを備えているため、RSS フィードに不要なボタンや iframe を出力しません。 {{< badge "7 種ショートコード" "tip" >}}

<!--more-->

## インラインバッジ（`badge`）

5 つの組み込みバリエーションに対応しています：

- 既定アクセント：{{< badge "KeyStack" >}}
- ノート：{{< badge "Info" "note" >}}
- ヒント：{{< badge "Ready" "tip" >}}
- 警告：{{< badge "Beta" "warning" >}}
- 危険：{{< badge "Breaking" "caution" >}}

## 折りたたみパネル（`details`）

{{< details "クリックして折りたたみパネルを展開" >}}
内部では **太字**、`インラインコード`、箇条書きなど通常の Markdown がそのまま使えます：

- 標準の `<details>` / `<summary>` で動作し、追加 JS は不要です。
- RSS では `details.xml` により見出しと本文としてクリーンに出力されます。
{{< /details >}}

{{< details title="初期展開パネル（open=\"true\"）" open="true" >}}
`open="true"` を指定すると、初期表示で開いた状態になりつつ手動で折りたためます。
{{< /details >}}

## タブ切り替え（`tabs` / `tab`）

タブボタンをクリックするか、フォーカス中に <kbd>←</kbd> / <kbd>→</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> を押して WAI-ARIA キーボード操作を確認できます：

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

## 隠しテキスト（`spoiler`）

ホバーまたはクリックで表示（再クリックで再非表示）：KeyStack は Mermaid・ECharts・Chart.js・Markmap のスクリプトを{{< spoiler >}}該当コードブロックを含むページだけでオンデマンド読み込みします{{< /spoiler >}}。

## リンクカード＆グリッド（`grid` + `card-link`）

2 列グリッド（`cols="2"`）：

{{< grid cols="2" >}}
{{< card-link title="KeyStack GitHub リポジトリ" url="https://github.com/techstay/hugo-theme-keystack" desc="ソースコード、ドキュメント、タグ不要の Hugo Module 導入ガイド。" >}}
{{< card-link title="Hugo 公式ドキュメント" url="https://gohugo.io/documentation/" desc="KeyStack の基盤となる静的サイトジェネレーター。" >}}
{{< /grid >}}

3 列グリッド（`cols="3"`）：

{{< grid cols="3" >}}
{{< card-link title="図表とマインドマップ" url="../diagrams-and-charts/" desc="Mermaid 13・ECharts 6・Chart.js 4・Markmap 1 の検証。" >}}
{{< card-link title="コードと組版" url="../code-and-typography/" desc="5 種アラート、自動折りたたみ、全画面とライトボックス。" >}}
{{< card-link title="KaTeX 数式テスト" url="../math-katex/" desc="インラインおよびブロック数式の組版確認。" >}}
{{< /grid >}}

## Bilibili 動画埋め込み（`bilibili`）

HTML では遅延読み込み対応の 16:9 プレーヤーを表示し、RSS では `bilibili.xml` により視聴リンクへフォールバックします：

{{< bilibili bvid="BV1GJ411x7h7" p="1" >}}

## アダプティブギャラリー（`gallery`）

引数なしの `{{</* gallery */>}}` は各画像の実際のアスペクト比（`naturalWidth / naturalHeight`）から等高の適応行を自動計算し、ホバー字幕とマルチ画像ライトボックスを備えます。固定列グリッドを使いたい場合は `cols="2"`（または位置引数 `2`）を指定します：

{{< gallery >}}
![KeyStack のコンテンツ処理パイプライン](/img/keystack-flow.svg)
![縦長 3:4 アスペクトカード](/img/gallery-portrait.svg)
![正方形 1:1 アスペクトカード](/img/gallery-square.svg)
{{< /gallery >}}

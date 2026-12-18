---
title: "図表・チャート・マインドマップ検証"
date: 2026-01-18
categories: ["機能"]
tags: ["チャート", "Mermaid"]
mermaid: true
echarts: true
chartjs: true
markmap: true
description: "Mermaid 13・ECharts 6・Chart.js 4・Markmap 1 の実機描画と明暗テーマ再描画テスト。"
---

KeyStack は標準の Markdown コードフェンスから **Mermaid 13**・**ECharts 6**・**Chart.js 4**・**Markmap 1** を直接描画できます。ヘッダーの明暗切替ボタンを押して自動再描画を確認してください。

<!--more-->

## Mermaid 13（フローチャート＆シーケンス図）

KeyStack のコードフックとオンデマンド読み込みの流れ：

```mermaid
flowchart LR
  MD[Markdown 記事] --> Hook[render-codeblock.html]
  Hook -->|図表ブロック| Store[.Page.Store フラグ]
  Hook -->|通常コード| Chroma[組み込み Chroma ハイライト]
  Store --> Enhance[enhancements.html]
  Enhance --> CDN[必要な CDN のみ読み込み]
```

同一ページ内での複数 Mermaid 描画テスト：

```mermaid
sequenceDiagram
  participant Reader as 読者
  participant Browser as ブラウザ
  participant Algolia as Algolia
  Reader->>Browser: Ctrl+K で検索語を入力
  Browser-->>Reader: ローカル index.json から即時表示
  Browser->>Algolia: 任意でデバウンス検索
  Algolia-->>Browser: ローカル索引と照合して表示
```

## ECharts 6（レスポンシブ棒グラフ）

ウィンドウ幅の変更やテーマ切替で `ResizeObserver` と自動再初期化を確認できます：

```echarts
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["HTML", "CSS", "JS", "WebP パッド"] },
  "yAxis": { "type": "value", "name": "サイズ (KB gzip)" },
  "series": [
    {
      "name": "ペイロード",
      "type": "bar",
      "data": [6, 9, 8, 5],
      "itemStyle": { "color": "#7050ed", "borderRadius": [6, 6, 0, 0] }
    }
  ]
}
```

## Chart.js 4（ダークモード再構築対応の折れ線グラフ）

明暗切替時に最新の `--ink`・`--line` CSS 変数を読み込んで再生成されます：

```chartjs
{
  "type": "line",
  "data": {
    "labels": ["Q1", "Q2", "Q3", "Q4"],
    "datasets": [
      {
        "label": "ビルド時間 (ms)",
        "data": [420, 310, 240, 195],
        "borderColor": "#7050ed",
        "backgroundColor": "rgba(112, 80, 237, 0.18)",
        "tension": 0.35,
        "fill": true
      }
    ]
  },
  "options": {
    "responsive": true,
    "maintainAspectRatio": false
  }
}
```

## Markmap 1（ネイティブ ESM マインドマップ）

`@markmap/autoloader@1.x` によるズーム・折り畳み対応のマインドマップ：

```markmap
# KeyStack 可視化機能
## ダイアグラム
- Mermaid 13
  - フローチャート
  - シーケンス図
- Markmap 1
  - ネイティブ ES Module
  - 折り畳みノード
## データチャート
- ECharts 6
  - ResizeObserver 対応
  - ダークテーマ再描画
- Chart.js 4
  - CSS 変数連動の再構築
```

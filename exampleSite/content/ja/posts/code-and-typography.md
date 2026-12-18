---
title: "コードブロック・アラート・組版テスト"
date: 2025-11-10
categories: ["機能"]
tags: ["Markdown", "コード"]
description: "5 種の GitHub Alert、組み込みハイライト、18 行超の自動折りたたみ、FLIP 全画面、表・脚注・画像ライトボックスの検証記事。"
---

KeyStack の技術記事向けタイポグラフィをまとめて検証するページです。5 種類の GitHub 形式アラート、組み込みシンタックスハイライト、長文コードの自動折りたたみと FLIP 全画面、表・チェックリスト・脚注・画像拡大ライトボックスを確認できます。

<!--more-->

## 5 種類の GitHub 形式アラート

> [!NOTE]
> ノート：読み飛ばす際にも押さえておきたい補足情報。

> [!TIP]
> ヒント：18 行を超えるコードブロックは自動的に折りたたまれ、**展開 / 折りたたむ** ボタンが表示されます。

> [!IMPORTANT]
> 重要：KeyStack は `render-codeblock.html` を内蔵しているため、サイト側で `[markup.highlight]` を複製しなくてもテーマ配色でハイライトされます。

> [!WARNING]
> 注意：`markup.goldmark.renderer.unsafe = true` は信頼できる Markdown ソースにのみ有効にしてください。

> [!CAUTION]
> 危険：書き込み権限のある Algolia Admin Key を `hugo.toml` に含めず、必ずデプロイ環境のシークレットに保管してください。

## 短いコードブロック

```bash
GOPROXY=direct hugo mod get github.com/techstay/hugo-theme-keystack@main
hugo mod tidy
hugo --gc --minify --panicOnWarning
```

## 長いコードブロック（18 行超：自動折りたたみ＆FLIP 全画面）

言語バッジ、選択不可の行番号、**展開** ボタン、**コピー** ボタン、**全画面**（`Esc` でアニメーション縮小し背景の `inert` を解除）を確認できます：

```typescript
interface ThemeState {
  mode: "light" | "dark";
  hue: number;
  view: "list" | "grid";
  fontSize: number;
}

const DEFAULT_STATE: ThemeState = {
  mode: "light",
  hue: 252,
  view: "list",
  fontSize: 17,
};

export function clampFontSize(size: number): number {
  return Math.min(24, Math.max(14, Math.round(size)));
}

export function normalizeHue(degrees: number): number {
  return ((Math.round(degrees) % 360) + 360) % 360;
}

export function mergeState(partial: Partial<ThemeState>): ThemeState {
  return {
    mode: partial.mode === "dark" ? "dark" : DEFAULT_STATE.mode,
    hue: partial.hue !== undefined ? normalizeHue(partial.hue) : DEFAULT_STATE.hue,
    view: partial.view === "grid" ? "grid" : DEFAULT_STATE.view,
    fontSize:
      partial.fontSize !== undefined
        ? clampFontSize(partial.fontSize)
        : DEFAULT_STATE.fontSize,
  };
}
```

## 表・タスクリスト・引用・脚注

| 機能 | 実装方式 | 外部 JS |
| --- | --- | --- |
| シンタックスハイライト | 組み込み `render-codeblock.html` | 不要 |
| 和欧混植スペース | 標準 CSS `text-autospace: normal` | 不要 |
| 画像拡大ビューア | 標準 `<dialog id="viewer">` | 不要 |
| コマンドパレット | 標準 `<dialog id="palette">` | 不要 |

- [x] キーキャップ表示：<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>
- [x] 引用ブロックと脚注[^1]の描画確認
- [ ] ダークモードへ切り替えてコントラストを確認

> 充実したサンプルサイトは、そのまま最速のリグレッションテスト盤面になります。

## 画像拡大ライトボックス

下のローカル SVG 図をクリックすると標準 `<dialog>` ビューアが開き、背景クリックまたは <kbd>Esc</kbd> で閉じられます：

![KeyStack のコンテンツ処理パイプライン](/img/keystack-flow.svg)

[^1]: 脚注は記事シート下部にまとまり、戻りリンクが付きます。

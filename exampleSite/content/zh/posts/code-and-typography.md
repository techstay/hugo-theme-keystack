---
title: "代码块、提示块与正文排版测试"
date: 2025-11-10
categories: ["功能"]
tags: ["Markdown", "代码块"]
description: "集中检验 5 种 GitHub Alert、内置代码高亮、超 18 行自动折叠、FLIP 全屏查看、表格、脚注与图片灯箱。"
---

本文用于集中检查 KeyStack 的技术写作排版效果：全部 5 种 GitHub 风格提示块、内置语法高亮、长代码自动折叠与 FLIP 全屏查看、Markdown 表格、任务列表、脚注以及图片点击放大灯箱。

<!--more-->

## 五种 GitHub 风格提示块

> [!NOTE]
> 备注信息：补充值得了解的背景说明。

> [!TIP]
> 实用技巧：超过 18 行的代码块会自动折叠，并附带 **展开 / 收起** 键帽按钮。

> [!IMPORTANT]
> 重要说明：KeyStack 内置 `render-codeblock.html` 渲染钩子，站点无需复制 `[markup.highlight]` 即可开箱获得主题代码配色。

> [!WARNING]
> 注意事项：仅在确认所有 Markdown 内容可信时，再开启 `markup.goldmark.renderer.unsafe = true`。

> [!CAUTION]
> 危险警告：严禁将带写权限的 Algolia Admin Key 写入公开配置 `hugo.toml`，应只放在部署平台环境变量中。

## 短代码块

```bash
GOPROXY=direct hugo mod get github.com/techstay/hugo-theme-keystack@main
hugo mod tidy
hugo --gc --minify --panicOnWarning
```

## 长代码块（超 18 行：自动折叠与 FLIP 全屏）

检查语言徽章、不可选中行号槽、**展开** 切换、**复制** 按钮，以及 **全屏** 查看（按 `Esc` 动画缩回并恢复页面背景交互）：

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

## 表格、任务列表、引用与脚注

| 能力 | 实现方式 | 需要外部 JS？ |
| --- | --- | --- |
| 代码语法高亮 | 内置 `render-codeblock.html` | 否 |
| 中西文混排间距 | 原生 CSS `text-autospace: normal` | 否 |
| 图片点击放大 | 原生 `<dialog id="viewer">` | 否 |
| 终端命令面板 | 原生 `<dialog id="palette">` | 否 |

- [x] 检查键帽快捷键样式：<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>
- [x] 检查标准引用块与文末脚注[^1]
- [ ] 切换至暗色模式并检查各项文字与边框对比度

> 好的示例站点本身就是最直观的回归测试面板，改动是否异常一眼可见。

## 图片点击放大灯箱

点击下方本地矢量架构图可弹出原生 `<dialog>` 放大查看器，点击遮罩空白处或按 <kbd>Esc</kbd> 即可关闭：

![KeyStack 内容处理与交付流水线](/img/keystack-flow.svg)

[^1]: 脚注会汇总展示在文章底部，并自动提供跳转返回锚点。

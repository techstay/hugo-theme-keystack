---
title: "可视化图表与思维导图测试"
date: 2026-01-18
categories: ["功能"]
tags: ["图表", "Mermaid"]
mermaid: true
echarts: true
chartjs: true
markmap: true
description: "实景验证 Mermaid 13、ECharts 6、Chart.js 4 与 Markmap 1 的渲染、自适应缩放及明暗主题重绘。"
---

KeyStack 支持在标准 Markdown 代码块中直接渲染 **Mermaid 13**、**ECharts 6**、**Chart.js 4** 与 **Markmap 1**。点击顶栏明暗切换按钮，可实时检查图表配色同步效果。

<!--more-->

## Mermaid 13（流程图与时序图）

流程图展示 KeyStack 的内置代码钩子与按需脚本加载流程：

```mermaid
flowchart LR
  MD[Markdown 文章] --> Hook[render-codeblock.html]
  Hook -->|图表代码块| Store[.Page.Store 标记]
  Hook -->|普通代码| Chroma[内置 Chroma 高亮]
  Store --> Enhance[enhancements.html]
  Enhance --> CDN[仅加载所需 CDN 脚本]
```

时序图验证同页渲染多个 Mermaid 图表：

```mermaid
sequenceDiagram
  participant Reader as 读者
  participant Browser as 浏览器
  participant Algolia as Algolia
  Reader->>Browser: 按 Ctrl+K 输入关键词
  Browser-->>Reader: 立即返回本地 index.json 结果
  Browser->>Algolia: 可选防抖远程查询
  Algolia-->>Browser: 结合本地索引校验后展示结果
```

## ECharts 6（响应式柱状图）

缩放浏览器窗口或切换明暗模式，验证 `ResizeObserver` 自适应与主题重绘：

```echarts
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["HTML", "CSS", "JS", "WebP 键盘图"] },
  "yAxis": { "type": "value", "name": "体积 (KB gzip)" },
  "series": [
    {
      "name": "体积",
      "type": "bar",
      "data": [6, 9, 8, 5],
      "itemStyle": { "color": "#7050ed", "borderRadius": [6, 6, 0, 0] }
    }
  ]
}
```

## Chart.js 4（支持暗色切换重建的折线图）

切换明暗主题时，Chart.js 实例会自动读取最新的 `--ink` 与 `--line` 样式变量并重建画布：

```chartjs
{
  "type": "line",
  "data": {
    "labels": ["Q1", "Q2", "Q3", "Q4"],
    "datasets": [
      {
        "label": "构建耗时 (ms)",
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

## Markmap 1（原生 ESM 思维导图）

基于 `@markmap/autoloader@1.x` 加载，支持拖拽缩放与节点折叠展开：

```markmap
# KeyStack 可视化能力
## 图表与导图
- Mermaid 13
  - 流程图
  - 时序图
- Markmap 1
  - 原生 ES Module
  - 交互折叠节点
## 数据图表
- ECharts 6
  - ResizeObserver 自适应
  - 暗色主题自动重绘
- Chart.js 4
  - 随 CSS 变量动态重建
```

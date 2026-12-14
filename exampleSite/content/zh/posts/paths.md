---
title: "保留路径前缀"
date: 2024-07-12
categories: ["编程"]
tags: ["数据"]
comments: false
toc: false
---

相对于目录地址解析文件名，再试试给文件名加上开头的斜杠，比较两次结果。

<!--more-->

## 动手试试

```js
new URL("index.json", "https://example.org/notes/").pathname;
```

## 再试一步

改一个值，先猜猜结果，再运行一次。

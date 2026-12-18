<div align="center">

# KeyStack

面向技术写作的多语言（中 / 英 / 日）机械桌面风格 Hugo 主题。

[![Hugo](https://img.shields.io/badge/Hugo-%E2%89%A50.171.0-7050ED?style=flat-square&logo=hugo&logoColor=white)](https://gohugo.io/)
[![CI](https://img.shields.io/github/actions/workflow/status/techstay/hugo-theme-keystack/test.yml?branch=main&style=flat-square&label=CI)](https://github.com/techstay/hugo-theme-keystack/actions/workflows/test.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-7050ED?style=flat-square&logo=githubpages&logoColor=white)](https://techstay.github.io/hugo-theme-keystack/)
[![Last Commit](https://img.shields.io/github/last-commit/techstay/hugo-theme-keystack?style=flat-square&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/commits/main)
[![Stars](https://img.shields.io/github/stars/techstay/hugo-theme-keystack?style=flat-square&color=7050ED)](https://github.com/techstay/hugo-theme-keystack/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ea073?style=flat-square)](LICENSE)

[在线演示](https://techstay.github.io/hugo-theme-keystack/) | [更新日志](CHANGELOG.md) | [English](README.md) | **简体中文**

![KeyStack 示例站点](images/screenshot.png)

</div>

## 核心特性

- **机械键帽质感与动态配色**：全站采用实体键帽厚度阴影与按压回弹手感，支持明暗模式切换、带 WCAG 亮度保护的实时主题色调节，以及文章头图主色自动采样。
- **交互式 3D 机械宏键盘**：基于 Three.js 渲染 3×3 实体小键盘，支持 360° 拖拽翻转、一键拆解/组装、右上角旋钮切明暗与调色、带 CSS 动态光效的单张 WebP 模糊占位图，以及无 WebGL 时的 CSS 3D 降级方案。
- **流畅的浏览与阅读体验**：支持原地无刷新分类筛选、列表/网格双视图（列表模式左右镜像斜切封面）、错峰 3D 页面转场、吸顶目录、阅读进度条与继续阅读恢复。
- **专业代码块体验**：内置代码语言徽章、防误选独立行号槽、长代码（>18 行）自动折叠与暗色滚动条、一键复制，以及支持 `Esc` 动画缩回的 FLIP 全屏代码查看器。
- **技术写作增强**：开箱支持 GitHub 风格 Alert 提示块（`[!NOTE]`、`[!TIP]`、`[!IMPORTANT]`、`[!WARNING]`、`[!CAUTION]`）、KaTeX 数学公式、明暗自动重绘的 Mermaid 图表，以及支持双色阶的年度归档热力图。
- **终端命令面板与搜索**：按 `Ctrl/Cmd + K`、`/` 或 `` ` `` 呼出命令面板，支持离线全文搜索、可选 Algolia 远程检索、快捷导航命令，以及 `/matrix` 数字雨和 `/pipes` 霓虹管道终端彩蛋。
- **多评论系统按需加载**：内置 Giscus、Waline、Twikoo、Utterances 和 Disqus 支持，未配置时不加载任何第三方脚本。

## 一键部署

通过官方独立模块模板 [`keystack-starter`](https://github.com/techstay/keystack-starter) 一键创建并部署干净的博客仓库：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ftechstay%2Fkeystack-starter&project-name=keystack-blog&repository-name=keystack-blog)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/techstay/keystack-starter)

`keystack-starter` 通过 Hugo Module（`go.mod` + `vercel.json`）引入主题，构建时会自动识别 Vercel / Netlify 部署域名（也可用 `KEYSTACK_BASE_URL` 覆盖），无需拷贝主题源码即可随时升级。首页 RSS 只收录 `params.mainSections` 中的文章。

## 本地运行示例站

环境要求：Hugo `0.171.0` 及以上，构建无需安装 Node.js、npm 依赖、数据库或 Sass 编译器（仅运行测试与辅助构建脚本需要 Node.js `22` 及以上）。

```sh
git clone https://github.com/techstay/hugo-theme-keystack.git
cd hugo-theme-keystack/exampleSite
hugo server
```

打开 <http://localhost:1313/>（英文）或 <http://localhost:1313/zh/>（中文）即可预览。执行 `npm test` 可运行双语自动化测试，执行 `npm run build` 生成压缩产物。

## 安装到已有站点

Three.js 已通过 import map 从 jsDelivr CDN 自动加载，站点无需安装任何 npm 依赖。

### 方式 1：Hugo Module（推荐）

```sh
hugo mod init github.com/<你的用户名>/<你的站点>
```

在 `hugo.toml` 中引入模块：

```toml
[[module.imports]]
  path = "github.com/techstay/hugo-theme-keystack"
```

同步主题最新提交时直接拉取 `@main`（Go Modules 会自动写入带时间戳与提交哈希的 pseudo-version，也可以传入发布标签如 `@v1.0.0`）：

```sh
GOPROXY=direct hugo mod get github.com/techstay/hugo-theme-keystack@main
hugo mod tidy
```

### 方式 2：Git Submodule

```sh
git submodule add https://github.com/techstay/hugo-theme-keystack.git themes/hugo-theme-keystack
```

在 `hugo.toml` 中添加基础配置：

```toml
baseURL = "https://example.org/"
title = "我的技术笔记"
theme = "hugo-theme-keystack"
defaultContentLanguage = "zh"

[outputs]
home = ["HTML", "RSS", "JSON"]

[pagination]
pagerSize = 12

[params]
author = "techstay"
description = "专注编程、系统与效率的技术笔记。"
mainSections = ["posts"]
toc = true
show_update_time = true
share = ["copy"]

[params.footer]
since = 2024
powered = true
count = true
```

文章放在 `content/posts/`，归档日历页创建 `content/archives/_index.md`，关于页创建 `content/about.md`。

## 主题配置说明

完整开关请参考 [默认配置](hugo.toml) 与 [示例站配置](exampleSite/hugo.toml)。如果不需要 3D 键盘，设置 `params.keyboard.enable = false` 即可跳过 Three.js 加载。

- **站点身份**：通过 `params.lab_name`、`lab_title`、`subtitle.text`、`favicon`、`avatar` 与 `banner` 自定义；图片放在 `static/` 下，如需文章头图自动取色，把头图同步放到 `assets/` 对应路径即可。
- **导航与关于页**：默认自动发现文章、归档、分类、标签和关于页，也可用 `[[params.menu]]` 覆写。关于页设置 `layout: profile`，配合 `greeting`、`role` 与 `picks_title` 渲染个人名片布局。
- **阅读与代码块**：字号、明暗主题、键盘灯色、列表/网格视图与阅读进度均自动保存在浏览器本地。默认启用浏览器原生 CSS 中西文混排（`text-autospace: normal`，可通过 `params.autospace = false` 关闭）。主题内置 `render-codeblock` 渲染钩子，站点无需复制 `[markup.highlight]` 即可开箱使用主题代码配色，并提供语言徽章、行号、超长折叠（>18 行）、一键复制与 FLIP 全屏查看（按 `Esc` 退出）。
- **提示块、数学与可视化**：GitHub 风格 Alert 提示块默认生效。支持单篇或全局按需开启 KaTeX（`math: true`）、MathJax 4（`math: "mathjax"`）、Mermaid（`mermaid: true`）、ECharts（`echarts: true`）、Chart.js（`chartjs: true`）与 Markmap 思维导图（`markmap: true`）；全局开启图表能力时仅在包含对应代码块的页面按需加载脚本。
- **内置短代码**：提供 `details`（折叠面板）、`tabs`/`tab`（多标签页）、`spoiler`（剧透遮罩）、`badge`（内联徽章）、`card-link`（外链卡片）、`grid`（多列网格）和 `bilibili`（B 站视频嵌入），并配套 `.xml` 模板净化 RSS 输出，实景效果见 `exampleSite/content/zh/posts/shortcodes-showcase.md` 与 `diagrams-and-charts.md`。
- **文章扩展**：支持 `params.share`（`copy`、`twitter`、`weibo`）、`params.article_copyright` 版权声明、`params.outdate` 过时提醒以及 `params.sponsor` 赞助二维码。
- **隐私与统计分析**：默认关闭所有第三方统计与评论。生产环境按需支持 Google Analytics（`params.google_analytics`）、Microsoft Clarity（`params.clarity`）、Cloudflare Web Analytics（`params.cloudflare_analytics`）、Umami（`params.umami.website_id`），以及页脚访客统计（`params.footer.vercount`、`params.footer.busuanzi`、`params.footer.count`）与 `params.icp.icpnumber`。

## 界面翻译

模板和浏览器交互共用 Hugo 的[英文翻译表](i18n/en.toml)、[简体中文翻译表](i18n/zh.toml)与[日文翻译表](i18n/ja.toml)。主题也将中文表挂载为 `zh-CN`、`zh-Hans` 和 `zh-Hans-CN`，将英文表挂载为 `en-US` 和 `en-GB`，将日文表挂载为 `ja-JP`。

要修改示例站的中文文案，在站点下创建 `i18n/zh-CN.toml`。文件名与站点配置中的 `locale` 对应，只需写入要覆盖的词条。

```toml
latest = "近期文章"
copy = "复制代码"
```

要添加语言，请将英文表复制到站点的 `i18n/<locale>.toml`，翻译各项并保留占位符。在其他语言的翻译表中添加切换按钮的简称，例如 `languageFr = "FR"`。运行 `hugo --printI18nWarnings` 检查遗漏。

## 搜索与终端命令

按 `Ctrl/Cmd + K` 或 `/` 打开搜索，按 `` ` `` 直接进入命令模式（支持 `/random`、`/theme`、`/matrix`、`/pipes` 与各页面跳转）。本地索引自动收录标题、标签、分类与正文，文章设置 `excludeFromSearch: true` 可排除搜索与随机阅读。

如需启用 Algolia，请仅在公开配置中填写只读的 **Search-Only API Key**：

```toml
[params.algolia_search]
enable = true
appID = "YOUR_APP_ID"
apiKey = "YOUR_SEARCH_ONLY_KEY"
indexName = "posts-zh"
[params.algolia_search.hits]
per_page = 10
```

## 评论系统

支持 `giscus`、`waline`、`twikoo`、`utterances` 与 `disqus`，全部为按需懒加载。单篇文章可通过 `comments: false` 关闭，全站可通过 `params.comment.enable = false` 关闭。

## GitHub Pages 示例站

仓库内置 `.github/workflows/pages.yml`，推送到 `main` 分支或手动触发时会自动构建并部署 `exampleSite`。在 GitHub 仓库的 **Settings → Pages → Source** 中选择 **GitHub Actions** 即可启用。

## Star History

<a href="https://www.star-history.com/#techstay/hugo-theme-keystack&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=techstay/hugo-theme-keystack&type=Date" />
  </picture>
</a>

## 开源协议

基于 [MIT](LICENSE) 协议开源。3D 键盘模型使用遵循 MIT 协议的 Three.js 构建。

## 部署与依赖检查

在站点参数中配置 `adsense.enable` 和 `adsense.client` 即可启用广告，请移除原先手工注入的广告代码。预览构建设置 `HUGO_DEPLOY_ENV=preview` 可停用广告、分析和访客统计。

在已构建的站点根目录运行 `node <主题目录>/scripts/sync-algolia.mjs --dry-run` 检查索引。仅在私密部署环境中配置 `ALGOLIA_APP_ID` 和 `ALGOLIA_WRITE_API_KEY`。自动写入仅在 Vercel、Netlify 的生产环境或其他显式设置 `ALGOLIA_SYNC_PRODUCTION=true` 的环境中执行。`--force` 用于手动强制上传。

在主题根目录运行 `node scripts/check-dependencies.mjs` 可检查 npm 版本和 CDN 完整性。每周检查任务只报告差异，不会自动发布。

运行 `node scripts/check-dependencies.mjs --site ../my-blog` 可以同时检查站点 YAML 和 TOML 中的 CDN 版本。直接依赖弃用、版本冲突、版本落后或完整性校验失败会导致检查失败。两年未发布稳定版、可替换的兼容库和过旧的子依赖声明只触发提示。子依赖检查依据包声明，无法确定预构建文件中的实际版本。

模块部署可参考 `examples/vercel.json`。按需合并 `examples/markup.toml`，仅对可信内容开启原始 HTML。在站点目录执行 `node <主题目录>/scripts/build.mjs --dry-run` 可构建并校验 `public/search-manifest.json`，不会上传数据。只有已启用的索引进入清单。上传密钥需允许复制设置、同义词和规则，写入、移动临时索引及清理失败的临时索引。

在主题目录执行 `node tests/site.mjs` 时设置 `BROWSER_TEST=1`，可通过 uv 和 Playwright 运行 Chrome 测试。

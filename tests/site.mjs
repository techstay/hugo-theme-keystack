import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../exampleSite/", import.meta.url));
const themeRoot = fileURLToPath(new URL("../", import.meta.url));
const tempDirs = [];
function tempDir(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function build(extra = [], env = {}, browser = false, siteCwd = cwd) {
  const dir = tempDir("keystack-out-");
  const cacheDir = tempDir("keystack-cache-");
  execFileSync(
    "hugo",
    ["--destination", dir, "--cacheDir", cacheDir, "--panicOnWarning", "--printI18nWarnings", ...extra],
    {
      cwd: siteCwd,
      env: { ...process.env, ...env },
      stdio: "inherit",
    },
  );
  if (process.env.BROWSER_TEST === "1" && browser) {
    execFileSync(
      "uv",
      [
        "run", "--no-project", "--python", "3.13", "--with", "playwright",
        "python", join(themeRoot, "tests/browser.py"), dir,
      ],
      { stdio: "inherit" },
    );
  }
  return (file) => readFileSync(join(dir, file), "utf8");
}

function messages(html) {
  const value = html.match(/data-messages="([^"]+)"/)[1];
  return JSON.parse(value.replaceAll("&#34;", '"').replaceAll("&amp;", "&"));
}

try {
  const read = build(["--baseURL", "https://example.org/demo/"], {}, true);
  assert.deepEqual(JSON.parse(read("search-manifest.json")).indexes, []);
  for (const lang of ["", "zh/", "ja/"]) {
    const index = JSON.parse(read(lang + "index.json"));
    assert.equal(index.length, 6);
    const home = read(lang + "index.html");
    assert.ok(home.includes('data-autospace="true"'));
    assert.ok(home.includes('data-wide="true"'));
    assert.ok(!home.includes('data-action="wide"'));
    assert.ok(read(lang + "posts/getting-started/index.html").includes('data-action="wide"'));
    assert.match(home, /pad-base\.[a-f0-9]+\.webp" width="200" height="175"/);
    assert.doesNotMatch(home, /pad-glow/);
    const about = read(lang + "about/index.html");
    assert.ok(about.includes('class="hero profile"'));
    assert.doesNotMatch(about, /0001[.-]01[.-]01/);
    const metadata = (html) => {
      const title = html.match(/<title>([^<]+)<\/title>/)[1];
      const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
      assert.ok(html.includes('property="og:title" content="' + title + '"'));
      assert.ok(html.includes('property="og:description" content="' + description + '"'));
      return { title, description };
    };
    const first = metadata(home);
    const second = metadata(read(lang + "page/2/index.html"));
    const pageLabel = lang === "zh/" ? "第 2 页" : lang === "ja/" ? "2 ページ" : "Page 2";
    assert.equal(second.title, first.title + " · " + pageLabel);
    assert.equal(second.description, pageLabel + " · " + first.description);
    assert.notEqual(metadata(read(lang + "posts/index.html")).description, first.description);
    if (!lang) {
      const tag = metadata(read("tags/layout/index.html"));
      assert.match(tag.title, /^Articles tagged Layout/);
      assert.match(tag.description, /posts tagged Layout/);
      assert.match(metadata(read("posts/getting-started/index.html")).description, /^Overview of KeyStack/);
    }
    const ui = messages(home);
    for (const file of ["desk", "toys", "pad", "archive"]) {
      const source = readFileSync(join(themeRoot, "assets", file + ".js"), "utf8");
      for (const [, key] of source.matchAll(/\bmessages\.(\w+)\b/g)) {
        if (key !== "js") assert.ok(ui[key], file + " missing translation for " + key);
      }
    }
    if (lang !== "ja/") {
      assert.equal(ui.copy, lang ? "复制" : "Copy");
      assert.equal(ui.postSingle, lang ? "{n} 篇文章" : "{n} post");
      assert.equal(ui.linePlural, lang ? "{n} 行" : "{n} lines");
      assert.ok(home.includes(lang ? "6 篇文章" : "6 posts"));
      assert.ok(home.includes(lang ? 'aria-label="列表"' : 'aria-label="List"'));
      assert.ok(read(lang + "page/2/index.html").includes(pageLabel));
    } else {
      assert.equal(ui.copy, "コピー");
      assert.ok(home.includes("6 件の記事"));
      assert.ok(home.includes('aria-label="リスト"'));
    }
    assert.ok(
      read(lang + "archives/index.html").includes("<option>2026</option><option>2025</option><option>2024</option>"),
    );
    assert.ok(read(lang + "index.html").includes("<output></output>"));
    assert.ok(!read(lang + "index.html").includes("data-app="));
    const expected = index.map((post) => post.permalink);
    for (const section of ["", "posts/"]) {
      const links = [];
      for (const page of [1, 2, 3]) {
        const path = lang + section + (page === 1 ? "" : "page/" + page + "/");
        const html = read(path + "index.html");
        const url = "https://example.org/demo/" + path;
        assert.ok(html.includes('rel="canonical" href="' + url + '"'));
        assert.ok(html.includes('property="og:url" content="' + url + '"'));
        assert.ok(html.includes('aria-current="page">' + page + "</a>"));
        assert.equal(html.includes('rel="prev"'), page > 1);
        assert.equal(html.includes('rel="next"'), page < 3);
        assert.equal(html.includes('class="machine"'), section === "" && page === 1);
        const articles = [...html.matchAll(/<h3><a href="([^"]+)"/g)];
        assert.equal(articles.length, 2);
        links.push(...articles.map((m) => m[1]));
      }
      assert.deepEqual(links, expected);
    }
    const category =
      lang + "categories/" + (lang === "zh/" ? "功能" : lang === "ja/" ? "機能" : "features") + "/";
    assert.ok(read(lang + "posts/index.html").includes('data-all class="key" href="/demo/' + lang + 'posts/#feed"'));
    assert.ok(read(category + "index.html").includes('data-all class="key" href="/demo/' + lang + '#feed"'));
    assert.equal(read(category + "page/2/index.html").match(/class="plate tilt"/g).length, 2);
    assert.equal(read(lang + "archives/index.html").match(/data-date=/g).length, 6);
    assert.ok(!read(lang + "posts/getting-started/index.html").includes('class="comments wrap"'));
    const rss = read(lang + "index.xml");
    const links = [...rss.matchAll(/<guid>([^<]+)<\/guid>/g)];
    assert.deepEqual(links.map((m) => new URL(m[1]).pathname), expected);
    assert.ok(!rss.includes("&lt;iframe"), lang + " RSS should not contain raw iframe");
    assert.ok(!rss.includes("&lt;button"), lang + " RSS should not contain raw button");
    assert.ok(!rss.includes("ks-badge"), lang + " RSS should sanitize badge markup");
  }

  // Verify showcase posts cover all 7 shortcodes, 4 chart engines, 2 math engines, 5 alerts,
  // built-in highlight, render-image subpath prefixing, localized CC deeds, and page overrides.
  const shortcodes = read("posts/shortcodes-showcase/index.html");
  assert.match(shortcodes, /<pre tabindex="0" class="chroma">/);
  assert.match(shortcodes, /<button type="button" class="ks-spoiler" aria-expanded="false"/);
  assert.ok(shortcodes.includes('aria-controls="ks-panel-1-0"') && shortcodes.includes('aria-labelledby="ks-tab-1-0"'));
  assert.ok(shortcodes.includes("ks-badge-caution") && shortcodes.includes("ks-details") && shortcodes.includes("ks-grid") && shortcodes.includes("player.bilibili.com"));
  assert.ok(shortcodes.includes("https://creativecommons.org/licenses/by/4.0/\""));
  assert.ok(read("zh/posts/shortcodes-showcase/index.html").includes("https://creativecommons.org/licenses/by/4.0/deed.zh-hans"));
  assert.ok(read("ja/posts/shortcodes-showcase/index.html").includes("https://creativecommons.org/licenses/by/4.0/deed.ja"));

  const diagrams = read("posts/diagrams-and-charts/index.html");
  assert.ok(
    diagrams.includes("mermaid@13.") &&
      diagrams.includes("echarts@6.") &&
      diagrams.includes("chart.js@4.") &&
      diagrams.includes("@markmap/autoloader@1.") &&
      !diagrams.includes("renderAll"),
  );

  const typo = read("posts/code-and-typography/index.html");
  for (const kind of ["note", "tip", "important", "warning", "caution"]) {
    assert.ok(typo.includes(`class="alert alert-${kind}"`), "missing alert " + kind);
  }
  assert.ok(typo.includes('src="/demo/img/keystack-flow.svg"') && typo.includes('loading="lazy"'));

  const katexPost = read("posts/math-katex/index.html");
  assert.ok(katexPost.includes("katex.min.js") && !katexPost.includes("mathjax@"));

  const mathjaxPost = read("posts/math-mathjax-and-page-options/index.html");
  assert.ok(mathjaxPost.includes("mathjax@4.") && !mathjaxPost.includes("katex.min.js"));
  assert.ok(mathjaxPost.includes('class="outdate"') && mathjaxPost.includes("single-column"));

  // Custom i18n overrides
  const overrides = tempDir("keystack-i18n-");
  writeFileSync(join(overrides, "zh-CN.toml"), 'latest = "Custom title"\ncopy = "Custom copy"\nseoPostsDescription = "Custom SEO"\n');
  const custom = build([], { HUGO_I18NDIR: overrides });
  assert.ok(custom("zh/index.html").includes("Custom title"));
  assert.ok(custom("zh/posts/index.html").includes('name="description" content="Custom SEO"'));
  assert.equal(messages(custom("zh/index.html")).copy, "Custom copy");
  assert.equal(messages(custom("zh/index.html")).expand, "展开");
  assert.equal(messages(custom("index.html")).copy, "Copy");

  // Locale aliases including ja-JP
  for (const locale of ["zh-CN", "zh-Hans", "zh-Hans-CN", "en-US", "en-GB", "ja-JP"]) {
    const code = locale.toLowerCase();
    const language = code.split("-")[0];
    const config = join(tempDir("keystack-lang-"), "hugo.toml");
    const original = readFileSync(join(cwd, "hugo.toml"), "utf8");
    const english = language === "en";
    const japanese = language === "ja";
    writeFileSync(
      config,
      original
        .replaceAll("languages." + language, "languages." + code)
        .replace(english ? "en-US" : japanese ? "ja-JP" : "zh-CN", locale)
        .replace(
          'defaultContentLanguage = "en"',
          english ? 'defaultContentLanguage = "zh"' : 'defaultContentLanguage = "en"',
        ),
    );
    const localized = build(["--config", config]);
    const home = localized(code + "/index.html");
    const expectedHeading = english ? "Latest posts" : japanese ? "最新記事" : "最新文章";
    const expectedCopy = english ? "Copy" : japanese ? "コピー" : "复制";
    const expected404 = english ? "Page not found" : japanese ? "ページが見つかりません" : "没有找到这个页面";
    assert.ok(home.includes(expectedHeading));
    assert.equal(messages(home).copy, expectedCopy);
    assert.ok(localized(code + "/404.html").includes(expected404));
  }

  for (const [banner, expected] of [
    ["/img/banner.webp", "/demo/img/banner.webp"],
    ["/demo/img/banner.webp", "/demo/img/banner.webp"],
    ["https://cdn.example.org/image.webp", "https://cdn.example.org/image.webp"],
  ]) {
    const assets = build(["--baseURL", "https://example.org/demo/"], {
      HUGO_PARAMS_BANNER: banner,
      HUGO_PARAMS_FAVICON: "/icon.ico",
    });
    for (const lang of ["", "zh/"]) {
      const home = assets(lang + "index.html");
      assert.ok(home.includes('href="/demo/icon.ico"'));
      assert.ok(home.includes('src="' + expected + '"'));
      const article = assets(lang + "posts/getting-started/index.html");
      assert.ok(article.includes('src="' + expected + '"'));
      assert.ok(article.includes('property="og:image" content="' + new URL(expected, "https://example.org").href + '"'));
    }
  }

  // Services + on-demand diagram loading check
  const stress = build(["--config", "hugo.toml,../tests/services.toml"], {
    HUGO_PAGINATION_PAGERSIZE: "1",
  });
  assert.equal(stress("page/4/index.html").match(/…<\/span>/g).length, 1);
  assert.ok(stress("tags/layout/page/2/index.html").includes('rel="prev"'));
  assert.equal(stress("index.html").match(/adsbygoogle\.js/g)?.length, 1);
  assert.ok(!read("index.html").includes("adsbygoogle.js"));
  const preview = build(["--config", "hugo.toml,../tests/services.toml"], { HUGO_DEPLOY_ENV: "preview" });
  assert.ok(!preview("index.html").includes("adsbygoogle.js"));
  const guide = stress("posts/getting-started/index.html");
  assert.equal(guide.match(/data-provider=/g).length, 5);
  assert.ok(guide.includes('data-default="waline"'));
  assert.ok(guide.includes("katex.min.js"));
  // On-demand: getting-started.md has no diagram code blocks, so those bundles are skipped
  assert.ok(!guide.includes("mermaid.min.js"));
  assert.ok(!guide.includes("@markmap/autoloader@"));
  // diagrams-and-charts.md has mermaid & markmap blocks, so they load
  const stressDiagrams = stress("posts/diagrams-and-charts/index.html");
  assert.ok(
    stressDiagrams.includes("mermaid.min.js") &&
      stressDiagrams.includes("@markmap/autoloader@") &&
      stressDiagrams.includes('type="module"'),
  );
  assert.ok(!stress("posts/math-mathjax-and-page-options/index.html").includes('class="comments wrap"'));

  // Minimal config + autospace off
  const minimal = build(["--config", "hugo.toml,../tests/minimal.toml", "--baseURL", "https://example.org/demo/"]);
  for (const lang of ["", "zh/"]) {
    const home = minimal(lang + "index.html");
    assert.ok(!home.includes('data-autospace="true"'));
    assert.ok(!home.includes('class="machine"') && !home.includes("pad."));
    assert.ok(!home.includes("Hugo × KeyStack"));
    assert.ok(!minimal(lang + "posts/getting-started/index.html").includes("giscus.app"));
    assert.deepEqual(JSON.parse(minimal(lang + "index.json")), JSON.parse(read(lang + "index.json")));
  }

  // Isolated shortcode RSS sanitization, auto-menu i18n without taxonomy _index.md, and urlquery share check
  const miniSite = tempDir("keystack-mini-");
  mkdirSync(join(miniSite, "content/posts"), { recursive: true });
  writeFileSync(
    join(miniSite, "hugo.toml"),
    [
      'baseURL = "https://example.org/"',
      'defaultContentLanguage = "zh"',
      `themesDir = ${JSON.stringify(join(themeRoot, ".."))}`,
      `theme = ${JSON.stringify(basename(themeRoot.replace(/[\\/]+$/, "")))}`,
      "[languages.zh]",
      'locale = "zh-CN"',
      'title = "极简站"',
      "[params]",
      'share = ["copy", "twitter", "weibo"]',
    ].join("\n") + "\n",
  );
  writeFileSync(
    join(miniSite, "content/posts/second.md"),
    [
      "---",
      'title: "Second Note"',
      "date: 2026-01-02",
      'description: "Target summary for internal post-link card."',
      "---",
      "Hello second post.",
    ].join("\n") + "\n",
  );
  writeFileSync(
    join(miniSite, "content/posts/demo.md"),
    [
      "---",
      'title: "A & B? #1"',
      "date: 2026-01-01",
      'categories: ["dev"]',
      'tags: ["go"]',
      "---",
      '{{< badge "v2" "tip" >}} {{< bilibili bvid="BV1xx411c7mD" p="2" >}}',
      '{{< details "More" >}}Extra info{{< /details >}}',
      '{{< grid cols="2" >}}{{< card-link title="Docs" url="https://example.org/docs" desc="Guide" >}}{{< /grid >}}',
      '{{< post-link "posts/second" >}}',
      '{{< gallery cols="2" >}}![One](/img/one.png)\n![Two](/img/two.png){{< /gallery >}}',
      '{{< gallery height="240" >}}![Three](/img/three.png)\n![Four](/img/four.png){{< /gallery >}}',
      '{{< spoiler >}}secret{{< /spoiler >}}',
      '{{< tabs >}}{{< tab "One" >}}Alpha{{< /tab >}}{{< tab "Two" >}}Beta{{< /tab >}}{{< /tabs >}}',
      "<!--more-->",
      "```go\npackage main\n```",
    ].join("\n") + "\n",
  );
  const miniRead = build([], {}, false, miniSite);
  const miniHome = miniRead("index.html");
  assert.ok(miniHome.includes(">分类</span>") && miniHome.includes(">标签</span>"), "auto-nav should localize taxonomy links");
  const miniPost = miniRead("posts/demo/index.html").replaceAll("&#43;", "+").replaceAll("&amp;", "&");
  assert.ok(miniPost.includes("text=A+%26+B%3F+%231") && !miniPost.includes("%2526"), "X share link should urlquery-encode title without double-encoding");
  assert.ok(miniPost.includes("title=A+%26+B%3F+%231") && !miniPost.includes("%2526"), "Weibo share link should urlquery-encode title without double-encoding");
  assert.ok(miniPost.includes('class="chroma"'), "built-in render-codeblock should highlight without site markup config");
  assert.ok(!miniPost.includes("banner-topics"), "article banner should not render categories above the title");
  assert.ok(
    miniPost.includes('<div class="chips"><a class="topic" href="/categories/dev/">Dev</a><span class="chip-sep" aria-hidden="true"></span><a href="/tags/go/">#Go</a></div>'),
    "article reading bar should render category chips before tags",
  );
  assert.ok(miniPost.includes('class="ks-post-card"') && miniPost.includes("Second Note"), "post-link shortcode should render internal post card");
  assert.ok(miniPost.includes('class="ks-gallery" data-layout="grid" data-cols="2"'), "gallery shortcode with cols should render fixed grid mode");
  assert.ok(miniPost.includes('class="ks-gallery" data-layout="justified" data-target-height="240"'), "gallery shortcode without cols should default to justified adaptive mode");
  assert.ok(miniPost.includes("字</span>"), "article header should render word count");
  const miniRss = miniRead("index.xml");
  assert.ok(!miniRss.includes("&lt;iframe") && !miniRss.includes("&lt;button") && !miniRss.includes("&lt;details") && !miniRss.includes("ks-grid") && !miniRss.includes("ks-badge") && !miniRss.includes("ks-post-card") && !miniRss.includes("ks-gallery"), "RSS must strip shortcode interactive/styled markup");
  assert.ok(miniRss.includes("https://www.bilibili.com/video/BV1xx411c7mD/?p=2"), "bilibili.xml should emit watch link");
  assert.ok(miniRss.includes("Alpha") && miniRss.includes("Beta") && miniRss.includes("Extra info"), "tabs.xml and details.xml should emit all content");

  console.log("KeyStack multilingual site checks passed.");
} finally {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true });
  }
}

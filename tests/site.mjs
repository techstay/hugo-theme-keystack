import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../exampleSite/", import.meta.url));
function build(extra = [], env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "keystack-"));
  execFileSync("hugo", ["--destination", dir, "--panicOnWarning", "--printI18nWarnings", ...extra], {
    cwd, env: { ...process.env, ...env }, stdio: "inherit",
  });
  return (file) => readFileSync(join(dir, file), "utf8");
}
function messages(html) {
  const value = html.match(/data-messages="([^"]+)"/)[1];
  return JSON.parse(value.replaceAll("&#34;", '"').replaceAll("&amp;", "&"));
}
const read = build(["--baseURL", "https://example.org/demo/"]);
for (const lang of ["", "zh/"]) {
  const index = JSON.parse(read(lang + "index.json"));
  assert.equal(index.length, 7);
  const home = read(lang + "index.html");
  assert.doesNotMatch(read(lang + "about/index.html"), /0001[.-]01[.-]01/);
  const ui = messages(home);
  for (const file of ["desk", "toys", "pad", "archive"]) {
    const source = readFileSync(join(cwd, "../assets", file + ".js"), "utf8");
    for (const [, key] of source.matchAll(/\bmessages\.(\w+)\b/g)) {
      if (key !== "js") assert.ok(ui[key], file + " missing translation for " + key);
    }
  }
  assert.equal(ui.copy, lang ? "复制" : "Copy");
  assert.equal(ui.postSingle, lang ? "{n} 篇文章" : "{n} post");
  assert.equal(ui.linePlural, lang ? "{n} 行" : "{n} lines");
  assert.ok(home.includes(lang ? "7 篇文章" : "7 posts"));
  assert.ok(home.includes(lang ? 'aria-label="列表"' : 'aria-label="List"'));
  assert.ok(read(lang + "page/2/index.html").includes(lang ? "第 2 页" : "Page 2"));
  assert.ok(read(lang + "archives/index.html").includes("<option>2025</option><option>2024</option>"));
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
      assert.ok(html.includes('aria-current="page">' + page + '</a>'));
      assert.equal(html.includes('rel="prev"'), page > 1);
      assert.equal(html.includes('rel="next"'), page < 3);
      assert.equal(html.includes('class="machine"'), section === "" && page === 1);
      const articles = [...html.matchAll(/<h3><a href="([^"]+)"/g)];
      assert.equal(articles.length, page === 3 ? 1 : 3);
      links.push(...articles.map((m) => m[1]));
    }
    assert.deepEqual(links, expected);
  }
  const category = lang + "categories/" + (lang ? "编程" : "code") + "/";
  assert.ok(read(lang + "posts/index.html").includes('data-all class="key" href="/demo/' + lang + 'posts/#feed"'));
  assert.ok(read(category + "index.html").includes('data-all class="key" href="/demo/' + lang + '#feed"'));
  assert.equal(read(category + "page/2/index.html").match(/class="plate tilt"/g).length, 1);
  assert.equal(read(lang + "archives/index.html").match(/data-date=/g).length, 7);
  assert.ok(!read(lang + "posts/latency/index.html").includes('class="comments wrap"'));
  const rss = read(lang + "index.xml");
  const links = [...rss.matchAll(/<guid>([^<]+)<\/guid>/g)];
  assert.deepEqual(links.map((m) => new URL(m[1]).pathname), expected);
}
const demo = read("posts/concurrency/index.html");
assert.match(demo, /<button type="button" class="ks-spoiler" aria-expanded="false"/);
assert.ok(demo.includes("markmap-autoloader") && !demo.includes("renderAll"));
const overrides = mkdtempSync(join(tmpdir(), "keystack-i18n-"));
writeFileSync(join(overrides, "zh-CN.toml"), 'latest = "Custom title"\ncopy = "Custom copy"\n');
const custom = build([], { HUGO_I18NDIR: overrides });
assert.ok(custom("zh/index.html").includes("Custom title"));
assert.equal(messages(custom("zh/index.html")).copy, "Custom copy");
assert.equal(messages(custom("zh/index.html")).expand, "展开");
assert.equal(messages(custom("index.html")).copy, "Copy");

for (const locale of ["zh-CN", "zh-Hans", "zh-Hans-CN", "en-US", "en-GB"]) {
  const code = locale.toLowerCase();
  const language = code.split("-")[0];
  const config = join(mkdtempSync(join(tmpdir(), "keystack-lang-")), "hugo.toml");
  const original = readFileSync(join(cwd, "hugo.toml"), "utf8");
  const english = language === "en";
  writeFileSync(config, original.replaceAll("languages." + language, "languages." + code)
    .replace(english ? "en-US" : "zh-CN", locale)
    .replace('defaultContentLanguage = "en"', english ? 'defaultContentLanguage = "zh"' : 'defaultContentLanguage = "en"'));
  const localized = build(["--config", config]);
  const home = localized(code + "/index.html");
  assert.ok(home.includes(english ? "Latest posts" : "最新文章"));
  assert.equal(messages(home).copy, english ? "Copy" : "复制");
  assert.ok(localized(code + "/404.html").includes(english ? "Page not found" : "没有找到这个页面"));
  assert.ok(localized("index.html").includes(english ? "最新文章" : "Latest posts"));
}
for (const [banner, expected] of [
  ["/img/banner.webp", "/demo/img/banner.webp"],
  ["/demo/img/banner.webp", "/demo/img/banner.webp"],
  ["https://cdn.example.org/image.webp", "https://cdn.example.org/image.webp"],
]) {
  const assets = build(["--baseURL", "https://example.org/demo/"], {
    HUGO_PARAMS_BANNER: banner, HUGO_PARAMS_FAVICON: "/icon.ico",
  });
  for (const lang of ["", "zh/"]) {
    const home = assets(lang + "index.html");
    assert.ok(home.includes('href="/demo/icon.ico"'));
    assert.ok(home.includes('src="' + expected + '"'));
    const article = assets(lang + "posts/latency/index.html");
    assert.ok(article.includes('src="' + expected + '"'));
    assert.ok(article.includes('property="og:image" content="' + new URL(expected, "https://example.org").href + '"'));
  }
}
const stress = build(["--config", "hugo.toml,../tests/services.toml"], {
  HUGO_PAGINATION_PAGERSIZE: "1",
});
assert.equal(stress("page/4/index.html").match(/…<\/span>/g).length, 2);
assert.ok(stress("tags/timing/page/2/index.html").includes('rel="prev"'));
const article = stress("posts/latency/index.html");
assert.equal(article.match(/data-provider=/g).length, 5);
assert.ok(article.includes('data-default="waline"'));
assert.ok(article.includes("katex.min.js") && article.includes("mermaid.min.js"));
assert.ok(!stress("posts/paths/index.html").includes('class="comments wrap"'));
const minimal = build(["--config", "hugo.toml,../tests/minimal.toml", "--baseURL", "https://example.org/demo/"]);
for (const lang of ["", "zh/"]) {
  const home = minimal(lang + "index.html");
  assert.ok(!home.includes('class="machine"') && !home.includes("pad."));
  assert.ok(!home.includes("Hugo × KeyStack"));
  assert.ok(!minimal(lang + "posts/latency/index.html").includes("giscus.app"));
  assert.deepEqual(JSON.parse(minimal(lang + "index.json")), JSON.parse(read(lang + "index.json")));
}
console.log("KeyStack bilingual site checks passed.");

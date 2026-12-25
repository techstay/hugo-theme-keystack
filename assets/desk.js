import { messages, count } from "./messages.js";
import { launchToy } from "./toys.js";

const $ = (s, parent = document) => parent.querySelector(s);
const all = (s, parent = document) => Array.from(parent.querySelectorAll(s));
const root = document.documentElement;
const home = document.body.dataset.root;
const routes = JSON.parse(document.body.dataset.routes);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
function read(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function save(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch {}
}
const nav = $("#nav");
const palette = $("#palette"),
  query = $("#query"),
  hits = $("#hits");
let index,
  loading,
  selected = 0;
async function load() {
  if (!loading)
    loading = fetch(home + "index.json")
      .then((r) => {
        if (!r.ok) throw new Error("Search index unavailable");
        return r.json();
      })
      .then((v) => {
        if (!Array.isArray(v)) throw new Error("Invalid search index");
        index = v;
      })
      .catch(() => {
        loading = null;
      });
  await loading;
}
function showMenu(open) {
  nav.classList.toggle("shown", open);
  $(".menu").setAttribute("aria-expanded", String(open));
}
function applyMode(mode) {
  if (root.dataset.mode === mode) return;
  root.dataset.mode = mode;
  updateComments();
  document.dispatchEvent(new CustomEvent("keystack:theme", { detail: mode }));
}
function theme() {
  const mode = root.dataset.mode === "dark" ? "light" : "dark";
  save("keystack", mode);
  applyMode(mode);
}
function syncTheme() {
  const saved = read("keystack");
  const mode = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyMode(mode);
}
function syncWideButtons(wide) {
  for (const btn of all('[data-action="wide"]')) {
    btn.setAttribute("aria-pressed", String(wide));
    const label = wide ? messages.exitWide : messages.enterWide;
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }
}
function applyWide(wide) {
  const next = wide ? "true" : "false";
  const changed = root.dataset.wide !== next;
  root.dataset.wide = next;
  syncWideButtons(wide);
  if (changed) {
    document.dispatchEvent(new CustomEvent("keystack:wide", { detail: wide }));
  }
}
function toggleWide() {
  const wide = root.dataset.wide !== "true";
  save("desk-wide", String(wide));
  applyWide(wide);
}
syncWideButtons(root.dataset.wide === "true");
addEventListener("pageshow", (e) => {
  if (e.persisted) {
    syncTheme();
    const savedWide = read("desk-wide");
    if (savedWide === "true" || savedWide === "false") applyWide(savedWide === "true");
  }
});
addEventListener("storage", (e) => {
  if (e.key === "keystack") syncTheme();
  if (e.key === "desk-wide" && (e.newValue === "true" || e.newValue === "false")) {
    applyWide(e.newValue === "true");
  }
});
const comments = $(".comments");
function updateComments() {
  const mode = root.dataset.mode;
  const giscus = $("#comments-giscus script");
  $(".giscus-frame")?.contentWindow?.postMessage(
    { giscus: { setConfig: { theme: giscus?.dataset[mode] || mode } } },
    "https://giscus.app",
  );
  if ($("#comments-utterances script")?.dataset.auto)
    $(".utterances-frame")?.contentWindow?.postMessage(
      { type: "set-theme", theme: "github-" + mode }, "https://utteranc.es",
    );
}
if (comments) {
  function activate(provider) {
    for (const button of all("[data-provider]", comments))
      button.setAttribute("aria-pressed", String(button.dataset.provider === provider));
    for (const panel of all('[id^="comments-"]', comments))
      panel.hidden = panel.id !== "comments-" + provider;
    const panel = $("#comments-" + provider, comments);
    const template = $("template", panel);
    if (!template) return;
    const fragment = template.content.cloneNode(true);
    const source = $("script", fragment);
    const script = document.createElement("script");
    for (const attr of source.attributes) script.setAttribute(attr.name, attr.value);
    script.textContent = source.textContent;
    if (provider === "giscus") script.dataset.theme = script.dataset[root.dataset.mode];
    if (provider === "utterances" && script.getAttribute("theme") === "auto") {
      script.dataset.auto = "true";
      script.setAttribute("theme", "github-" + root.dataset.mode);
    }
    if (provider === "twikoo")
      script.onload = () => window.twikoo.init({
        el: "#twikoo", envId: script.dataset.env, region: script.dataset.region || undefined,
        lang: messages.commentLocale,
      });
    script.onerror = () => {
      panel.append(messages.commentsUnavailable);
    };
    source.replaceWith(script);
    template.replaceWith(fragment);
  }
  for (const button of all("[data-provider]", comments))
    button.onclick = () => activate(button.dataset.provider);
  activate(comments.dataset.default);
}
const actions = {
  menu: () => showMenu(!nav.classList.contains("shown")),
  theme,
  wide: toggleWide,
  search: () => openSearch(""),
  console: () => openSearch("/"),
  top: () => window.scrollTo(0, 0),
  close: (btn) => btn.closest("dialog").close(),
  posts: () =>
    $("#feed") ? $("#feed").scrollIntoView() : location.assign(routes.posts || home),
  archives: () => location.assign(routes.archives || home),
  categories: () => location.assign(routes.categories || home),
  tags: () => location.assign(routes.tags || home),
  about: () => location.assign(routes.about || home),
  random: async () => {
    await load();
    location.assign(
      index?.length
        ? index[Math.floor(Math.random() * index.length)].permalink
        : routes.posts || home,
    );
  },
  copylink: async (button) => {
    const url = location.href.split("#")[0];
    clearTimeout(button._copyTimer);
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = "✓";
      button._copyTimer = setTimeout(() => (button.textContent = messages.copyLink), 1400);
    } catch {
      window.prompt(messages.copyLink, url);
    }
  },
  smaller: () => changeFont(-1),
  larger: () => changeFont(1),
  matrix: () => launchToy($("#rain"), "matrix", messages),
  pipes: () => launchToy($("#rain"), "pipes", messages),
};
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!e.target.closest("#nav,.menu")) showMenu(false);
  if (btn) {
    const action = btn.dataset.action;
    document.dispatchEvent(
      new CustomEvent("keystack:press", { detail: action }),
    );
    actions[action]?.(btn);
  }
  if (e.target.matches("dialog")) e.target.close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") showMenu(false);
  if (
    e.isComposing ||
    $("dialog[open]") ||
    e.target.closest("input,textarea,select,[contenteditable]")
  )
    return;
  if (
    ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
    e.key === "/" ||
    e.key === "\u0060"
  ) {
    e.preventDefault();
    const command = e.key === "\u0060";
    document.dispatchEvent(
      new CustomEvent("keystack:press", {
        detail: command ? "console" : "search",
      }),
    );
    openSearch(command ? "/" : "");
  }
});
const commands = [
  ["random", messages.randomPost],
  ["theme", messages.switchTheme],
  ["wide", messages.toggleWide],
  ["matrix", messages.digitalRain],
  ["pipes", messages.neonPipes],
  ["archives", messages.archives],
  ["categories", messages.categories],
  ["tags", messages.tags],
  ["about", messages.about],
];
function select(i) {
  selected = i;
  Array.from(hits.children).forEach((el, j) =>
    el.classList.toggle("chosen", j === i),
  );
  hits.children[i]?.scrollIntoView({ block: "nearest" });
}
let pendingSearch;
let debounce;
async function remoteSearch(q, signal) {
  const {app, key, index: name, limit} = palette.dataset;
  if (!/^[a-z0-9]+$/i.test(app)) return;
  try {
    const response = await fetch(
      "https://" + app + "-dsn.algolia.net/1/indexes/" + encodeURIComponent(name) + "/query",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Algolia-Application-Id": app,
          "X-Algolia-API-Key": key,
        },
        body: JSON.stringify({query: q, hitsPerPage: Number(limit)}),
        signal,
      },
    );
    if (!response.ok) return;
    const data = await response.json();
    if (signal.aborted || !palette.open) return;
    // Match against this build so deleted or renamed hits cannot send readers to stale URLs.
    const paths = new Map();
    const normalize = (path) => {
      try {
        return decodeURI(path).replace(/[/]+$/, "");
      } catch {
        return path.replace(/[/]+$/, "");
      }
    };
    for (const post of index || []) {
      for (const alias of post.aliases || []) paths.set(normalize(alias), post);
      paths.set(normalize(post.permalink), post);
    }
    const posts = new Set();
    for (const hit of data.hits) {
      if (!hit.permalink) continue;
      const url = new URL(hit.permalink, location.href);
      if (url.origin !== location.origin) continue;
      const current = index ? paths.get(normalize(url.pathname)) : hit;
      if (current?.title) posts.add(current);
    }
    if (posts.size) results(posts);
  } catch {
    // Keep local results on offline, invalid or cancelled requests.
  }
}
function results(remote) {
  clearTimeout(debounce);
  pendingSearch?.abort();
  const q = query.value.trim().toLowerCase();
  if (!remote && palette.dataset.app && q && !q.startsWith("/") && !q.endsWith("neofetch")) {
    pendingSearch = new AbortController();
    debounce = setTimeout(() => remoteSearch(q, pendingSearch.signal), 240);
  }
  hits.replaceChildren();
  const commandMode = q.startsWith("/");
  const add = (key, label, run) => {
    const button = document.createElement("button");
    const strong = document.createElement("strong");
    strong.textContent = key;
    button.append(strong, label);
    button.onclick = () => {
      palette.close();
      run();
    };
    hits.append(button);
  };
  for (const [cmd, label] of commands) {
    if (cmd in routes && !routes[cmd]) continue;
    if ((commandMode && ("/" + cmd).startsWith(q)) || cmd === q)
      add("/" + cmd, label, actions[cmd]);
  }
  if (q.endsWith("neofetch") && index) {
    hits.textContent =
      "KeyStack / Hugo · " +
      root.lang +
      " · " +
      count("post", index.length);
  } else if (!commandMode && (remote || index)) {
    for (const post of new Set([...(remote || []), ...(index || [])])) {
      if (
        remote?.has(post) || [post.title, post.content, ...(post.tags || []), ...(post.categories || [])]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
        add(post.date || "", post.title, () => location.assign(post.permalink));
    }
  }
  if (!hits.hasChildNodes())
    hits.textContent = index
      ? messages.noMatches
      : loading
        ? messages.loading
        : messages.indexUnavailable;
  select(0);
}
async function openSearch(value) {
  query.value = value;
  palette.showModal();
  query.focus();
  const ready = load();
  results();
  await ready;
  if (palette.open) results();
}
query.oninput = () => results();
palette.onclose = () => {
  clearTimeout(debounce);
  pendingSearch?.abort();
};
query.onkeydown = (e) => {
  if (e.isComposing) return;
  const n = hits.childElementCount;
  if (n && ["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    select((selected + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
  }
};
$("form", palette).onsubmit = (e) => {
  e.preventDefault();
  hits.children[selected]?.click();
};

function bindTilt(scope = document) {
  for (const tile of all(".tilt", scope)) {
    tile.onpointermove = (e) => {
      if (motion.matches || e.pointerType === "touch") return;
      const rect = tile.getBoundingClientRect();
      tile.style.setProperty(
        "--glint",
        ((e.clientX - rect.left) / rect.width) * 100 + "%",
      );
      tile.style.setProperty(
        "--glint-y",
        (e.clientY - rect.top) / rect.height >= 0.5 ? "100%" : "0%",
      );
      tile.style.setProperty(
        "--y",
        ((e.clientX - rect.left) / rect.width - 0.5) * 6 + "deg",
      );
      tile.style.setProperty(
        "--x",
        (0.5 - (e.clientY - rect.top) / rect.height) * 9 + "deg",
      );
    };
    tile.onpointerleave = () => {
      tile.style.removeProperty("--glint");
      tile.style.removeProperty("--glint-y");
      tile.style.removeProperty("--x");
      tile.style.removeProperty("--y");
    };
  }
}
bindTilt();
// Keep the initialized WebGL canvas when returning to the home feed.
const homeHero = $("main > .hero:not(.profile)");
const feedMetadata = [
  'link[rel="canonical"]',
  'link[hreflang]',
  'meta[name="description"]',
  'meta[property^="og:"]',
].join(",");
let feedAbort;
async function swapFeed(href, push = true, feedOrigin = null) {
  const current = $("#feed");
  if (!current) return false;
  feedAbort?.abort();
  feedAbort = new AbortController();
  const cleanUrl = href.split("#")[0];
  try {
    const res = await fetch(cleanUrl, { signal: feedAbort.signal });
    if (!res.ok) return false;
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    const next = doc.querySelector("#feed");
    if (!next) return false;
    const showHero = !!$("main > .hero", doc);
    // A direct visit to a category did not load the home keypad bundle.
    if (showHero && !homeHero) return false;
    const offset = current.getBoundingClientRect().top;
    if (showHero) current.before(homeHero);
    else homeHero?.remove();
    for (const node of all(feedMetadata, document.head)) node.remove();
    document.head.append(...all(feedMetadata, doc.head));
    nav.replaceChildren(...$("#nav", doc).childNodes);
    for (const link of all(".utilities .lang")) link.remove();
    $(".utilities .menu").before(...all(".utilities .lang", doc));
    next.classList.add("swapped");
    current.replaceWith(next);
    if (doc.title) document.title = doc.title;
    if (push) history.pushState({ feed: true, feedOrigin }, "", cleanUrl);
    bindTilt(next);
    bindFeed(next);
    if (push) {
      const delta = next.getBoundingClientRect().top - offset;
      window.scrollBy({ top: delta, behavior: "instant" });
    }
    return true;
  } catch (err) {
    if (err?.name === "AbortError") return true;
    return false;
  }
}
function bindFeed(scope = $("#feed")) {
  if (!scope) return;
  const feed = $(".cards", scope);
  if (feed) {
    const cards = all(".plate", feed);
    for (const card of cards)
      card.addEventListener("click", (e) => {
        if (!e.target.closest("a,button") && !getSelection().toString())
          $("h3 a", card).click();
      });
    function display(animate) {
      for (const [i, card] of cards.entries()) {
        const count = i + 1;
        card.classList.toggle("flip", count % 2 === 0);
        if (!card.hidden && animate && !motion.matches && count <= 5) {
          card.animate(
            [
              {
                transform: "perspective(950px) rotateX(-17deg) translateZ(-95px)",
                opacity: 0.25,
              },
              {
                transform: "perspective(950px) rotateX(0) translateZ(0)",
                opacity: 1,
              },
            ],
            {
              duration: 400,
              delay: count * 40,
              fill: "backwards",
              easing: "ease-out",
            },
          );
        }
      }
    }
    function layout(v) {
      root.dataset.view = v;
      feed.classList.toggle("grid", v === "grid");
      for (const button of all("[data-view]", scope))
        button.setAttribute("aria-pressed", String(button.dataset.view === v));
    }
    for (const button of all("[data-view]", scope))
      button.onclick = () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        const view = button.dataset.view;
        layout(view);
        save("desk-view", view);
        display(true);
      };
    layout(read("desk-view") || "list");
    display(false);
  }
  for (const link of all(".pager a[aria-current='page']", scope)) {
    link.addEventListener("click", (e) => e.preventDefault());
  }
  // Each history entry remembers its unfiltered list, including the page number.
  const reset = $(".filters [data-all]", scope);
  if (!reset) return;
  const filtered = !reset.hasAttribute("aria-current");
  const origin = filtered ? history.state?.feedOrigin : location.pathname + location.search;
  if (filtered && origin) reset.href = origin + "#feed";
  const links = all(".filters a", scope);
  if (filtered && origin) links.push(...all(".pager a:not([aria-current])", scope));
  for (const link of links) {
    link.addEventListener("click", async (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (link.getAttribute("aria-current") === "page") return;
      const paging = !!link.closest(".pager");
      const ok = await swapFeed(link.href, true, link === reset ? null : origin);
      if (!ok) location.assign(link.href);
      else if (paging) $("#feed").scrollIntoView();
    });
  }
}
bindFeed();
addEventListener("popstate", async () => {
  if (!$("#feed")) return;
  const ok = await swapFeed(location.href, false);
  if (!ok) location.reload();
});
let font = Number(read("desk-font")) || 17;
function changeFont(delta) {
  font = Math.min(24, Math.max(14, font + delta));
  root.style.setProperty("--font", font + "px");
  save("desk-font", font);
}
const prose = $(".prose");
const resumeKey = "desk:" + location.pathname;
if (prose) {
  changeFont(0);
  const resume = $("[data-action=resume]");
  const y = Number(read(resumeKey));
  resume.hidden = !(y > 480);
  actions.resume = () => {
    window.scrollTo(0, y);
    resume.hidden = true;
  };
  for (const pre of all("pre", prose)) {
    const codeEl = $("code", pre);
    const rawLang =
      codeEl?.dataset.lang ||
      codeEl?.className.match(/language-([^\s]+)/)?.[1] ||
      "";
    if (["mermaid", "echarts", "chartjs", "markmap"].includes(rawLang.toLowerCase())) continue;

    const rawText = (codeEl ? codeEl.textContent : pre.innerText) || "";
    const lineCount = Math.max(1, rawText.replace(/\n$/, "").split("\n").length);
    const collapsible = lineCount > 18;

    const frame = document.createElement("div");
    frame.className = "code" + (collapsible ? " collapsed" : "");

    const head = document.createElement("div");
    head.className = "code-head";

    const meta = document.createElement("div");
    meta.className = "code-meta";
    if (rawLang && rawLang.toLowerCase() !== "fallback") {
      const badge = document.createElement("span");
      badge.className = "code-lang";
      badge.textContent = rawLang;
      meta.append(badge);
    }
    const countLabel = document.createElement("span");
    countLabel.className = "code-count";
    countLabel.textContent = count("line", lineCount);
    meta.append(countLabel);

    const actionsBar = document.createElement("div");
    actionsBar.className = "code-actions";

    if (collapsible) {
      const toggle = document.createElement("button");
      toggle.className = "key code-toggle";
      const updateToggle = () => {
        const closed = frame.classList.contains("collapsed");
        toggle.setAttribute("aria-expanded", String(!closed));
        toggle.textContent = closed ? messages.expand : messages.collapse;
      };
      updateToggle();
      toggle.onclick = () => {
        frame.classList.toggle("collapsed");
        updateToggle();
      };
      actionsBar.append(toggle);
    }

    let closeFull = null;
    const fullBtn = document.createElement("button");
    fullBtn.className = "key code-full";
    fullBtn.textContent = messages.fullscreen;
    fullBtn.onclick = () => {
      if (closeFull) {
        closeFull();
        return;
      }
      const first = frame.getBoundingClientRect();
      const placeholder = document.createElement("div");
      placeholder.className = "code-placeholder";
      placeholder.style.height = first.height + "px";
      const backdrop = document.createElement("div");
      backdrop.className = "code-backdrop";
      const inertNodes = [];
      for (const child of document.body.children) {
        if (child !== backdrop && child !== frame && !child.inert) {
          child.inert = true;
          inertNodes.push(child);
        }
      }
      frame.before(placeholder);
      document.body.append(backdrop, frame);
      root.classList.add("code-lock");
      frame.classList.add("fullscreen");
      frame.setAttribute("role", "dialog");
      frame.setAttribute("aria-modal", "true");
      fullBtn.textContent = messages.exit;
      fullBtn.setAttribute("aria-pressed", "true");
      fullBtn.focus();

      const last = frame.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      const sx = first.width / last.width;
      const sy = first.height / last.height;
      if (!motion.matches) {
        frame.animate(
          [
            {
              transformOrigin: "top left",
              transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        );
        backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      }

      let closing = false;
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closeFull?.();
        }
      };
      const onHide = () => closeFull?.(true);
      addEventListener("keydown", onKey, true);
      addEventListener("pagehide", onHide);
      backdrop.onclick = () => closeFull?.();

      closeFull = (instant = false) => {
        if (closing) return;
        closing = true;
        removeEventListener("keydown", onKey, true);
        removeEventListener("pagehide", onHide);
        const target = placeholder.getBoundingClientRect();
        const cur = frame.getBoundingClientRect();
        const cdx = target.left - cur.left;
        const cdy = target.top - cur.top;
        const csx = target.width / cur.width;
        const csy = target.height / cur.height;

        let anim;
        const finish = () => {
          if (anim) {
            anim.onfinish = null;
            anim.oncancel = null;
            anim.cancel();
          }
          frame.classList.remove("fullscreen");
          frame.removeAttribute("role");
          frame.removeAttribute("aria-modal");
          placeholder.replaceWith(frame);
          backdrop.remove();
          for (const node of inertNodes) node.inert = false;
          root.classList.remove("code-lock");
          fullBtn.textContent = messages.fullscreen;
          fullBtn.removeAttribute("aria-pressed");
          if (!instant) fullBtn.focus();
          closeFull = null;
        };

        if (instant || motion.matches) {
          finish();
          return;
        }
        backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 210,
          fill: "forwards",
        });
        anim = frame.animate(
          [
            { transformOrigin: "top left", transform: "none" },
            {
              transformOrigin: "top left",
              transform: `translate(${cdx}px, ${cdy}px) scale(${csx}, ${csy})`,
            },
          ],
          {
            duration: 240,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            fill: "forwards",
          },
        );
        anim.onfinish = finish;
        anim.oncancel = finish;
      };
    };
    actionsBar.append(fullBtn);

    const copy = document.createElement("button");
    copy.className = "key duplicate";
    copy.textContent = messages.copy;
    let copyTimer;
    copy.onclick = async () => {
      clearTimeout(copyTimer);
      try {
        await navigator.clipboard.writeText(rawText);
        copy.textContent = "✓";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(codeEl || pre);
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(range);
        copy.textContent = "Ctrl C";
      }
      copyTimer = setTimeout(() => (copy.textContent = messages.copy), 1600);
    };
    actionsBar.append(copy);
    head.append(meta, actionsBar);

    const body = document.createElement("div");
    body.className = "code-body";
    const gutter = document.createElement("span");
    gutter.className = "code-gutter";
    gutter.setAttribute("aria-hidden", "true");
    gutter.textContent = Array.from({ length: lineCount }, (_, i) => i + 1).join("\n");

    pre.before(frame);
    body.append(gutter, pre);
    frame.append(head, body);
  }
  const viewer = $("#viewer");
  const viewerImg = $("#viewer img");
  const viewerCaption = $("#viewer .viewer-caption");
  const viewerCounter = $("#viewer .viewer-counter");
  const viewerPrev = $("#viewer [data-viewer=prev]");
  const viewerNext = $("#viewer [data-viewer=next]");
  const viewerImgs = [];
  let viewerIndex = 0;

  function showViewerAt(index) {
    if (!viewer || !viewerImg || !viewerImgs.length) return;
    viewerIndex = (index + viewerImgs.length) % viewerImgs.length;
    const current = viewerImgs[viewerIndex];
    viewerImg.src = current.currentSrc || current.src;
    viewerImg.alt = current.alt || "";
    if (viewerCaption) {
      const cap = (current.alt || "").trim();
      viewerCaption.textContent = cap;
      viewerCaption.hidden = !cap;
    }
    const multi = viewerImgs.length > 1;
    if (viewerPrev) viewerPrev.hidden = !multi;
    if (viewerNext) viewerNext.hidden = !multi;
    if (viewerCounter) {
      viewerCounter.textContent = `${viewerIndex + 1} / ${viewerImgs.length}`;
      viewerCounter.hidden = !multi;
    }
  }

  for (const img of all("img", prose)) {
    if (img.closest("a")) continue;
    const idx = viewerImgs.length;
    viewerImgs.push(img);
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "zoom";
    zoom.setAttribute("aria-label", img.alt || messages.zoom);
    img.before(zoom);
    zoom.append(img);
    zoom.onclick = () => {
      showViewerAt(idx);
      if (!viewer.open) viewer.showModal();
    };
  }
  if (viewer) {
    viewerPrev?.addEventListener("click", () => showViewerAt(viewerIndex - 1));
    viewerNext?.addEventListener("click", () => showViewerAt(viewerIndex + 1));
    viewer.addEventListener("click", (e) => {
      if (e.target === viewer || e.target.classList?.contains("viewer-stage")) {
        viewer.close();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (!viewer.open || viewerImgs.length <= 1) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showViewerAt(viewerIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showViewerAt(viewerIndex + 1);
      }
    });
  }

  for (const wall of all(".ks-gallery", prose)) {
    const tiles = all("button.zoom", wall);
    if (!tiles.length) continue;

    const items = tiles.map((btn, i) => {
      btn.style.setProperty("--ks-i", String(i));
      const img = $("img", btn);
      const caption = (img?.alt || "").trim();
      if (caption && !$(".ks-gallery-cap", btn)) {
        const cap = document.createElement("span");
        cap.className = "ks-gallery-cap";
        cap.textContent = caption;
        btn.append(cap);
      }
      const hasDims = img && img.naturalWidth > 0 && img.naturalHeight > 0;
      const ratio = hasDims ? Math.max(0.45, Math.min(2.6, img.naturalWidth / img.naturalHeight)) : 4 / 3;
      return { btn, img, ratio };
    });

    if (wall.dataset.layout !== "justified") continue;

    const customH = Number(wall.dataset.targetHeight) || 0;
    const gap = 12;
    let settled = false;

    const layoutGallery = () => {
      const width = wall.clientWidth;
      if (!width) return;

      const rows = [];
      if (width < 420) {
        for (const it of items) rows.push({ items: [it], sumRatio: it.ratio });
      } else {
        const targetH = customH || (width < 560 ? 170 : width >= 960 ? 250 : 220);
        const maxPerRow = width < 560 ? 2 : width >= 980 ? 4 : 3;
        let row = [];
        let sumRatio = 0;
        for (const it of items) {
          const projected = (sumRatio + it.ratio) * targetH + gap * row.length;
          if (row.length && (projected > width * 1.08 || row.length >= maxPerRow)) {
            rows.push({ items: row, sumRatio });
            row = [it];
            sumRatio = it.ratio;
          } else {
            row.push(it);
            sumRatio += it.ratio;
          }
        }
        if (row.length) rows.push({ items: row, sumRatio });
      }

      const fallbackTargetH = customH || (width < 560 ? 170 : width >= 960 ? 250 : 220);
      const frag = document.createDocumentFragment();
      rows.forEach((r, rIdx) => {
        const rowEl = document.createElement("div");
        rowEl.className = "ks-gallery-row";
        const isSingleOrphan = r.items.length === 1 && rIdx === rows.length - 1 && items.length > 1;
        let rowH;
        if (width < 420) {
          rowH = Math.round(Math.max(170, Math.min(320, width / r.items[0].ratio)));
        } else if (isSingleOrphan) {
          rowH = Math.round(Math.min(340, Math.max(180, fallbackTargetH * 1.25)));
        } else {
          const naturalH = (width - gap * (r.items.length - 1)) / r.sumRatio;
          rowH = Math.round(Math.max(130, Math.min(360, naturalH)));
        }
        for (const it of r.items) {
          it.btn.style.flex = r.items.length === 1 ? "1 1 0%" : `${it.ratio.toFixed(4)} 1 0%`;
          it.btn.style.height = `${rowH}px`;
          rowEl.append(it.btn);
        }
        frag.append(rowEl);
      });
      wall.replaceChildren(frag);
      wall.classList.add("is-justified");
    };

    let pending = 0;
    const onImgSettled = (it) => {
      if (it.img && it.img.naturalWidth > 0 && it.img.naturalHeight > 0) {
        it.ratio = Math.max(0.45, Math.min(2.6, it.img.naturalWidth / it.img.naturalHeight));
      }
      pending = Math.max(0, pending - 1);
      layoutGallery();
      if (pending === 0 && !settled) {
        settled = true;
        wall.classList.add("is-ready");
      }
    };

    for (const it of items) {
      if (!it.img || it.img.complete) continue;
      pending++;
      it.img.addEventListener("load", () => onImgSettled(it), { once: true });
      it.img.addEventListener("error", () => onImgSettled(it), { once: true });
    }

    layoutGallery();
    if (pending === 0) {
      settled = true;
      wall.classList.add("is-ready");
    }

    if (typeof ResizeObserver === "function") {
      let lastW = wall.clientWidth;
      let timer = 0;
      new ResizeObserver((entries) => {
        const nextW = entries[0]?.contentRect?.width || 0;
        if (Math.abs(nextW - lastW) > 4) {
          lastW = nextW;
          clearTimeout(timer);
          timer = setTimeout(layoutGallery, 120);
        }
      }).observe(wall);
    }
  }
  for (const tabs of all(".ks-tabs", prose)) {
    const btns = all(".ks-tab-btn", tabs);
    const panels = all(".ks-tab-panel", tabs);
    const selectTab = (i, focus = false) => {
      btns.forEach((b, j) => {
        const active = j === i;
        b.setAttribute("aria-selected", String(active));
        b.tabIndex = active ? 0 : -1;
      });
      panels.forEach((p, j) => (p.hidden = j !== i));
      if (focus) btns[i]?.focus();
    };
    btns.forEach((btn, i) => {
      btn.onclick = () => selectTab(i);
      btn.onkeydown = (e) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? btns.length - 1
              : (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length;
        selectTab(next, true);
      };
    });
  }
  for (const sp of all(".ks-spoiler", prose)) {
    const label = sp.getAttribute("aria-label");
    sp.onclick = () => {
      const open = sp.getAttribute("aria-expanded") !== "true";
      sp.setAttribute("aria-expanded", String(open));
      if (open) sp.removeAttribute("aria-label");
      else sp.setAttribute("aria-label", label);
    };
  }
  const readingBar = $(".reading-bar");
  const readingControls = $(".reading-controls");
  const readingDock = $(".reading-dock");
  if (readingBar && readingControls && readingDock) {
    const slot = document.createElement("div");
    slot.className = "reading-controls-slot";
    readingControls.before(slot);
    slot.append(readingControls);
    let docked = false;
    const setDocked = (next) => {
      if (docked === next) return;
      docked = next;
      if (next) {
        slot.style.minHeight = readingControls.offsetHeight + "px";
        slot.style.minWidth = readingControls.offsetWidth + "px";
        readingDock.append(readingControls);
        readingDock.classList.add("is-active");
        readingDock.setAttribute("aria-hidden", "false");
      } else {
        readingDock.classList.remove("is-active");
        readingDock.setAttribute("aria-hidden", "true");
        slot.append(readingControls);
        slot.style.minHeight = "";
        slot.style.minWidth = "";
        if (!motion.matches) {
          readingControls.animate(
            [
              { opacity: 0.4, transform: "translateY(6px) scale(0.96)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.22, 1.28)" },
          );
        }
      }
    };
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setDocked(!entry.isIntersecting && entry.boundingClientRect.top < 84);
        },
        { rootMargin: "-84px 0px 0px 0px", threshold: 0 },
      );
      io.observe(readingBar);
    }
  }
  const titles = all("h2,h3,h4", prose);
  for (const heading of titles) {
    if (!heading.id || $(".ks-heading-anchor", heading)) continue;
    heading.classList.add("has-anchor");
    const anchor = document.createElement("a");
    anchor.className = "ks-heading-anchor";
    anchor.href = "#" + heading.id;
    anchor.textContent = "#";
    anchor.setAttribute("aria-label", messages.copySectionLink);
    anchor.title = messages.copySectionLink;
    let anchorTimer;
    anchor.onclick = async (e) => {
      e.preventDefault();
      const url = location.origin + location.pathname + "#" + heading.id;
      history.replaceState(null, "", "#" + heading.id);
      clearTimeout(anchorTimer);
      anchor.textContent = "✓";
      anchor.classList.add("is-copied");
      anchor.title = messages.copied;
      anchorTimer = setTimeout(() => {
        anchor.textContent = "#";
        anchor.classList.remove("is-copied");
        anchor.title = messages.copySectionLink;
      }, 1400);
      try {
        await navigator.clipboard.writeText(url);
      } catch {}
    };
    heading.prepend(anchor);
  }
  const toc = all(".toc a");
  if (innerWidth < 850 && $(".toc details")) $(".toc details").open = false;
  const proseTop = () => prose.getBoundingClientRect().top + scrollY;
  const bar = $("#progress");
  let rafId = 0;
  function track() {
    if (bar) {
      const scrollable = proseTop() + prose.offsetHeight - innerHeight;
      if (scrollable <= 0) {
        bar.style.opacity = "0";
        bar.style.transform = "scaleX(0)";
      } else {
        bar.style.opacity = "1";
        const progress = Math.min(1, Math.max(0, scrollY / scrollable));
        bar.style.transform = "scaleX(" + progress + ")";
      }
    }
    const active = titles
      .filter((h) => h.getBoundingClientRect().top < 160)
      .pop();
    for (const a of toc) {
      let hash = a.hash.slice(1);
      try {
        hash = decodeURIComponent(hash);
      } catch {}
      a.classList.toggle("current", hash === active?.id);
    }
  }
  function scheduleTrack() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      track();
    });
  }
  addEventListener("scroll", scheduleTrack, { passive: true });
  addEventListener("resize", scheduleTrack, { passive: true });
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(scheduleTrack).observe(prose);
  }
  track();
  addEventListener("pagehide", () => {
    if (scrollY > 480)
      save(
        resumeKey,
        scrollY + innerHeight >= proseTop() + prose.offsetHeight
          ? 0
          : scrollY,
      );
  });
}
addEventListener("scroll", () => ($(".top").hidden = scrollY < 530), {
  passive: true,
});
(() => {
  const setTrayInert = (sw, value) => {
    const tray = $(".lang-tray", sw);
    if (tray) tray.inert = value;
  };
  const closeLangSwitches = (except = null, suppressHover = false) => {
    for (const sw of all(".utilities .lang-switch")) {
      if (sw === except) continue;
      const active =
        sw.classList.contains("is-open") ||
        sw.matches(":hover, :focus-within");
      if (!active) continue;
      const hadFocus = sw.contains(document.activeElement);
      sw.classList.remove("is-open");
      sw.querySelector(".lang-trigger")?.setAttribute("aria-expanded", "false");
      if (suppressHover) {
        sw.classList.add("is-closing");
        setTrayInert(sw, true);
        if (hadFocus) sw.querySelector(".lang-trigger")?.focus();
      }
    }
  };
  const clearClosing = (sw) => {
    sw.classList.remove("is-closing");
    setTrayInert(sw, false);
  };
  document.addEventListener("pointerleave", (e) => {
    if (e.target instanceof Element && e.target.matches(".utilities .lang-switch.is-closing")) {
      clearClosing(e.target);
    }
  }, true);
  document.addEventListener("focusout", (e) => {
    const sw = e.target instanceof Element && e.target.closest(".utilities .lang-switch.is-closing");
    if (sw && !sw.contains(e.relatedTarget)) clearClosing(sw);
  });
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".utilities .lang-trigger");
    if (trigger) {
      const sw = trigger.closest(".lang-switch");
      if (!sw) return;
      const opening = !sw.classList.contains("is-open");
      closeLangSwitches(sw);
      clearClosing(sw);
      sw.classList.toggle("is-open", opening);
      trigger.setAttribute("aria-expanded", String(opening));
      return;
    }
    const option = e.target.closest(".utilities .lang-option");
    if (option) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
        return;
      const href = option.getAttribute("href");
      if (!href) return;
      const sw = option.closest(".lang-switch");
      if (!sw || motion.matches) return;
      e.preventDefault();
      option.classList.add("struck");
      sw.classList.remove("is-open");
      sw.classList.add("is-closing");
      setTrayInert(sw, true);
      sw.querySelector(".lang-trigger")?.setAttribute("aria-expanded", "false");
      const count = Number(sw.style.getPropertyValue("--count")) || 2;
      const delay = Math.min(240, 140 + Math.max(0, count - 1) * 35);
      setTimeout(() => {
        location.href = href;
      }, delay);
      return;
    }
    if (!e.target.closest(".utilities .lang-switch")) closeLangSwitches();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLangSwitches(null, true);
  });
  addEventListener("pageshow", () => {
    for (const sw of all(".utilities .lang-switch")) {
      sw.classList.remove("is-open", "is-closing");
      setTrayInert(sw, false);
      sw.querySelector(".lang-trigger")?.setAttribute("aria-expanded", "false");
      for (const opt of all(".lang-option.struck", sw)) opt.classList.remove("struck");
    }
  });
})();
(() => {
  const tables = all(".prose table").filter((t) => !t.closest(".ks-table-card"));
  if (!tables.length) return;

  const lang = (root.lang || "").toLowerCase();
  const labels = lang.startsWith("zh")
    ? {
        hint: "↔ 横向滚动查看完整表格",
        expand: "⤢ 放大查看",
        title: "表格放大视图（按 Esc 关闭）",
        close: "关闭",
      }
    : lang.startsWith("ja")
      ? {
          hint: "↔ 横スクロールで全体を表示",
          expand: "⤢ 拡大表示",
          title: "テーブル拡大ビュー（Esc で閉じる）",
          close: "閉じる",
        }
      : {
          hint: "↔ Scroll horizontally to view full table",
          expand: "⤢ Expand",
          title: "Expanded table view (Esc to close)",
          close: "Close",
        };

  const modal = document.createElement("div");
  modal.className = "ks-table-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML =
    '<div class="ks-table-modal-panel">' +
    '<div class="ks-table-modal-head">' +
    `<span>${labels.title}</span>` +
    `<button type="button" class="ks-table-modal-close">${labels.close}</button>` +
    "</div>" +
    '<div class="ks-table-modal-body prose"></div>' +
    "</div>";
  document.body.appendChild(modal);
  const modalBody = $(".ks-table-modal-body", modal);
  const closeBtn = $(".ks-table-modal-close", modal);

  function closeModal() {
    modal.classList.remove("is-open");
    document.body.classList.remove("ks-table-modal-open");
    modalBody.replaceChildren();
  }
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  const updaters = [];
  for (const table of tables) {
    const card = document.createElement("div");
    card.className = "ks-table-card";

    const bar = document.createElement("div");
    bar.className = "ks-table-bar";
    bar.innerHTML =
      `<span class="ks-table-hint">${labels.hint}</span>` +
      `<button type="button" class="ks-table-expand">${labels.expand}</button>`;

    const viewport = document.createElement("div");
    viewport.className = "ks-table-viewport";

    const scroller = document.createElement("div");
    scroller.className = "ks-table-scroll";

    table.parentNode.insertBefore(card, table);
    scroller.appendChild(table);
    viewport.appendChild(scroller);
    card.appendChild(bar);
    card.appendChild(viewport);

    $(".ks-table-expand", bar).addEventListener("click", () => {
      modalBody.replaceChildren(table.cloneNode(true));
      modal.classList.add("is-open");
      document.body.classList.add("ks-table-modal-open");
    });

    function updateState() {
      const overflow = scroller.scrollWidth > scroller.clientWidth + 2;
      card.classList.toggle("is-overflowing", overflow);
      card.classList.toggle("has-scroll-left", overflow && scroller.scrollLeft > 4);
      card.classList.toggle(
        "has-scroll-right",
        overflow && scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4,
      );
    }
    scroller.addEventListener("scroll", updateState, { passive: true });
    updaters.push(updateState);
    updateState();
  }

  const refresh = () => requestAnimationFrame(() => updaters.forEach((fn) => fn()));
  addEventListener("resize", refresh);
  document.addEventListener("keystack:wide", () => {
    refresh();
    setTimeout(refresh, 320);
  });
  if (typeof ResizeObserver !== "undefined" && prose) {
    new ResizeObserver(refresh).observe(prose);
  }
  setTimeout(refresh, 150);
})();
(() => {
  if (navigator.connection?.saveData) return;
  const preloaded = new Set();
  const preload = (target) => {
    const card = target instanceof Element ? target.closest("[data-banner-preload]") : null;
    const url = card?.getAttribute("data-banner-preload");
    if (!url || preloaded.has(url)) return;
    preloaded.add(url);
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = url;
    document.head.appendChild(link);
  };
  document.addEventListener("pointerenter", (e) => preload(e.target), true);
  document.addEventListener("focusin", (e) => preload(e.target));
})();

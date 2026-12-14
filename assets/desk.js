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
function theme() {
  const mode = root.dataset.mode === "dark" ? "light" : "dark";
  root.dataset.mode = mode;
  save("keystack", mode);
  updateComments();
  document.dispatchEvent(new CustomEvent("keystack:theme", { detail: mode }));
}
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
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = "✓";
      setTimeout(() => (button.textContent = messages.copyLink), 1400);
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
    const normalize = (path) => decodeURI(path).replace(/[/]+$/, "");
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
        "--y",
        ((e.clientX - rect.left) / rect.width - 0.5) * 6 + "deg",
      );
      tile.style.setProperty(
        "--x",
        (0.5 - (e.clientY - rect.top) / rect.height) * 9 + "deg",
      );
    };
    tile.onpointerleave = () => {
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
      frame.before(placeholder);
      document.body.append(backdrop, frame);
      root.classList.add("code-lock");
      frame.classList.add("fullscreen");
      fullBtn.textContent = messages.exit;
      fullBtn.setAttribute("aria-pressed", "true");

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
      addEventListener("keydown", onKey, true);
      backdrop.onclick = () => closeFull?.();

      closeFull = () => {
        if (closing) return;
        closing = true;
        removeEventListener("keydown", onKey, true);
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
          placeholder.replaceWith(frame);
          backdrop.remove();
          root.classList.remove("code-lock");
          fullBtn.textContent = messages.fullscreen;
          fullBtn.removeAttribute("aria-pressed");
          closeFull = null;
        };

        if (motion.matches) {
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
    copy.onclick = async () => {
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
      setTimeout(() => (copy.textContent = messages.copy), 1600);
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
  for (const img of all("img", prose)) {
    if (img.closest("a")) continue;
    const zoom = document.createElement("button");
    zoom.className = "zoom";
    zoom.setAttribute("aria-label", img.alt || messages.zoom);
    img.before(zoom);
    zoom.append(img);
    zoom.onclick = () => {
      $("#viewer img").src = img.src;
      $("#viewer img").alt = img.alt;
      $("#viewer").showModal();
    };
  }
  for (const tabs of all(".ks-tabs", prose)) {
    const btns = all(".ks-tab-btn", tabs);
    const panels = all(".ks-tab-panel", tabs);
    btns.forEach((btn, i) => {
      btn.onclick = () => {
        btns.forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
        panels.forEach((p, j) => (p.hidden = j !== i));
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
  const titles = all("h2,h3,h4", prose);
  const toc = all(".toc a");
  if (innerWidth < 850 && $(".toc details")) $(".toc details").open = false;
  const proseTop = () => prose.getBoundingClientRect().top + scrollY;
  function track() {
    const progress =
      (scrollY + innerHeight - proseTop()) / prose.offsetHeight;
    $("#progress").style.transform =
      "scaleX(" + Math.min(1, Math.max(0, progress)) + ")";
    const active = titles
      .filter((h) => h.getBoundingClientRect().top < 160)
      .pop();
    for (const a of toc)
      a.classList.toggle(
        "current",
        decodeURIComponent(a.hash.slice(1)) === active?.id,
      );
  }
  addEventListener("scroll", track, { passive: true });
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

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright


class Site(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.removeprefix("/demo") or "/")

    def log_message(self, *args):
        pass


os.chdir(sys.argv[1])
server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/demo/"
allowed_cdn = (
    "https://cdn.jsdelivr.net/npm/mermaid@",
    "https://cdn.jsdelivr.net/npm/echarts@",
    "https://cdn.jsdelivr.net/npm/chart.js@",
)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("CHROME_CHANNEL", "chrome"))
    page = browser.new_page(viewport={"width": 1280, "height": 820})
    page.set_default_timeout(15000)

    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.route(
        "**/*",
        lambda route: route.continue_()
        if route.request.url.startswith(base) or route.request.url.startswith(allowed_cdn)
        else route.abort(),
    )
    for lang in ["", "zh/", "ja/"]:
        page.goto(base + lang)
        for width in [1280, 390]:
            page.set_viewport_size({"width": width, "height": 820})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.keyboard.press("Control+k")
            page.locator("#palette[open] input").wait_for()
            page.keyboard.press("Escape")
            page.locator("#palette[open]").wait_for(state="hidden")

    # Verify Escape reliably dismisses language switcher and restores tray inert on Tab
    page.set_viewport_size({"width": 1280, "height": 820})
    lang_trigger = page.locator(".utilities .lang-trigger").first
    lang_trigger.click()
    assert lang_trigger.get_attribute("aria-expanded") == "true"
    page.keyboard.press("Escape")
    assert lang_trigger.get_attribute("aria-expanded") == "false"
    assert page.locator(".utilities .lang-switch.is-closing").count() == 1
    assert page.evaluate("document.querySelector('.utilities .lang-tray').inert") is True
    page.keyboard.press("Tab")
    assert page.evaluate("document.querySelector('.utilities .lang-tray').inert") is False

    # 1. Shortcodes showcase: tabs keyboard navigation, spoiler toggle, fullscreen code inert isolation
    page.goto(base + "posts/shortcodes-showcase/")
    first_tab = page.locator(".ks-tab-btn").first
    first_tab.focus()
    page.keyboard.press("ArrowRight")
    assert page.locator(".ks-tab-btn").nth(1).get_attribute("aria-selected") == "true"
    assert page.locator(".ks-tab-panel").nth(1).is_visible()

    spoiler = page.locator(".ks-spoiler").first
    spoiler.click()
    assert spoiler.get_attribute("aria-expanded") == "true"

    full_btn = page.locator(".ks-tab-panel:not([hidden]) .code-full").first
    full_btn.click()
    assert page.evaluate("document.querySelector('main').inert") is True
    page.keyboard.press("Escape")
    page.wait_for_function("() => !document.querySelector('main').inert")

    # Adaptive justified gallery: real aspect ratios, hover captions, lightbox navigation, responsive reflow
    gallery = page.locator('.ks-gallery[data-layout="justified"]').first
    gallery.evaluate("el => el.scrollIntoView()")
    page.wait_for_function("() => document.querySelector('.ks-gallery.is-justified.is-ready .ks-gallery-row') !== null")
    assert gallery.locator(".ks-gallery-cap").count() == 3
    widths = gallery.locator("button.zoom").evaluate_all("els => els.map(e => Math.round(e.getBoundingClientRect().width))")
    assert len(widths) == 3 and widths[0] > widths[1], f"expected landscape tile wider than portrait tile, got {widths}"
    gallery.locator("button.zoom").first.click()
    page.locator("#viewer[open] img").wait_for()
    assert page.locator("#viewer .viewer-counter").text_content() == "1 / 3"
    page.keyboard.press("ArrowRight")
    assert page.locator("#viewer .viewer-counter").text_content() == "2 / 3"
    page.keyboard.press("Escape")
    page.locator("#viewer[open]").wait_for(state="hidden")
    page.set_viewport_size({"width": 390, "height": 820})
    page.wait_for_timeout(200)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 1280, "height": 820})

    # 2. Diagrams & charts: Mermaid 13 (x2), ECharts 6, Chart.js 4 + real light/dark redraw
    page.goto(base + "posts/diagrams-and-charts/")
    page.locator(".prose .mermaid svg").nth(1).wait_for()
    assert page.locator(".prose .ks-chart canvas").count() >= 2

    before_mode = page.evaluate("document.documentElement.dataset.mode")
    page.locator('button[data-action="theme"]').click()
    after_mode = page.evaluate("document.documentElement.dataset.mode")
    assert after_mode != before_mode and after_mode in ("dark", "light")
    page.locator(".prose .mermaid svg").nth(1).wait_for()

    # 3. Code & typography: >18-line auto-folding code block + image zoom lightbox + wide reading toggle
    page.goto(base + "posts/code-and-typography/")
    page.set_viewport_size({"width": 1440, "height": 820})
    wide_btn = page.locator('button[data-action="wide"]')
    wide_btn.wait_for()
    assert page.evaluate("document.documentElement.dataset.wide") == "true"
    assert wide_btn.get_attribute("aria-pressed") == "true"
    wide_w = page.evaluate("document.querySelector('.reader').getBoundingClientRect().width")
    wide_btn.click()
    assert page.evaluate("document.documentElement.dataset.wide") == "false"
    assert wide_btn.get_attribute("aria-pressed") == "false"
    page.wait_for_function("(prev) => document.querySelector('.reader').getBoundingClientRect().width < prev - 80", arg=wide_w)
    wide_btn.click()
    assert page.evaluate("document.documentElement.dataset.wide") == "true"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 390, "height": 820})
    assert not wide_btn.is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 1280, "height": 820})

    folded = page.locator(".code.collapsed").first
    folded.wait_for()
    folded.locator(".code-toggle").click()
    assert page.locator(".code.collapsed").count() == 0

    zoom_btn = page.locator(".prose button.zoom").first
    zoom_btn.evaluate("el => el.scrollIntoView()")
    zoom_btn.click()
    page.locator("#viewer[open] img").wait_for()
    page.keyboard.press("Escape")
    page.locator("#viewer[open]").wait_for(state="hidden")

    # Heading deep-link anchor copy + hash update
    anchor = page.locator(".prose h2 .ks-heading-anchor").first
    anchor.evaluate("el => el.scrollIntoView()")
    anchor.click(force=True)
    assert "is-copied" in (anchor.get_attribute("class") or "")
    assert "#" in page.url

    # Scroll down so reading controls dock beside the sticky TOC
    page.set_viewport_size({"width": 1440, "height": 820})
    page.evaluate("window.scrollTo(0, 900)")
    page.locator(".reading-dock.is-active .reading-controls").wait_for()
    page.locator('.reading-dock.is-active button[data-action="larger"]').click()
    page.evaluate("window.scrollTo(0, 0)")
    page.locator(".reading-bar .reading-controls").wait_for()

    # No-TOC article: reading controls should still dock in the right rail at TOC position
    page.goto(base + "posts/math-mathjax-and-page-options/")
    page.set_viewport_size({"width": 1440, "height": 820})
    assert page.locator(".toc").count() == 0
    page.evaluate("window.scrollTo(0, 700)")
    no_toc_dock = page.locator(".reader-rail .reading-dock.is-active")
    no_toc_dock.locator(".reading-controls").wait_for()
    rects = page.evaluate("""() => {
      const sheet = document.querySelector('.reader .sheet').getBoundingClientRect();
      const dock = document.querySelector('.reader-rail .reading-dock.is-active').getBoundingClientRect();
      return { sheetRight: sheet.right, dockLeft: dock.left, dockTop: dock.top };
    }""")
    assert rects["dockLeft"] >= rects["sheetRight"] - 1, f"dock should stay in right rail, got {rects}"
    assert 80 <= rects["dockTop"] <= 160, f"dock should stay sticky near top rail, got {rects}"
    page.set_viewport_size({"width": 390, "height": 820})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 1280, "height": 820})

    # Hover banner preload on home feed card
    page.goto(base)
    first_card = page.locator("article.plate[data-banner-preload]").first
    if first_card.count() > 0:
        first_card.hover()
        assert page.locator('head link[rel="preload"][as="image"]').count() >= 1

    assert not errors, f"Uncaught page errors: {errors}"
    browser.close()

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

    # 2. Diagrams & charts: Mermaid 13 (x2), ECharts 6, Chart.js 4 + real light/dark redraw
    page.goto(base + "posts/diagrams-and-charts/")
    page.locator(".prose .mermaid svg").nth(1).wait_for()
    assert page.locator(".prose .ks-chart canvas").count() >= 2

    before_mode = page.evaluate("document.documentElement.dataset.mode")
    page.locator('button[data-action="theme"]').click()
    after_mode = page.evaluate("document.documentElement.dataset.mode")
    assert after_mode != before_mode and after_mode in ("dark", "light")
    page.locator(".prose .mermaid svg").nth(1).wait_for()

    # 3. Code & typography: >18-line auto-folding code block + image zoom lightbox
    page.goto(base + "posts/code-and-typography/")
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

    assert not errors, f"Uncaught page errors: {errors}"
    browser.close()

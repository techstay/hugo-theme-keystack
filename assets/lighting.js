// Resolve the accent before first paint, independently of the light/dark setting.
(() => {
  const root = document.documentElement;
  const key = "keystack-hue";
  const palette = document.currentScript.dataset.colors;
  const wrap = (h) => ((h % 360) + 360) % 360;
  const initial = 252;
  let hue = initial;
  function read() {
    try {
      const value = localStorage.getItem(key);
      if (value !== null && Number.isFinite(+value)) return wrap(+value);
    } catch {}
    return initial;
  }
  function apply(value) {
    hue = wrap(Math.round(value));
    // Preserve hue while limiting the brightness of green and yellow for white labels.
    const wheel = [0, 8, 4].map((n) => {
      const k = (n + hue / 30) % 12;
      return Math.max(-1, Math.min(k - 3, 9 - k, 1));
    });
    let low = 0,
      high = 0.65;
    for (let i = 0; i < 10; ++i) {
      const l = (low + high) / 2;
      const rgb = wheel.map((v) => l - 0.81 * Math.min(l, 1 - l) * v);
      const [r, g, b] = rgb.map((c) => ((c + 0.055) / 1.055) ** 2.4);
      if (0.2126 * r + 0.7152 * g + 0.0722 * b > 0.162) high = l;
      else low = l;
    }
    const hex = wheel
      .map((v) =>
        Math.round(255 * (low - 0.81 * Math.min(low, 1 - low) * v))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
    const color = hue === initial ? "#7050ed" : "#" + hex;
    root.style.setProperty("--signal", color);
    document.dispatchEvent(
      new CustomEvent("keystack:light", { detail: { color, hue } }),
    );
  }
  if (palette) {
    // Favor chromatic swatches near the front of Hugo's frequency-ranked palette.
    let best = 0;
    palette.split(" ").forEach((hex, i) => {
      const [r, g, b] = hex
        .slice(1)
        .match(/../g)
        .map((s) => parseInt(s, 16));
      const max = Math.max(r, g, b),
        spread = max - Math.min(r, g, b);
      const score = spread / (1 + 0.4 * i);
      if (spread < 14 || score <= best) return;
      best = score;
      const sector =
        max === r
          ? (g - b) / spread
          : max === g
            ? 2 + (b - r) / spread
            : 4 + (r - g) / spread;
      hue = 60 * sector;
    });
    apply(hue);
    return;
  }
  const restore = () => apply(read());
  restore();
  window.keyStackLight = {
    get hue() {
      return hue;
    },
    set(value) {
      apply(value);
      try {
        localStorage.setItem(key, String(hue));
      } catch {}
    },
    reset() {
      this.set(initial);
    },
  };
  addEventListener("pageshow", (e) => {
    if (e.persisted) restore();
  });
  addEventListener("storage", (e) => {
    if (e.key === key) restore();
  });
})();

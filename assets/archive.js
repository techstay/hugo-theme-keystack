import { count } from "./messages.js";
const $ = (s) => document.querySelector(s);
const records = Array.from(document.querySelectorAll(".timeline a[data-date]"));
const byDay = new Map();
for (const a of records) {
  const date = a.dataset.date;
  if (!byDay.has(date)) byDay.set(date, []);
  byDay.get(date).push(a);
}
const weekday = new Intl.DateTimeFormat(document.documentElement.lang, { weekday: "short", timeZone: "UTC" });
const month = new Intl.DateTimeFormat(document.documentElement.lang, { month: "short", timeZone: "UTC" });
const year = $("#year");
const hint = $("#hint");
const initial = hint?.textContent;
function calendar() {
  const y = Number(year.value);
  const grid = $(".heat");
  grid.replaceChildren();
  $("#daily").replaceChildren();
  hint.textContent = initial;
  let total = 0,
    selected;
  function cell(el, col, row, text = "") {
    el.style.gridColumn = col;
    el.style.gridRow = row;
    el.textContent = text;
    grid.append(el);
  }
  const day = 86400000;
  const start = Date.UTC(y, 0, 1),
    offset = (new Date(start).getUTCDay() + 6) % 7;
  for (let i = 0; i < 7; i += 2)
    cell(
      document.createElement("span"),
      1,
      i + 2,
      weekday.format(start + (i - offset) * day),
    );
  for (let i = 0; start + i * day < Date.UTC(y + 1, 0, 1); i++) {
    const date = new Date(start + i * day);
    const key = date.toISOString().slice(0, 10);
    const posts = byDay.get(key) || [];
    total += posts.length;
    const col = Math.floor((offset + i) / 7) + 2;
    if (date.getUTCDate() === 1)
      cell(
        document.createElement("span"),
        col,
        1,
        month.format(date),
      );
    const tile = document.createElement(posts.length ? "button" : "i");
    if (posts.length) tile.type = "button";
    tile.dataset.level = Math.min(posts.length, 4);
    tile.title = key + " · " + count("post", posts.length);
    tile.onpointerenter = () => (hint.textContent = tile.title);
    tile.onpointerleave = () => (hint.textContent = selected?.title || initial);
    if (posts.length) {
      tile.setAttribute("aria-label", tile.title);
      tile.onclick = () => {
        selected?.setAttribute("aria-pressed", "false");
        selected = selected === tile ? null : tile;
        selected?.setAttribute("aria-pressed", "true");
        const results = selected ? posts.map((p) => p.cloneNode(true)) : [];
        $("#daily").replaceChildren(...results);
        hint.textContent = selected?.title || initial;
      };
    }
    cell(tile, col, 2 + ((i + offset) % 7));
  }
  $("#total").textContent = count("post", total);
}
if (year) {
  year.onchange = calendar;
  calendar();
}

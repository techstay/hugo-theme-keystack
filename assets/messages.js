export const messages = JSON.parse(document.body.dataset.messages);
const plurals = new Intl.PluralRules(document.documentElement.lang || "en");

export function count(key, n) {
  const suffix = plurals.select(n) === "one" ? "Single" : "Plural";
  return messages[key + suffix].replace("{n}", n);
}

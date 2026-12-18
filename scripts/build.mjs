import { execFileSync } from "node:child_process";
import { syncAlgolia } from "./sync-algolia.mjs";

const env = process.env;
const vercel = env.VERCEL_ENV === "production"
  ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
  : env.VERCEL_URL;
const netlify = env.CONTEXT === "production" ? env.URL : env.DEPLOY_PRIME_URL || env.URL;
const base = env.KEYSTACK_BASE_URL || (vercel && `https://${vercel}`) || netlify;

const args = ["--gc", "--minify"];
if (base) {
  const url = new URL(base);
  if (!["https:", "http:"].includes(url.protocol) || url.search || url.hash) {
    throw new Error("Expected an HTTP(S) site URL without a query or fragment");
  }
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  args.push("--baseURL", url.href);
}

const environment = env.VERCEL_ENV || (env.CONTEXT && env.CONTEXT !== "production" ? "preview" : env.HUGO_DEPLOY_ENV);
execFileSync("hugo", args, {
  stdio: "inherit",
  env: { ...env, HUGO_DEPLOY_ENV: environment || "production" },
});
await syncAlgolia({ publicDir: env.HUGO_PUBLISHDIR || undefined });

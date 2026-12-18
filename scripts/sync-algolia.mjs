#!/usr/bin/env node
// Only indexes explicitly enabled by Hugo's generated manifest can be uploaded.
//
// Sync strategy: upsert every current record, then delete records that no longer
// exist in the build output. The index is never cleared, so search keeps working
// during the sync and settings, synonyms and rules edited in the dashboard are kept.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve, relative, isAbsolute } from "node:path";
import { pathToFileURL } from "node:url";

const BATCH_SIZE = 500;
const TASK_POLL_MS = 300;
const TASK_TIMEOUT_MS = 120_000;
const VERIFY_ATTEMPTS = 15;

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) return;
  for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const value = line
      .slice(eqIdx + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, "$2");
    if (!process.env[key]) process.env[key] = value;
  }
}

function discoverIndexes(root) {
  const path = join(root, "search-manifest.json");
  if (!existsSync(path)) throw new Error("Missing search manifest. Rebuild the site before syncing.");
  const { indexes } = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(indexes)) throw new Error("Invalid search manifest");
  const names = new Set();
  return indexes.map(({ language, name, file }) => {
    if (!name || !language || !file || names.has(name)) {
      throw new Error("Missing or duplicate search index: " + name);
    }
    names.add(name);
    const source = resolve(root, file);
    const local = relative(root, source);
    if (isAbsolute(local) || local.startsWith("..") || !local.endsWith(".json")) {
      throw new Error("Invalid search path: " + file);
    }
    const records = JSON.parse(readFileSync(source, "utf8"));
    if (!Array.isArray(records) || !records.length || records.some(row => !row?.objectID)) {
      throw new Error("Refusing empty or invalid index: " + name);
    }
    if (new Set(records.map(row => String(row.objectID))).size !== records.length) {
      throw new Error("Refusing duplicate objectID in index: " + name);
    }
    return { name, language, records };
  });
}

async function algoliaRequest(url, headers, options = {}) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(30000),
    ...options,
    headers: {
      ...headers,
      ...(options.body ? { "Content-Type": "application/json; charset=utf-8" } : {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = typeof data === "object" && data?.message ? data.message : text;
    throw Object.assign(new Error(`Algolia ${options.method || "GET"} ${url} failed (${res.status}): ${msg}`), { status: res.status });
  }
  return data;
}

// Tasks of one index run in order, so waiting for the last one covers all earlier ones.
async function waitForTask(indexUrl, headers, taskID, pollMs) {
  if (taskID == null) throw new Error("Missing Algolia task ID");
  const deadline = Date.now() + TASK_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const task = await algoliaRequest(`${indexUrl}/task/${taskID}`, headers);
    if (task?.status === "published") return;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  throw new Error("Algolia task timed out");
}

async function browseObjectIDs(indexUrl, headers) {
  const ids = new Set();
  let cursor;
  do {
    const page = await algoliaRequest(indexUrl + "/browse", headers, {
      method: "POST",
      body: JSON.stringify(cursor ? { cursor } : { hitsPerPage: 1000, attributesToRetrieve: ["objectID"] }),
    });
    for (const hit of page.hits) ids.add(String(hit.objectID));
    cursor = page.cursor;
  } while (cursor);
  return ids;
}

async function queueBatches(indexUrl, headers, requests) {
  let taskID = null;
  for (let start = 0; start < requests.length; start += BATCH_SIZE) {
    const batch = await algoliaRequest(indexUrl + "/batch", headers, {
      method: "POST",
      body: JSON.stringify({ requests: requests.slice(start, start + BATCH_SIZE) }),
    });
    taskID = batch.taskID;
  }
  return taskID;
}

// Use /browse instead of /query so verification never hits Algolia's query cache.
async function verifyRecordCount(indexUrl, headers, name, expected, pollMs) {
  let actual = null;
  for (let attempt = 0; attempt < VERIFY_ATTEMPTS; attempt += 1) {
    const check = await algoliaRequest(indexUrl + "/browse", headers, {
      method: "POST",
      body: JSON.stringify({ hitsPerPage: 1, attributesToRetrieve: [] }),
    });
    actual = check.nbHits;
    if (actual === expected) return;
    if (attempt + 1 < VERIFY_ATTEMPTS) await new Promise((r) => setTimeout(r, pollMs));
  }
  throw new Error(`Index ${name} has ${actual} records after sync, expected ${expected}`);
}

async function syncIndex({ name, language, records }, root, headers, skipSettings, pollMs) {
  const indexUrl = root + encodeURIComponent(name);

  // Writing to a missing index creates it without settings, so configure it first.
  let existing = new Set();
  try {
    await algoliaRequest(indexUrl + "/settings", headers);
    existing = await browseObjectIDs(indexUrl, headers);
  } catch (error) {
    if (error.status !== 404) throw error;
    if (!skipSettings) {
      const settings = await algoliaRequest(indexUrl + "/settings", headers, {
        method: "PUT",
        body: JSON.stringify({
          indexLanguages: [language], queryLanguages: [language],
          searchableAttributes: ["title", "tags", "categories", "summary", "content"],
        }),
      });
      await waitForTask(indexUrl, headers, settings.taskID, pollMs);
    }
  }

  let lastTaskID = await queueBatches(indexUrl, headers, records.map(body => ({ action: "updateObject", body })));

  const current = new Set(records.map(row => String(row.objectID)));
  const stale = [...existing].filter(id => !current.has(id));
  const deleteTaskID = await queueBatches(indexUrl, headers, stale.map(objectID => ({ action: "deleteObject", body: { objectID } })));
  if (deleteTaskID != null) lastTaskID = deleteTaskID;

  if (lastTaskID != null) await waitForTask(indexUrl, headers, lastTaskID, pollMs);
  await verifyRecordCount(indexUrl, headers, name, records.length, pollMs);
  console.log(`[algolia] synced ${name}: ${records.length} records, ${stale.length} removed`);
}

export async function syncAlgolia({
  publicDir = resolve(process.cwd(), "public"),
  dryRun = process.argv.includes("--dry-run"),
  force = process.argv.includes("--force"),
  pollMs = TASK_POLL_MS,
} = {}) {
  loadDotEnv(resolve(process.cwd(), ".env"));

  const env = process.env;
  // A CI runner alone does not imply a production deployment.
  const production = env.VERCEL_ENV
    ? env.VERCEL_ENV === "production"
    : env.CONTEXT
      ? env.CONTEXT === "production"
      : env.ALGOLIA_SYNC_PRODUCTION === "true";
  if (!dryRun && !force && !production) {
    console.log("[algolia] skip index sync (not production)");
    return;
  }

  const appId = env.ALGOLIA_APP_ID;
  const adminKey = env.ALGOLIA_ADMIN_KEY || env.ALGOLIA_WRITE_API_KEY;
  if (!dryRun && (!appId || !adminKey)) {
    console.log("[algolia] skip index sync (credentials unset)");
    return;
  }
  const headers = { "X-Algolia-Application-Id": appId, "X-Algolia-API-Key": adminKey };
  const root = "https://" + appId + ".algolia.net/1/indexes/";

  // Validate every language before starting the first network request.
  const indexes = discoverIndexes(publicDir);
  if (dryRun) {
    for (const { name, language, records } of indexes) {
      console.log("[algolia] [dry-run] " + name + " (" + language + "): " + records.length + " records");
    }
    return;
  }

  const skipSettings = process.argv.includes("--skip-settings");
  const results = await Promise.allSettled(indexes.map(index => syncIndex(index, root, headers, skipSettings, pollMs)));
  const failed = results.flatMap((result, i) =>
    result.status === "rejected" ? [`${indexes[i].name}: ${result.reason?.message ?? result.reason}`] : []);
  if (failed.length) throw new Error("Algolia sync failed for " + failed.join("; "));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await syncAlgolia();
}

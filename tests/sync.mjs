import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { syncAlgolia } from "../scripts/sync-algolia.mjs";

const dir = mkdtempSync(join(tmpdir(), "theme-sync-"));
const save = (file, value) => writeFileSync(join(dir, file), JSON.stringify(value));
const run = (options = {}) => syncAlgolia({ publicDir: dir, pollMs: 1, ...options });
const index = { name: "demo", language: "ja", file: "posts.json" };
const calls = [];
let failBatch = false;
let missing = false;
let remoteRecords = new Set();
let mismatchHits = null;
let staleQueries = 0;

globalThis.fetch = async (url, options = {}) => {
  const method = options.method || "GET";
  const body = options.body && JSON.parse(options.body);
  calls.push({ url, method, body });

  if (url.endsWith("/settings") && method === "GET") {
    return missing ? Response.json({}, { status: 404 }) : Response.json({});
  }
  if (url.endsWith("/settings") && method === "PUT") {
    missing = false;
    return Response.json({ taskID: 1 });
  }
  if (url.endsWith("/browse")) {
    if (body.hitsPerPage === 1) {
      if (staleQueries > 0) {
        staleQueries -= 1;
        return Response.json({ hits: [], nbHits: remoteRecords.size + 1 });
      }
      return Response.json({ hits: [], nbHits: mismatchHits ?? remoteRecords.size });
    }
    const all = [...remoteRecords];
    if (!body.cursor && all.length > 1) {
      return Response.json({ hits: [{ objectID: all[0] }], cursor: "next-page", nbHits: all.length });
    }
    const slice = body.cursor ? all.slice(1) : all;
    return Response.json({ hits: slice.map(objectID => ({ objectID })), nbHits: all.length });
  }
  if (url.endsWith("/batch")) {
    if (failBatch) return Response.json({}, { status: 503 });
    for (const req of body.requests) {
      if (req.action === "updateObject") remoteRecords.add(String(req.body.objectID));
      if (req.action === "deleteObject") remoteRecords.delete(String(req.body.objectID));
    }
    return Response.json({ taskID: 2 });
  }
  if (url.includes("/task/")) {
    return Response.json({ status: "published" });
  }
  throw new Error(`Unexpected request: ${method} ${url}`);
};

try {
  process.env.ALGOLIA_APP_ID = "mock";
  process.env.ALGOLIA_ADMIN_KEY = "mock";
  process.env.VERCEL_ENV = "preview";

  // Non-production skipped
  await run();
  assert.equal(calls.length, 0);

  // Validation checks
  await assert.rejects(run({ dryRun: true }), /Missing search manifest/);
  save("search-manifest.json", { indexes: [] });
  await run({ force: true });
  save("posts.json", []);
  save("search-manifest.json", { indexes: [index] });
  await assert.rejects(run({ force: true }), /empty/);
  save("posts.json", [{ objectID: "a" }, { objectID: "a" }]);
  await assert.rejects(run({ force: true }), /duplicate objectID/);
  save("posts.json", Array.from({ length: 501 }, (_, i) => ({ objectID: String(i) })));
  save("search-manifest.json", { indexes: [index, index] });
  await assert.rejects(run({ force: true }), /duplicate/);

  // Dry run sends no requests
  save("search-manifest.json", { indexes: [index] });
  await run({ dryRun: true });
  assert.equal(calls.length, 0);

  // Existing index: paginated browse, chunked updateObject (500 + 1), delete stale records, tolerates brief verify lag
  remoteRecords = new Set(["0", "stale-1", "stale-2"]);
  staleQueries = 2;
  await run({ force: true });
  assert.equal(calls.filter(c => c.url.endsWith("/browse") && c.body.hitsPerPage !== 1).length, 2);
  assert.equal(calls.filter(c => c.url.endsWith("/browse") && c.body.hitsPerPage === 1).length, 3);
  const batches = calls.filter(c => c.url.endsWith("/batch"));
  assert.deepEqual(batches.map(c => c.body.requests.length), [500, 1, 2]);
  assert.deepEqual(
    batches[2].body.requests.map(r => [r.action, r.body.objectID]),
    [["deleteObject", "stale-1"], ["deleteObject", "stale-2"]],
  );
  assert.ok(!calls.some(c => c.url.endsWith("/settings") && c.method === "PUT"));
  assert.equal(remoteRecords.size, 501);
  assert.ok(!remoteRecords.has("stale-1") && !remoteRecords.has("stale-2"));

  // Missing index: PUT settings first, skip initial browse, upsert records, verify count
  calls.length = 0;
  remoteRecords = new Set();
  missing = true;
  save("posts.json", [{ objectID: "new-1" }, { objectID: "new-2" }]);
  await run({ force: true });
  assert.ok(calls.some(c => c.url.endsWith("/settings") && c.method === "PUT"));
  assert.ok(!calls.some(c => c.url.endsWith("/browse") && c.body.hitsPerPage !== 1));
  assert.equal(remoteRecords.size, 2);

  // Batch failure aborts before deleting stale records
  calls.length = 0;
  remoteRecords = new Set(["old-1"]);
  failBatch = true;
  await assert.rejects(run({ force: true }), /503/);
  assert.ok(remoteRecords.has("old-1"));

  // Post-sync count mismatch fails loudly
  calls.length = 0;
  failBatch = false;
  mismatchHits = 999;
  await assert.rejects(run({ force: true }), /has 999 records after sync, expected 2/);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

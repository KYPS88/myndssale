import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { openDb } from "../lib/db.ts";
import { checkQuota, getStatus, logRun, ownsPrediction, runBody, startRun, tryonConfig, usage, validImageDataUrl } from "../lib/tryon.ts";

const settings = { ai_tryon_enabled: "1", ai_tryon_per_visitor: "2", ai_tryon_daily_cap: "3" };
const cfg = tryonConfig(settings, { FASHN_API_KEY: "k" });

test("config needs both the setting and the API key", () => {
  assert.equal(tryonConfig(settings, {}).enabled, false);
  assert.equal(tryonConfig({ ...settings, ai_tryon_enabled: "0" }, { FASHN_API_KEY: "k" }).enabled, false);
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.model, "tryon-max");
  assert.equal(tryonConfig({ ai_tryon_per_visitor: "abc" }, {}).perVisitor, 3);
});

test("only jpeg/png/webp data URLs are accepted", () => {
  assert.equal(validImageDataUrl("data:image/jpeg;base64,/9j/4AAQ=="), true);
  assert.equal(validImageDataUrl("https://example.com/a.jpg"), false);
  assert.equal(validImageDataUrl("data:image/svg+xml;base64,PHN2Zz4="), false);
  assert.equal(validImageDataUrl("data:image/png;base64," + "A".repeat(4_100_000)), false);
});

test("quota per visitor and per day, and prediction ownership", () => {
  const db = openDb(path.join(mkdtempSync(path.join(tmpdir(), "tryon-")), "t.db"));
  const day = "2026-12-17";
  assert.deepEqual(checkQuota(cfg, usage(db, day, "a")), { ok: true, left: 2 });
  logRun(db, day, "a", "p1", "x");
  logRun(db, day, "a", "p2", "x");
  assert.equal(checkQuota(cfg, usage(db, day, "a")).ok, false);
  assert.equal(checkQuota(cfg, usage(db, day, "b")).ok, true);
  logRun(db, day, "b", "p3", "x");
  const r = checkQuota(cfg, usage(db, day, "c"));
  assert.equal(r.ok, false);
  assert.match(!r.ok ? r.reason : "", /ครบจำนวน/);
  assert.equal(ownsPrediction(db, "a", "p1"), true);
  assert.equal(ownsPrediction(db, "b", "p1"), false);
});

test("run body follows the FASHN Try-On Max schema", () => {
  const b = runBody("tryon-max", "data:image/jpeg;base64,AA==", "https://img/x.jpg");
  assert.equal(b.model_name, "tryon-max");
  assert.equal(b.inputs.model_image, "data:image/jpeg;base64,AA==");
  assert.equal(b.inputs.product_image, "https://img/x.jpg");
  assert.equal(b.inputs.return_base64, true);
});

const fake = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

test("startRun and getStatus map FASHN responses", async () => {
  assert.deepEqual(await startRun(cfg, "m", "p", fake(200, { id: "abc123", error: null })), { id: "abc123" });
  assert.ok("error" in (await startRun(cfg, "m", "p", fake(401, { error: "UnauthorizedAccess" }))));
  assert.deepEqual(await getStatus(cfg, "abc123", fake(200, { status: "processing" })), { status: "pending" });
  assert.deepEqual(await getStatus(cfg, "abc123", fake(200, { status: "completed", output: ["data:image/jpeg;base64,AA=="] })), { status: "done", image: "data:image/jpeg;base64,AA==" });
  const f = await getStatus(cfg, "abc123", fake(200, { status: "failed", error: { name: "PoseError" } }));
  assert.equal(f.status, "failed");
  assert.match(f.status === "failed" ? f.error : "", /ท่าทาง/);
  assert.deepEqual(await getStatus(cfg, "abc123", fake(503, {})), { status: "pending" });
});

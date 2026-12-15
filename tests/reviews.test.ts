import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.DATABASE_PATH = path.join(mkdtempSync(path.join(tmpdir(), "mynds-rv-")), "t.db");
const { getDb } = await import("../lib/db.ts");
const { getProductBySlug, listProducts } = await import("../lib/products.ts");
const rv = await import("../lib/reviews.ts");

const product = () => getProductBySlug("atl-bs")!;
const good = { rating: 5, name: "คุณเอ", body: "ผ้าเย็นสบายมาก ใส่วิ่งตอนเช้าได้ดี" };

test("review validation", () => {
  const productId = product().id;
  assert.equal(rv.validateReview({ productId, ...good }), null);
  assert.match(rv.validateReview({ productId, ...good, rating: 0 })!, /คะแนน/);
  assert.match(rv.validateReview({ productId, ...good, rating: 6 })!, /คะแนน/);
  assert.match(rv.validateReview({ productId, ...good, body: "สั้น" })!, /10/);
  assert.match(rv.validateReview({ productId, ...good, body: "ดูที่ https://spam.example ได้เลยนะ" })!, /ลิงก์/);
  assert.throws(() => rv.createReview({ productId: 999999, ...good }), /ไม่พบสินค้า/);
});

test("only approved reviews count toward stars", () => {
  getDb();
  const p = product();
  const a = rv.createReview({ productId: p.id, ...good });
  rv.createReview({ productId: p.id, ...good, rating: 3 });
  assert.equal(product().review_count, 0, "web reviews start pending");
  assert.equal(product().rating, null);
  rv.setReviewStatus(a, "approved");
  assert.equal(product().review_count, 1);
  assert.equal(product().rating, 5);
  rv.createReview({ productId: p.id, ...good, rating: 4 }, { status: "approved", source: "LINE", verified: true });
  assert.equal(product().rating, 4.5);
  assert.deepEqual(rv.ratingBreakdown(p.id), [1, 1, 0, 0, 0]);
  const card = listProducts({ q: "atl-bs" }).items.find((c) => c.slug === "atl-bs")!;
  assert.equal(card.reviewCount, 2);
  assert.equal(rv.listProductReviews(p.id).length, 2);
  rv.setReviewStatus(a, "hidden");
  assert.equal(product().review_count, 1);
  assert.equal(rv.countPendingReviews(), 1);
});

test("submit rate limit", () => {
  for (let i = 0; i < 5; i++) assert.ok(rv.allowReviewSubmit("x", 1000 + i));
  assert.equal(rv.allowReviewSubmit("x", 2000), false);
  assert.ok(rv.allowReviewSubmit("x", 1000 + 3600_001));
});

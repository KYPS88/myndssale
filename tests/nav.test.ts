import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseProductMaster } from "../lib/catalog.ts";
import { INNOVATIONS, normalizeTechnology } from "../lib/innovations.ts";
import { saleLimitsOf } from "../lib/store-menu.ts";

const all = parseProductMaster(readFileSync("data/product-master.csv", "utf8"));
const products = all.filter((p) => p.status === "active");

test("sheet typos are normalised", () => {
  assert.ok(!all.some((p) => /เเ/.test(`${p.name} ${p.category} ${p.collection ?? ""} ${p.description ?? ""}`)));
  const ultra = new Set(all.map((p) => p.collection).filter((c) => c && /ultra\s*cool/i.test(c)));
  assert.equal(ultra.size, 1);
});

test("หมวดหมู่ย่อย in the sheet maps to the innovation names used by the menu", () => {
  assert.equal(normalizeTechnology("Ultracool"), "UltraCool");
  assert.equal(normalizeTechnology("Ultra light"), "UltraLight");
  assert.equal(normalizeTechnology("Anti Heat-innovetion"), "Anti-Heat");
  assert.equal(normalizeTechnology("ANTI & HEAT INNOVETION"), "Anti-Heat");
  assert.equal(normalizeTechnology("  "), null);
  // ทุกนวัตกรรมในเมนู ยกเว้น Anti C2 (ยังไม่มีสินค้าในชีต) ต้องมีสินค้าจริง
  for (const i of INNOVATIONS.filter((i) => i.slug !== "anti-c2")) {
    assert.ok(products.some((p) => p.technology === i.tech), `ไม่มีสินค้านวัตกรรม ${i.tech}`);
  }
});

test("sale limits follow real discounts", () => {
  const card = (discountPct: number) => ({ discountPct }) as Parameters<typeof saleLimitsOf>[0][number];
  assert.deepEqual(saleLimitsOf([]), []);
  assert.deepEqual(saleLimitsOf([card(0), card(15)]), [15]);
  assert.deepEqual(saleLimitsOf([card(72), card(45), card(10)]), [72, 50, 40, 30]);
  assert.deepEqual(saleLimitsOf([card(35), card(35)]), [35]);
});

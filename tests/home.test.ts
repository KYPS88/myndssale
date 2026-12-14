import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseProductMaster } from "../lib/catalog.ts";
import { benefitOf, HOME_GROUPS, pickForGroup, type BenefitKey } from "../lib/home.ts";

const base = { category: "เสื้อยืด", collection: null, short_description: null, material: null };

test("benefit tags come from sheet data", () => {
  assert.equal(benefitOf({ ...base, name: "UV PROTECTION ทรงแขนยาว" }), "uv");
  assert.equal(benefitOf({ ...base, name: "Basic Tee", collection: "Active life" }), "quick");
  assert.equal(benefitOf({ ...base, name: "BASIC ULTRACOOL", material: "Spandex6%" }), "cool");
  assert.equal(benefitOf({ ...base, name: "CHINO", category: "กางเกง" }), "stretch");
  assert.equal(benefitOf({ ...base, name: "RINGER" }), "soft");
});

test("pick prefers featured, then varied benefits", () => {
  const c = (benefit: BenefitKey, featured = 0, sold = 0) => ({ benefit, featured, sold });
  const list = [c("cool"), c("cool"), c("cool"), c("quick"), c("soft"), c("uv", 0, 5)];
  const picked = pickForGroup(list);
  assert.equal(picked.length, 4);
  assert.deepEqual(picked.map((x) => x.benefit), ["cool", "quick", "uv", "soft"]);
  const f = c("soft", 1);
  assert.ok(pickForGroup([...list, f]).includes(f));
});

test("every home group has products in the sheet", () => {
  const products = parseProductMaster(readFileSync("data/product-master.csv", "utf8")).filter((p) => p.status === "active");
  for (const g of HOME_GROUPS) assert.ok(products.filter((p) => p.gender === g.gender).length >= 4, g.label);
});

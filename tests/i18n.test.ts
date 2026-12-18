import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { EN } from "../lib/i18n-en.ts";
import { hasTranslation, normLang, productName, translate } from "../lib/i18n.ts";
import { INNOVATIONS } from "../lib/innovations.ts";

test("translate: th returns key, en looks up, vars are filled, missing falls back to Thai", () => {
  assert.equal(translate("th", "ดู {n} สินค้า", { n: 5 }), "ดู 5 สินค้า");
  assert.equal(translate("en", "ดู {n} สินค้า", { n: 5 }), "View 5 products");
  assert.equal(translate("en", "ข้อความที่ไม่มีคำแปล"), "ข้อความที่ไม่มีคำแปล");
  assert.equal(translate("en", "{a} {b}", { a: 1 }), "1 {b}");
});

test("normLang, productName, hasTranslation", () => {
  assert.equal(normLang("en"), "en");
  assert.equal(normLang("fr"), "th");
  assert.equal(normLang(undefined), "th");
  assert.equal(productName("en", "เสื้อ", "Tee"), "Tee");
  assert.equal(productName("en", "เสื้อ", null), "เสื้อ");
  assert.equal(productName("th", "เสื้อ", "Tee"), "เสื้อ");
  assert.equal(hasTranslation("th", "อะไรก็ได้"), true);
  assert.equal(hasTranslation("en", "อะไรก็ได้"), false);
});

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "admin" ? [] : files(p);
    return /\.tsx?$/.test(f) ? [p] : [];
  });
}

test("every t(\"…\") literal in the storefront has an English translation", () => {
  const missing = new Set<string>();
  for (const f of ["app", "components", "lib"].flatMap(files)) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) {
      const key = JSON.parse(`"${m[1]}"`) as string;
      if (/[\u0E00-\u0E7F]/.test(key) && !(key in EN)) missing.add(`${f}: ${key}`);
    }
  }
  assert.deepEqual([...missing], []);
});

test("innovation copy and English placeholders match", () => {
  for (const i of INNOVATIONS) for (const k of [i.short, i.line, i.detail]) assert.ok(k in EN, k);
  for (const [th, en] of Object.entries(EN)) {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    assert.equal(vars(en), vars(th), th);
  }
});

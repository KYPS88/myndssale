import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { EN } from "../lib/i18n-en.ts";
import { hasTranslation, normLang, productName, translate } from "../lib/i18n.ts";
import { INNOVATIONS } from "../lib/innovations.ts";
import { FAMILY_LABEL, PREF_LABEL, SHAPE_LABEL, SKIN_LABEL, pickSize, skinReason, type SkinTone } from "../lib/fit.ts";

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

test("server messages with values already filled in are translated by pattern", () => {
  assert.equal(translate("en", "เสื้อ A สี ดำ ไซซ์ M เหลือเพียง 2 ชิ้น"), "เสื้อ A in ดำ, size M: only 2 left");
  assert.equal(translate("en", "ต้องมียอดซื้อขั้นต่ำ ฿1,000"), "Minimum spend ฿1,000");
  assert.equal(translate("en", "ใช้ AI ลองเสื้อครบ 3 ครั้งของวันนี้แล้ว ลองใหม่พรุ่งนี้"), "You've used all 3 AI try-ons for today. Please try again tomorrow.");
  assert.equal(translate("th", "ต้องมียอดซื้อขั้นต่ำ ฿1,000"), "ต้องมียอดซื้อขั้นต่ำ ฿1,000");
  assert.equal(translate("en", "ข้อความจากชีตที่ไม่มีแบบ"), "ข้อความจากชีตที่ไม่มีแบบ");
});

test("label maps and messages in lib have English", () => {
  const thaiLiterals = (src: string) =>
    [...src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").matchAll(/"((?:[^"\\\n]|\\.)*[\u0E00-\u0E7F](?:[^"\\\n]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string);
  const ignore = new Set(["กางเกง", "กระโปรง", "คาร์ดิแกน", "เสื้อสเวตเตอร์", "เสื้อเชิ้ตแขนยาว", "เสื้อแขนยาว ฐานปก", "เสื้อโปโล"]);
  const missing: string[] = [];
  for (const f of ["lib/tryon.ts", "lib/pricing.ts", "components/store/Lookbook.tsx"]) {
    for (const k of thaiLiterals(readFileSync(f, "utf8"))) {
      if (!ignore.has(k) && !(k in EN) && translate("en", k) === k) missing.push(`${f}: ${k}`);
    }
  }
  // lib/fit.ts มีคำค้นสีภาษาไทย (ไม่ใช่ข้อความบนจอ) จึงตรวจเฉพาะป้าย/คำแนะนำที่แสดง
  for (const map of [SHAPE_LABEL, PREF_LABEL, SKIN_LABEL, FAMILY_LABEL]) for (const v of Object.values(map)) if (!(v in EN)) missing.push(`fit label: ${v}`);
  for (const skin of Object.keys(SKIN_LABEL) as SkinTone[]) if (!(skinReason(skin) in EN)) missing.push(`skinReason: ${skin}`);
  for (const [w, sizes] of [[60, []], [60, ["F"]], [0, ["M"]], [60, ["M"]], [60, ["L"]], [60, ["S"]], [60, ["120"]]] as [number, string[]][]) {
    const n = pickSize({ gender: "MEN", weight: w || null }, sizes).note;
    if (!(n in EN)) missing.push(`pickSize note: ${n}`);
  }
  assert.deepEqual(missing, []);
});

test("every policy has an English version", async () => {
  const { POLICIES, POLICIES_EN, policyFor } = await import("../lib/policies.ts");
  assert.deepEqual(Object.keys(POLICIES_EN).sort(), Object.keys(POLICIES).sort());
  assert.equal(policyFor("en", "privacy")?.title, "Privacy policy");
  assert.equal(policyFor("th", "privacy")?.title, POLICIES.privacy.title);
});

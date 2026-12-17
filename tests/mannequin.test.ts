import { test } from "node:test";
import assert from "node:assert/strict";
import { bodyFrom, garmentFor, garmentKind, isLight, shade, sizeSteps } from "../lib/mannequin.ts";

test("garmentKind maps sheet categories and fits", () => {
  assert.equal(garmentKind("กางเกง", "Chino Pant", "BUFFET CHINO PANT"), "pants");
  assert.equal(garmentKind("กระโปรง", "Short Skirt", "กระโปรง MYNDS"), "skirt");
  assert.equal(garmentKind("คาร์ดิแกน", "Cardigan", "เสื้อคาร์ดิแกน"), "cardigan");
  assert.equal(garmentKind("เสื้อสเวตเตอร์", "Sweater", "x"), "sweater");
  assert.equal(garmentKind("เสื้อเชิ้ตแขนยาว", "Long-Sleeve Shirt", "SUNLIGHT SHIRT"), "shirt");
  assert.equal(garmentKind("เสื้อโปโล", "Polo Stripe", "CLASSIC COMFY STRIPE"), "polo");
  assert.equal(garmentKind("เสื้อกีฬา", "SLEEVELESS", "Sleeveless Active Life"), "sleeveless");
  assert.equal(garmentKind("เสื้อกีฬา", "LONG-SLEEVE", "Long-Sleeveless Active Life"), "longsleeve");
  assert.equal(garmentKind("เสื้อยืด", "V-NECK T-SHIRT", "คอวี"), "vneck");
  assert.equal(garmentKind("เสื้อยืด", "Baby Ringer", "RINGER SOFT"), "babytee");
  assert.equal(garmentKind("เสื้อยืด", "BOXY", "GAINS OVERSIZE BOXY"), "oversize");
  assert.equal(garmentKind("เสื้อยืด", "REGULAR", "BASIC ULTRACOOL"), "tee");
});

test("garmentFor reads ringer, stripe and two-tone colours", () => {
  const g = garmentFor("เสื้อยืด", "Ringer", "RINGER TEE", "White/Black");
  assert.equal(g.ringer, true);
  assert.deepEqual(g.colors, ["#ffffff", "#111111"]);
  assert.equal(garmentFor("เสื้อโปโล", "Polo Stripe", "COMFY STRIPE", "Navy").stripe, true);
});

test("bodyFrom: heavier and broader bodies are wider; kids get bigger heads", () => {
  const slim = bodyFrom({ gender: "MEN", height: 175, weight: 55, shape: "slim" });
  const big = bodyFrom({ gender: "MEN", height: 175, weight: 100, shape: "curvy" });
  assert.ok(big.waist > slim.waist * 1.3);
  assert.ok(big.shoulder > slim.shoulder);
  const broad = bodyFrom({ gender: "MEN", height: 175, weight: 70, shape: "broad" });
  const reg = bodyFrom({ gender: "MEN", height: 175, weight: 70, shape: "regular" });
  assert.ok(broad.shoulder > reg.shoulder);
  const kid = bodyFrom({ gender: "KIDS", age: 7 });
  assert.equal(kid.kid, true);
  assert.equal(kid.height, 122);
  assert.equal(kid.estimated, true);
  assert.ok(kid.headRatio < reg.headRatio);
  assert.equal(bodyFrom({ gender: "WOMEN", age: 65 }).gray, true);
  assert.equal(reg.estimated, false);
});

test("sizeSteps compares the worn size with a fitted size", () => {
  const p = { gender: "MEN" as const, height: 170, weight: 65, shape: "regular" as const };
  assert.equal(sizeSteps(p, "L"), 0);
  assert.equal(sizeSteps(p, "XL"), 1);
  assert.equal(sizeSteps(p, "M"), -1);
  assert.equal(sizeSteps({ gender: "KIDS", height: 118 }, "140"), 2);
  assert.equal(sizeSteps({ gender: "MEN" }, "L"), 0);
});

test("shade and isLight", () => {
  assert.equal(shade("#ffffff", -0.5), "#808080");
  assert.equal(shade("#000000", 0.5), "#808080");
  assert.equal(isLight("#ffffff"), true);
  assert.equal(isLight("#1e2a44"), false);
});

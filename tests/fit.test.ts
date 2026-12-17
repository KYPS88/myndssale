import { test } from "node:test";
import assert from "node:assert/strict";
import { colorAdvice, colorFamily, genderMatches, idealSize, pickSize } from "../lib/fit.ts";

const ALL = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];

test("idealSize from weight, height, shape and preference", () => {
  assert.equal(idealSize({ gender: "MEN", weight: 63 }), "L");
  assert.equal(idealSize({ gender: "MEN", weight: 63, shape: "curvy" }), "XL");
  assert.equal(idealSize({ gender: "MEN", weight: 63, pref: "relaxed", height: 182 }), "2XL");
  assert.equal(idealSize({ gender: "WOMEN", weight: 44 }), "XS");
  assert.equal(idealSize({ gender: "MEN", weight: 200, shape: "broad" }), "6XL");
  assert.equal(idealSize({ gender: "MEN" }), null);
});

test("kids sizes follow height, or age when height is missing", () => {
  assert.equal(idealSize({ gender: "KIDS", height: 112 }), "120");
  assert.equal(idealSize({ gender: "KIDS", age: 5 }), "110");
  assert.equal(idealSize({ gender: "MEN", age: 8, height: 128 }), "130");
});

test("pickSize uses what the product stocks", () => {
  assert.deepEqual(pickSize({ gender: "MEN", weight: 63 }, ALL).size, "L");
  const up = pickSize({ gender: "MEN", weight: 63 }, ["M", "XL", "2XL"]);
  assert.equal(up.size, "XL");
  assert.equal(up.exact, false);
  assert.equal(pickSize({ gender: "MEN", weight: 120 }, ["S", "M", "L"]).size, "L");
  assert.equal(pickSize({ gender: "MEN", weight: 60 }, ["F"]).note, "ฟรีไซซ์");
  assert.equal(pickSize({ gender: "MEN" }, ALL).size, null);
  assert.equal(pickSize({ gender: "KIDS", height: 120 }, ALL).size, null);
});

test("colour families and skin-tone advice", () => {
  assert.equal(colorFamily("Black"), "dark");
  assert.equal(colorFamily("Pinkpastel"), "pastel");
  assert.equal(colorFamily("Dark Brown"), "earth");
  assert.equal(colorFamily("Red Burgundy"), "jewel");
  assert.equal(colorFamily("White/Black"), "light");
  assert.equal(colorFamily("กรมท่า"), "dark");
  assert.equal(colorFamily("-"), null);
  assert.equal(colorAdvice("deep", "White"), "best");
  assert.equal(colorAdvice("deep", "Chocolate"), "careful");
  assert.equal(colorAdvice(null, "Chocolate"), "ok");
});

test("gender filter: ผู้ชาย = UNISEX, women also see unisex", () => {
  assert.equal(genderMatches("MEN", "UNISEX"), true);
  assert.equal(genderMatches("MEN", "WOMEN"), false);
  assert.equal(genderMatches("WOMEN", "UNISEX"), true);
  assert.equal(genderMatches("KIDS", "UNISEX"), false);
});

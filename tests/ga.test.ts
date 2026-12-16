import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeGaId } from "../lib/ga.ts";

test("normalizeGaId accepts GA4 measurement ids and rejects anything else", () => {
  assert.equal(normalizeGaId(" g-ab12cd34ef "), "G-AB12CD34EF");
  assert.equal(normalizeGaId("G-5XK9PQ7"), "G-5XK9PQ7");
  assert.equal(normalizeGaId(""), null);
  assert.equal(normalizeGaId(undefined), null);
  assert.equal(normalizeGaId("UA-12345-1"), null);
  assert.equal(normalizeGaId("GTM-ABC1234"), null);
  assert.equal(normalizeGaId("G-ABC');alert(1)//"), null);
});

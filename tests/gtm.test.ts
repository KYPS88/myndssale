import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeGtmId } from "../lib/gtm.ts";

test("normalizeGtmId accepts container ids and rejects anything else", () => {
  assert.equal(normalizeGtmId(" gtm-ab12cd3 "), "GTM-AB12CD3");
  assert.equal(normalizeGtmId("GTM-5XK9PQ"), "GTM-5XK9PQ");
  assert.equal(normalizeGtmId(""), null);
  assert.equal(normalizeGtmId(undefined), null);
  assert.equal(normalizeGtmId("G-ABC1234"), null);
  assert.equal(normalizeGtmId("GTM-ABC');alert(1)//"), null);
});

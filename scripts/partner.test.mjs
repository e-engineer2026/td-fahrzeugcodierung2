import { test } from "node:test";
import assert from "node:assert/strict";
import { amounts, vinOK } from "../app/partner/model.ts";
test("Provision ohne Anfahrt, Cent-Rundung und Servicegrenze", () => {
  assert.deepEqual(amounts("69,00", "20"), {
    cents: 6900,
    travel: 4000,
    fee: 1380,
  });
  assert.equal(amounts("10.03", "0").fee, 201);
  for (const km of ["-2", "20.01", "NaN"])
    assert.throws(() => amounts("50", km));
});
test("FIN ist optional, verbotene Buchstaben werden abgelehnt", () => {
  assert.ok(vinOK("") && vinOK("ABCDEFGH123456789"));
  assert.ok(!vinOK("ABCDEFGI123456789"));
});

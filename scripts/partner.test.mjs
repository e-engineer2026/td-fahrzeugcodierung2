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
import {cleanCode,validCode,conversion,visitId} from '../app/partner/model.ts'
test('Empfehlungscodes, Aufrufe und Quoten',()=>{
 assert.equal(cleanCode(' TD-FFAA8877 '),'ffaa8877')
 assert.ok(validCode('91bc3a0c6d0f9abc')&&validCode('91bc3a0c'))
 assert.equal(validCode('1'),false)
 assert.equal(visitId('id'),null)
 assert.equal(conversion(0,0),'–')
 assert.match(conversion(1,4),/^25\s%$/)
})

import assert from "node:assert/strict";
import test from "node:test";
import {serviceMatches} from "../app/lib/serviceSearch.ts";
test("common vehicle service abbreviations and umlauts",()=>{
 for(const [q,t] of [["AHK","Anhängerkupplung"],["RFK","Rückfahrkamera High"],["GRA","Tempomat"],["PDC","Einparkhilfe"],["Side Assist","Spurwechselassistent"],["KESSY","Komfortschlüssel"],["Spiegel","Elektrisch anklappbare Außenspiegel"],["RFK High","Rückfahrkamera High"]])assert.equal(serviceMatches(q,t),true,q);
 assert.equal(serviceMatches("RFK High","Rückfahrkamera Low"),false);
 assert.equal(serviceMatches("AHK","Sitzheizung"),false);
});

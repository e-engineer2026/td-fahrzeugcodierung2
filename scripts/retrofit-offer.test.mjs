import assert from "node:assert/strict";
import test from "node:test";
import { retrofitTotal, retrofitApproval, retrofitOffers, RETROFIT_SFD1_CENTS } from "../app/lib/retrofitOffer.ts";

test("SFD1 surcharge is exactly 10 EUR, none otherwise",()=>{
  assert.equal(RETROFIT_SFD1_CENTS,1000);
  assert.equal(retrofitTotal(4900,"none"),4900);
  assert.equal(retrofitTotal(4900,"sfd1"),5900);
  assert.equal(retrofitTotal(4900,"sfd2"),null);
  assert.equal(retrofitTotal(4900,"unknown"),null);
});
test("approval requires actual test, hardware, legality, price and supported protection",()=>{
  const ready={protection:"sfd1",baseCents:4900,tested:true,hardwareConfirmed:true,legalConfirmed:true};
  assert.equal(retrofitApproval(ready),true);
  assert.equal(retrofitApproval({...ready,protection:"none"}),true);
  for(const key of ["tested","hardwareConfirmed","legalConfirmed"]) assert.equal(retrofitApproval({...ready,[key]:false}),false);
  for(const protection of ["unknown","sfd2"]) assert.equal(retrofitApproval({...ready,protection}),false);
  for(const baseCents of [0,-1,1.5,NaN,Infinity]) assert.equal(retrofitApproval({...ready,baseCents}),false);
});
test("generic offers are request candidates, not model-specific approvals",()=>{
  assert.ok(retrofitOffers.length>=10);
  assert.equal(new Set(retrofitOffers.map(x=>x.id)).size,retrofitOffers.length);
  assert.ok(retrofitOffers.every(x=>!("approved" in x)));
});

test("approved catalogue prices and exclusions",()=>{
 assert.equal(retrofitOffers.find(x=>x.id==="general-ahk").price,69);
 assert.equal(retrofitOffers.length,47);
 assert.ok(retrofitOffers.every(x=>Number.isSafeInteger(x.price)&&x.price>0));
 assert.ok(retrofitOffers.every(x=>!/(CarPlay|Android Auto|MIB|Navigationssystem|Verkehrszeichenerkennung|Lane Assist|Fernlichtassistent|LED-Scheinwerfer|Kombiinstrument)/i.test(x.title)));
});

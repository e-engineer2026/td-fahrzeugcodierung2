import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("coding rows show the listed price without precheck badge or from prefix",()=>{
 const c=read("app/components/BookingConfigurator.tsx");
 assert.doesNotMatch(c,/Vorprüfung erforderlich|entry\.reviewOnly\?"ab "/);
 assert.ok(c.includes("selectedEntries.some(entry=>entry.reviewOnly)"));
 assert.ok(c.includes('bookingDisabled ? ""'));
 assert.ok(c.includes('review: needsRetrofitReview, hasRetrofits: chosenRetrofits.length>0'));
 assert.match(c,/Nachrüstung: \{entry.title\}/);
});
test("retrofit prices omit the from prefix in list, cart and WhatsApp",()=>{
 for(const name of ["HomeRetrofitList","BookingConfigurator","ConfiguratorLiveActions","MobileContactBar"]) {
   assert.doesNotMatch(read("app/components/"+name+".tsx"),/Richtpreis ab|>ab \{entry\.price\}/);
 }
 const actions=read("app/components/ConfiguratorLiveActions.tsx");
 assert.match(actions,/snapshot\.hasRetrofits\?"Richtpreis"/);
 assert.match(actions,/!snapshot\.review && snapshot\.mode/);
 const mobile=read("app/components/MobileContactBar.tsx");
 assert.match(mobile,/dataset\.hasRetrofits==="true"\?"Richtpreis"/);
});


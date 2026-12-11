import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("knowledge content is server-gated and excluded from indexing",()=>{
 const page=read("app/konto/wissenswertes/page.tsx");
 assert.match(page,/await auth\(\)/);
 assert.ok(page.indexOf("if (!userId) redirect")<page.indexOf("return <main"));
 assert.match(page,/index: false, follow: false/);
 assert.doesNotMatch(read("app/page.tsx"),/Wie funktioniert der Aktionsrabatt\?/);
 assert.match(read("proxy.ts"),/\/konto\/:path\*/);
 assert.doesNotMatch(read("app/sitemap.ts"),/\/konto\/wissenswertes/);
 assert.match(read("app/components/HomeMenu.tsx"),/\/konto\/wissenswertes/);
});
test("request copy requires personal confirmation",()=>{
 const actions=read("app/components/ConfiguratorLiveActions.tsx");
 assert.doesNotMatch(actions,/Deine Terminanfrage wird persönlich geprüft und bestätigt/);
 assert.match(actions,/Termin anfragen/);
 assert.match(actions,/Erst die persönliche Bestätigung/);
 assert.match(read("app/components/ContactBox.tsx"),/Anfrage persönlich/);
});

test("onsite advance payment is a single blue PayPal link inside payment panel; review guard remains",()=>{
 const actions=read("app/components/ConfiguratorLiveActions.tsx");
 assert.doesNotMatch(actions,/Gesamtbetrag im Voraus per PayPal zahlen/);
 assert.equal((actions.match(/paypal\.me\/TiDrechsler\/\$\{snapshot\.total/g)||[]).length,1);
 assert.match(actions,/snapshot\.review \? <p>Technische Freigabe/);
 assert.match(actions,/Im Voraus:<\/b><a href=\{\x60https:\/\/paypal\.me/);
 assert.match(actions,/td-summary-total/);
 assert.match(actions,/td-payment-amount/);
});

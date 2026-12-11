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
 assert.match(actions,/persönliche Bestätigung und die Abstimmung der Machbarkeit abwarten/);
 assert.match(actions,/Termin anfragen/);
 assert.match(read("app/components/ContactBox.tsx"),/Anfrage persönlich/);
});

test("onsite PayPal prepayment is placed inside payment section only, preserving remote split and review guard",()=>{
 const actions=read("app/components/ConfiguratorLiveActions.tsx");
 const payment=actions.slice(actions.indexOf("<b>Zahlung</b>"),actions.indexOf("<details className="));
 assert.match(payment,/snapshot\.review \? /);
 assert.match(payment,/snapshot\.mode === "onsite"/);
 assert.match(payment,/Im Voraus:/);
 assert.match(payment,/paypal\.me\/TiDrechsler/);
 assert.match(payment,/PayPal · \{snapshot.total\}/);
 assert.match(payment,/bg-blue-700/);
 assert.doesNotMatch(actions,/Gesamtbetrag im Voraus per PayPal zahlen/);
 assert.match(actions,/!snapshot\.review && snapshot\.mode === "remote"/);
 assert.match(actions,/70 % per PayPal vorauszahlen/);
 assert.match(actions,/30 % nach Durchführung zahlen/);
});

import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("onsite PayPal is a blue inline advance payment link, not a duplicate below WhatsApp",()=>{const c=read("app/components/ConfiguratorLiveActions.tsx");assert.match(c,/<b>Im Voraus:<\/b><a href=/);assert.match(c,/aria-label=\{`Gesamtbetrag \$\{snapshot.total\} € im Voraus per PayPal zahlen`\}/);assert.equal((c.match(/paypal\.me\/TiDrechsler\/\$\{snapshot\.total/g)||[]).length,1);assert.doesNotMatch(c,/Gesamtbetrag im Voraus per PayPal zahlen/);assert.match(c,/snapshot.review \? <p>/);assert.match(c,/!snapshot.review && snapshot.mode === "remote"/);assert.match(c,/snapshot.prepay.toFixed/);assert.match(c,/snapshot.finalpay.toFixed/);});
test("price hierarchy is explicit and total remains larger",()=>{const c=read("app/components/ConfiguratorLiveActions.tsx");assert.match(c,/td-cart-price mt-1 font-black/);assert.match(c,/td-cart-price td-cart-total/);assert.match(read("app/redesign.css"),/td-cart-total\{font-size:clamp\(22px/);});

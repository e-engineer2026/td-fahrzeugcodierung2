import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("onsite booking is primary, PayPal optional and behind a disclosure",()=>{const c=read("app/components/ConfiguratorLiveActions.tsx");const embed=read("app/components/BookingEmbed.tsx");assert.ok(c.indexOf("<BookingEmbed")<c.indexOf("Optionale Vorauszahlung"));assert.match(embed,/Termin buchen – Bezahlung vor Ort/);assert.match(c,/Freiwillig per PayPal vorauszahlen/);assert.equal((c.match(/paypal\.me\/TiDrechsler\/\$\{snapshot\.total/g)||[]).length,1);assert.match(c,/!snapshot.review && snapshot.mode === "remote"/);assert.match(c,/snapshot.prepay.toFixed/);assert.match(c,/snapshot.finalpay.toFixed/);});
test("price hierarchy is explicit and total remains larger",()=>{const c=read("app/components/ConfiguratorLiveActions.tsx");assert.match(c,/td-cart-price mt-1 font-black/);assert.match(c,/td-cart-price td-cart-total/);assert.match(read("app/redesign.css"),/td-cart-total\{font-size:clamp\(22px/);});

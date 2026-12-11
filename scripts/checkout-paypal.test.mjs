import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("onsite advance payment is an inline blue PayPal button with the original amount",()=>{
 const c=read("app/components/ConfiguratorLiveActions.tsx");
 assert.match(c,/Im Voraus:<\/b><a href=\{\x60https:\/\/paypal\.me\/TiDrechsler\//);
 assert.match(c,/aria-label=\{\x60Gesamtbetrag \$\{snapshot\.total\} Euro/);
 assert.doesNotMatch(c,/Gesamtbetrag im Voraus per PayPal zahlen/);
 assert.match(c,/snapshot\.review \? <p>Technische Freigabe/);
 assert.match(c,/!snapshot\.review && snapshot\.mode === "remote"/);
 assert.match(c,/snapshot\.prepay\.toFixed\(2\)/);
 assert.match(c,/snapshot\.finalpay\.toFixed\(2\)/);
});
test("checkout and service price typography are responsive",()=>{
 const c=read("app/components/ConfiguratorLiveActions.tsx");
 assert.match(c,/td-checkout-prices/);
 assert.match(c,/td-checkout-total/);
 assert.match(read("app/booking-overrides.css"),/\.td-checkout-prices \.td-checkout-total/);
 assert.match(read("app/components/BookingConfigurator.tsx"),/td-service-amount/);
});

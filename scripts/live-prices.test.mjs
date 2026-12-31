import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {brandPriceKey,codingPriceKey,retrofitPriceKey,packagePriceKey,livePrice,priceCodings,priceRetrofits,pricePackages,validPrice} from "../app/lib/livePriceKeys.ts";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("override exact displayed price variants, preserve hardware and original catalog",()=>{
  const rows=[{name:"Ambientebeleuchtung – Farben erweitern bis zu 10",price:29,hardware:"RGB",id:"a"},{name:"Ambientebeleuchtung – Farben erweitern bis zu 10",price:49,id:"b"}];
  const prices={[codingPriceKey(rows[0].name,29)]:39};
  assert.deepEqual(priceCodings(rows,prices).map(x=>x.price),[39,49]);
  assert.equal(priceCodings(rows,prices)[0].hardware,"RGB");
  assert.equal(rows[0].price,29);
  assert.equal(livePrice({},codingPriceKey(rows[0].name,29),29),29);
});
test("all four service categories have independent keys and invalid prices are ignored",()=>{
  const retrofit={id:"general-ahk",price:69};
  const service={slug:"service-battery",price:35};
  const packageEntry={slug:"anhaengerkupplung-codieren-leipzig",price:69};
  const prices={[retrofitPriceKey(retrofit.id)]:79,[packagePriceKey(service.slug)]:39,[packagePriceKey(packageEntry.slug)]:89};
  assert.equal(priceRetrofits([retrofit],prices)[0].price,79);
  assert.deepEqual(pricePackages([service,packageEntry],prices).map(x=>x.price),[39,89]);
  for(const invalid of [0,-5,2.5,NaN,Infinity,"29",10000])assert.equal(validPrice(invalid),false);
  assert.equal(livePrice({key:0},"key",29),29);
});
test("standalone brand prices have compatible JS keys and remain independent",()=>{
  const key=brandPriceKey("BMW / MINI","Batterie anlernen",35,"Service");
  assert.equal(key,JSON.stringify(["brand","BMW / MINI","Batterie anlernen",35,"Service"]));
  assert.notEqual(key,brandPriceKey("Ford","Batterie anlernen",35,"Service"));
  for(const path of ["public/bmw-mini.html","public/td-marken-v1.js"]){
    const text=read(path);
    assert.ok(text.includes("/api/service-prices"));
    assert.ok(text.includes("if(!pricingReady)"));
    assert.ok(text.includes("items[i][2]=price"));
  }
});
test("admin writes require production, verified admin and same origin; public pricing is read only",()=>{
  const api=read("app/api/admin/service-prices/route.ts");
  assert.match(api,/!sameOrigin\(request\)/);
  assert.match(api,/!\(await isGuideAdmin\(\)\)/);
  assert.match(api,/process.env.VERCEL_ENV !== "production"/);
  assert.match(api,/adminPriceCatalog\(\).find/);
  assert.match(read("app/lib/livePriceDb.ts"),/WHERE price_key=\$\{key\} AND version=\$\{version\}/);
  const pub=read("app/api/service-prices/route.ts");
  assert.doesNotMatch(pub,/function (POST|PATCH|DELETE|PUT)/);
});
test("both cart and price displays use live prices",()=>{
  const booking=read("app/components/BookingConfigurator.tsx");
  for(const value of ["priceCodings(vehicleSpecificCodings","priceRetrofits(homeRetrofitsFor","pricePackages(bookablePackages","pricePackages<typeof bookablePackages[number]>","!priceState.prices"])assert.ok(booking.includes(value));
  assert.ok(read("app/components/HomeRetrofitList.tsx").includes("priceRetrofits(homeRetrofitsFor"));
  assert.ok(read("app/components/DirectServiceBooking.tsx").includes("pricePackages(growthServices,priceState.prices)"));
  assert.ok(read("app/fahrzeuge/[brand]/[model]/page.tsx").includes("priceCodings(vehicleSpecificCodings"));
});

test("generated catalog covers real prices and all manufacturer catalogs",()=>{
  const rows=JSON.parse(read("app/data/livePriceCatalog.generated.json"));
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
  for(const kind of ["coding","retrofit","service","package"])assert.ok(rows.some(r=>r.kind===kind));
  for(const brand of ["BMW / MINI","Toyota","Ford","MAN","Nissan"])assert.ok(rows.some(r=>r.group.startsWith(brand+" · ")));
  assert.ok(rows.some(r=>r.name==="Ambientebeleuchtung – Farben erweitern bis zu 10"&&r.base===29));
  assert.ok(rows.some(r=>r.name==="Schlüssel anlernen – VW Polo 9N"));
});

test("vehicle pages do not contain outdated hardcoded diagnosis prices",()=>{const page=read("app/fahrzeuge/[brand]/[model]/page.tsx");assert.doesNotMatch(page,/39\s?€/);assert.ok(page.includes("diagnosisPrice"));});

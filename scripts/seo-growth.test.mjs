import test from "node:test";
import {readFileSync} from "node:fs";
import {growthServices,serviceSeo,serviceHref,partnerHref,serviceWhatsApp,packageAvailable,packageConflicts,packageDiscountTotals} from "../app/lib/growthServices.ts";
import assert from "node:assert/strict";
import {changedUrls} from "../app/lib/indexNowDiff.ts";
import {seoTopics,matchingTopicLinks,topicHref} from "../app/lib/seoTopics.ts";
import {seoArticles,articleHref} from "../app/lib/seoArticles.ts";

test("IndexNow sends added, changed and removed URLs, not unchanged URLs",()=>{
  assert.deepEqual(changedUrls({a:"1",b:"1",c:"1"},{a:"1",b:"2",d:"1"}),["b","c","d"]);
  assert.deepEqual(changedUrls({a:"1"},{a:"1"}),[]);
  assert.deepEqual(changedUrls({},{"https://td-fahrzeugcodierung.de/codieranleitungen/dokument?produkt=abc%20def":"1"}),["https://td-fahrzeugcodierung.de/codieranleitungen/dokument?produkt=abc%20def"]);
});
test("Topic filters only matching published entries and does not invent products",()=>{
 const links=[{title:"Golf 7 Lane Assist",href:"/a"},{title:"Golf 7 Light Assist",href:"/b"},{title:"AHK Audi A4",href:"/c"}];
 assert.deepEqual(matchingTopicLinks(seoTopics.find(t=>t.slug==="lane-assist"),links).map(l=>l.href),["/a"]);
 assert.deepEqual(matchingTopicLinks(seoTopics.find(t=>t.slug==="fernlichtassistent"),links).map(l=>l.href),["/b"]);
 assert.deepEqual(matchingTopicLinks(seoTopics.find(t=>t.slug==="ahk"),links).map(l=>l.href),["/c"]);
});
test("Topic and article URLs are unique and articles point to registered topics",()=>{
 const urls=[...seoTopics.map(t=>topicHref(t.slug)),...seoArticles.map(a=>articleHref(a.slug))];
 assert.equal(urls.length,20);
 assert.equal(new Set(urls).size,urls.length);
 for(const a of seoArticles)assert.ok(seoTopics.some(t=>t.slug===a.topic));
});

test("Growth offers have unique public paths, stated prices and safe contact links",()=>{const urls=growthServices.map(s=>serviceHref(s.slug));assert.equal(new Set(urls).size,4);assert.deepEqual(growthServices.map(s=>s.price),[69,69,69,39]);for(const s of growthServices){assert.match(serviceWhatsApp(s.title),/^https:\/\/wa\.me\/4915563047044\?text=/);assert.ok(s.details.length>=3);}assert.equal(partnerHref,"/werkstatt-partner");const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");assert.doesNotMatch(read("app/page.tsx"),/<GrowthOffers/);assert.match(read("app/components/HomeVehicleFinder.tsx"),/>Pauschalleistungen<\/strong>/);assert.match(read("app/sitemap.ts"),/growthServices.map/);assert.match(read("app/konto/business-center/page.tsx"),/if \(!\(await isGuideAdmin\(\)\)\) notFound\(\)/);});

test("Vehicle selection follows hero without duplicate package button",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");const bar=read("app/components/GrowthOffers.tsx");const page=read("app/page.tsx");const css=read("app/redesign.css");assert.match(bar,/<section className="td-container td-growth-bar"/);assert.match(bar,/Pauschalleistungen für alle Fahrzeuge/);assert.match(bar,/<details className="td-growth-disclosure">/);assert.match(bar,/loading="lazy"/);assert.match(bar,/href="\/#pauschalleistungen"/);assert.match(page,/<section className="td-hero"[^]*?<\/section>\s*<section id="fahrzeugauswahl"/);assert.match(css,/\.td-home \.td-growth-bar\{position:relative;[^}]*margin-block:-46px 10px/);assert.match(css,/\.td-growth-disclosure>\.td-growth-summary\{[^}]*height:46px;[^}]*background:rgba\(10,35,70,\.78\)/);assert.match(css,/\.td-growth-disclosure>\.td-growth-panel\{background:#fff/);assert.doesNotMatch(css,/\.(?:td-growth-sidebar|td-service-shell|td-service-main)(?![\w-])/);assert.doesNotMatch(page,/td-service-shell|td-service-main"/);});

test("Service bar uses the locally hosted four-motif WebP",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");const image=readFileSync(new URL("../public/service-thumbnails.webp",import.meta.url));assert.equal(image.toString("ascii",0,4),"RIFF");assert.equal(image.toString("ascii",8,12),"WEBP");assert.ok(image.length<10000);assert.match(read("app/components/GrowthOffers.tsx"),/src="\/service-thumbnails\.webp"/);assert.match(read("app/redesign.css"),/data-motif="3"/);});

test("Purchase inspection includes mileage plausibility and paint thickness",()=>{const s=growthServices[0];assert.equal(s.price,69);assert.match(s.details.join(" "),/Original-Kilometerstands/);assert.match(s.details.join(" "),/Schichtdickenmessgerät/);});

test("Fixed-price packages are bookable and not discounted twice",()=>{assert.equal(packageAvailable(growthServices[0].slug,"remote"),false);assert.equal(packageAvailable(growthServices[2].slug,"remote"),true);assert.equal(packageConflicts(growthServices[2].slug,["Anhängerkupplung nachrüsten"]),true);assert.deepEqual(packageDiscountTotals(0,69,0),{subtotal:69,discount:0,total:69});assert.deepEqual(packageDiscountTotals(100,69,.15),{subtotal:169,discount:15,total:154});const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");assert.match(read("app/components/MobileContactBar.tsx"),/Termin für Pauschalleistungen/);assert.match(read("app/components/BookingConfigurator.tsx"),/Pauschalleistung: /);});

test("Service and package tabs require a complete vehicle selection",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");const finder=read("app/components/HomeVehicleFinder.tsx");const booking=read("app/components/BookingConfigurator.tsx");for(const tab of ["package","service"])assert.ok(finder.includes('disabled={!ready} aria-pressed={ready && panel==="'+tab+'"}'));assert.ok(booking.includes('integrated&&(panel==="package"||workshop)&&<section id={workshop?"service-diagnose":"pauschalleistungen"}'));assert.ok(booking.includes('workshop?workshopServices:growthServices'));assert.match(booking,/\(!integrated\|\|panel==="coding"\)&&<section/);assert.ok(booking.includes("if(integrated && !catalogVehicleReady) return"));assert.doesNotMatch(booking,/manualReady/);assert.match(booking,/data-service-panel/);assert.match(booking,/serviceCount === 0/);assert.match(read("app/components/MobileContactBar.tsx"),/getElementById\("pauschalleistungen"\)/);});

test("Service search snippets match fixed-price services and link to real articles",()=>{
 for(const service of growthServices){
   const seo=serviceSeo[service.slug];
   assert.ok(seo.title.includes(String(service.price)+" €"));
   assert.ok(seo.title.length<=60);
   assert.ok(seo.description.length>=70&&seo.description.length<=160);
   assert.ok(seo.description.includes(String(service.price)+" €"));
   assert.ok(seoArticles.some(article=>article.slug===seo.article));
 }
 assert.equal(new Set(Object.values(serviceSeo).map(seo=>seo.title)).size,growthServices.length);
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("app/leistungen/[slug]/page.tsx"),/price:s.price,priceCurrency:"EUR"/);
 assert.match(read("app/ratgeber/[slug]/page.tsx"),/serviceSeo\[s\.slug\]\.article===slug/);
 assert.match(read("app/sitemap.ts"),/\$\{base\}\/anfahrt/);
});


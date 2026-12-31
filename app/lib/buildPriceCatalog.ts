import "server-only";
import { vehicles } from "../data/catalog";
import { vehicleSpecificCodings, needsProtectionReview } from "./vehicleCodings";
import { retrofitOffers } from "./retrofitOffer";
import { bookablePackages } from "./growthServices";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { items as bmwItems, series as bmwSeries } from "./bmwModels";
import { codingPriceKey, retrofitPriceKey, packagePriceKey, brandPriceKey,manualPriceOffers,manualPriceKey, type PriceRow } from "./livePriceKeys";

// Generate actual displayed offers, not raw platform suggestions. A model/year
// count describes catalog assignments only; technical compatibility is unchanged.
let cached: PriceRow[] | undefined;
export function adminPriceCatalog(): PriceRow[] {
  if (cached) return cached;
  const rows = new Map<string,PriceRow>();
  for (const vehicle of vehicles) {
    const seen = new Set<string>();
    for (let year = vehicle.startYear; year <= vehicle.endYear; year++) {
      const sfd1 = Boolean(vehicle.sfd1From && year >= vehicle.sfd1From && year < 2024);
      const review = needsProtectionReview(year,vehicle);
      for (const entry of vehicleSpecificCodings(vehicle,year,sfd1,review)) {
        if (entry.price <= 0) continue;
        const key = codingPriceKey(entry.name,entry.price);
        if (seen.has(key)) continue;
        seen.add(key);
        const row = rows.get(key);
        if (row) row.count++;
        else rows.set(key,{key,kind:"coding",name:entry.name,group:entry.uiGroup,base:entry.price,count:1,example:vehicle.brand+" "+vehicle.model+" · "+year});
      }
    }
  }
  for(const entry of retrofitOffers) {
    const key=retrofitPriceKey(entry.id);
    rows.set(key,{key,kind:"retrofit",name:entry.title,group:"Software-Inbetriebnahme",base:entry.price,count:0});
  }
  for(const entry of bookablePackages) {
    const key=packagePriceKey(entry.slug);
    const kind=entry.slug.startsWith("service-")?"service":"package";
    rows.set(key,{key,kind,name:entry.title,group:kind==="service"?"Service & Diagnose":"Pauschalleistungen",base:entry.price,count:0});
  }
  type Item = [number,string,number,string,string];
  type Profile = {brand:string;series:string;gen:string;options:number[]};
  const addBrand=(catalog:string, items:Item[], profiles:Profile[], battery=false)=>{
    for(let i=0;i<items.length;i++){
      const entry=items[i];
      if(!entry||entry[2]<=0||![0,2].includes(entry[0]))continue;
      const matching=profiles.filter(profile=>profile.options.includes(i)||(battery&&i===items.length-1));
      if(!matching.length)continue;
      const key=brandPriceKey(catalog,entry[1],entry[2],entry[4]);
      const example=matching[0];
      rows.set(key,{key,kind:entry[0]===0?"coding":"service",name:entry[1],group:catalog+" · "+entry[4],base:entry[2],count:matching.length,example:example.brand+" "+example.series+" "+example.gen});
    }
  };
  addBrand("BMW / MINI",bmwItems,bmwSeries.flatMap(s=>s.rows));
  const standalone=[
    ["Ford",readFileSync(join(process.cwd(),"public","ford.html"),"utf8")],
    ["Toyota",readFileSync(join(process.cwd(),"public","toyota.html"),"utf8")],
    ["MAN",readFileSync(join(process.cwd(),"public","man.html"),"utf8")],
    ["Nissan",readFileSync(join(process.cwd(),"public","nissan.html"),"utf8")],
  ] as const;
  for(const [catalog,html] of standalone){
    const raw=html.split("const items=")[1].split(",profiles=");
    const items:Item[]=JSON.parse(raw[0]);
    const profiles:Profile[]=JSON.parse(raw[1].split(";")[0]);
    items.push([2,"Batterie anlernen",35,"","Service"]);
    addBrand(catalog,items,profiles,true);
  }
  for(const entry of manualPriceOffers){const key=manualPriceKey(entry.slug);rows.set(key,{key,kind:"service",name:entry.name,group:"Schlüssel / Wegfahrsperre",base:entry.price,count:0,example:"Volkswagen Polo 9N"});}
  cached = Array.from(rows.values()).sort((a,b)=>a.kind.localeCompare(b.kind)||a.group.localeCompare(b.group,"de")||a.name.localeCompare(b.name,"de")||a.base-b.base);
  return cached;
}

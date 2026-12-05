import { codingCatalog, codingsForVehicle, type Vehicle } from "../data/catalog";
import { researchedGuidesForModel } from "../data/guideResearch";
import { ahkGuidesForVehicle } from "./ahkGuideProducts";
import { mqbRfkGuideForVehicle } from "./mqbRfkProducts";
import { retrofitOffers } from "./retrofitOffer";
import { codingEffortStep } from "./codingEffort";
import { yearAllowed } from "./vehicleCodings";

/** Provisional service prices for electronic coding only (not DIY PDF prices).
 * Actual scope and price must be approved after a vehicle-specific scan.
 */
export const retrofitServiceTiers = [19,29,39,49,59,69,85,99] as const;
const patterns: Record<string,RegExp> = {
 "general-ahk":/anhängerkupplung|anhängervorrichtung|\bahk\b|anhängersteuergerät/i,
 "general-rfk":/rückfahrkamera|rear view|\brfk\b/i,
 "general-ambient":/ambientebeleuchtung|ambientelicht|ambient lighting|fußraumbeleuchtung/i,
 "general-gra":/tempomat|\bgra\b|geschwindigkeitsregelanlage(?!.*adaptiv)/i,
 "general-acc":/\bacc\b|adaptive cruise|adaptive geschwindigkeitsregelung/i,
 "general-pdc":/einparkhilfe|parksensor|\bpdc\b/i,
 "general-lane":/lane assist|spurhalteassistent/i,
 "general-vze":/verkehrszeichenerkennung|\bvze\b/i,
 "general-fla":/fernlichtassistent|light assist|\bfla\b/i,
 "general-side":/side assist|spurwechselassistent|blind spot/i,
 "general-infotainment":/carplay|android auto|mirrorlink|infotainment.*(?:nachrüst|upgrade|umbau)|\bmib[123]\b.*(?:umbau|upgrade)/i,
 "general-sound":/soundsystem|lautsprecher|sound system|verstärker/i,
 "general-mirror":/anklapp.*(?:spiegel)|spiegel.*anklapp/i,
 "general-seat":/sitzheizung/i,
};
type Evidence = {title:string;note:string;id:string};
export type HomeRetrofit = {id:string;title:string;search:string;price:number;notes:string[]};
function yearCompatible(title:string,note:string,vehicle:Vehicle,year:number){
 if(!yearAllowed(title,year)||!yearAllowed(note,year))return false;
 const text=title+" "+note;
 if(/nur (?:für |beim )?(?:das )?facelift|\(nur facelift\)/i.test(text)&&!/facelift/i.test(vehicle.model))return false;
 if(/nur vor facelift|nur pre.facelift/i.test(text)&&/facelift/i.test(vehicle.model))return false;
 // Explicit year ranges from the retained reference; ambiguous month / PR / software constraints remain in notes.
 const bounds=[...text.matchAll(/\b(20\d{2})\s*(?:–|—|-|bis)\s*(20\d{2})\b/g)];
 if(bounds.length&&!bounds.some(m=>year>=Number(m[1])&&year<=Number(m[2])))return false;
 return true;
}
export function homeRetrofitsFor(vehicle:Vehicle,year:number):HomeRetrofit[]{
 if(!Number.isInteger(year)||year<vehicle.startYear||year>vehicle.endYear)return [];
 const evidence:Evidence[]=[];
 for(const r of researchedGuidesForModel(vehicle.model,"Nachrüstungen")){
  if(yearCompatible(r.title,r.note,vehicle,year)&&codingEffortStep(r.title,r.note,r.id)!==null)evidence.push({title:r.title,note:r.note,id:r.id});
 }
 // Only model-assigned coding references which explicitly describe an initial
 // activation/retrofit, not memory settings or functions inferred from platform alone.
 const ids=new Set(codingsForVehicle(vehicle));
 for(const c of codingCatalog){
  if(!ids.has(c.id)||!/nachrüst|nachruest|aktivier|freischalt|inbetriebnahme|einbinden|anlernen/i.test(c.name))continue;
  if(/speicher|merken|letzte einstellung|deaktivier|warnung|helligkeit|intervall|anzeige.*aktivier|automatisch.*anklapp/i.test(c.name)&&!/nachrüst|nachruest/i.test(c.name))continue;
  const note=[c.hardware,c.requirements].filter(Boolean).join(" ");
  if(!yearCompatible(c.name,note,vehicle,year))continue;
  evidence.push({title:c.name,note,id:c.id});
 }
 if(ahkGuidesForVehicle(vehicle.model,year).length)evidence.push({id:"ahk-reference",title:"Anhängerkupplung nachrüsten",note:"Passendes Anhängersteuergerät, Elektrosatz und Zulässigkeit prüfen."});
 if(mqbRfkGuideForVehicle(vehicle.model))evidence.push({id:"rfk-reference",title:"Rückfahrkamera nachrüsten",note:"Kameravariante, Infotainment, Verkabelung, Parametrierung und gegebenenfalls Kalibrierung prüfen."});
 return retrofitOffers.filter(offer=>!["general-vze","general-lane","general-fla","general-infotainment"].includes(offer.id)).flatMap(offer=>{
  const pattern=patterns[offer.id];
  const matches=evidence.filter(e=>pattern.test(e.title)&&!(offer.id==="general-gra"&&patterns["general-acc"].test(e.title)));
  if(!matches.length)return [];
  // A generic function is listed once; use the least supported electronic
  // effort for the entry price. More complex variants are quoted separately.
  const steps=matches.map(e=>codingEffortStep(offer.title+" nachrüsten",e.note,e.id)).filter((s):s is number=>s!==null);
  if(!steps.length)return [];
  const step=Math.min(...steps);
  return [{...offer,price:offer.id==="general-ahk"?69:(retrofitServiceTiers[step]??retrofitServiceTiers[0]),notes:Array.from(new Set(matches.map(e=>e.note).filter(Boolean))).slice(0,4)}];
 });
}

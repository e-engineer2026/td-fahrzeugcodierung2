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
const patternText: Record<string,string> = {
  "general-mirror": "anklapp.*spiegel|spiegel.*anklapp",
  "general-seat": "sitzheizung",
  "general-heated-wheel": "lenkradheizung|beheiz.*lenkrad|heizbar.*lenkrad",
  "general-mfsw": "multifunktionslenkrad|\\bmufu\\b",
  "general-paddles": "schaltwipp|tiptronic.*lenkrad",
  "general-rain": "regen.?sensor|licht.?sensor|licht./regensensor|licht.?/regen",
  "general-tailgate": "elektrisch.*heckklappe|heckklappe.*motorantrieb",
  "general-keyless": "kessy|keyless|komfortschlüssel",
  "general-heater": "standheizung",
  "general-dimming-mirror": "abblend.*innenspiegel|innenspiegel.*abblend",
  "general-ambient": "ambientebeleuchtung|ambientelicht|ambient lighting",
  "general-ambient-rgb": "mehrfarbig.*ambient|ambient.*mehrfarbig|kontur.ambient|\\bqq2\\b|rgb.*ambient",
  "general-footwell": "fußraumbeleuchtung|fussraumbeleuchtung",
  "general-entry-light": "türwarn|tür.*einstiegsbeleuchtung|einstiegsbeleuchtung",
  "general-rear-light": "led.*(?:rückleuchten|heckleuchten)|(?:rückleuchten|heckleuchten).*led",
  "general-dynamic-turn": "dynamisch.*blink|lauflicht",
  "general-fog": "nebelscheinwerfer",
  "general-gra": "tempomat|\\bgra\\b|geschwindigkeitsregelanlage",
  "general-limiter": "geschwindigkeitsbegrenzer|speedlimiter|\\blimiter\\b",
  "general-acc": "\\bacc\\b|adaptive cruise|adaptive geschwindigkeitsregelung|abstandssystem|distanzregelung",
  "general-rfk": "rückfahrkamera|rear view|\\brfk\\b|heckkamera",
  "general-rfk-low": "(?:rückfahrkamera|rfk|kamera).*\\blow\\b|\\blow\\b.*(?:rückfahrkamera|rfk)",
  "general-rfk-high": "(?:rückfahrkamera|rfk|kamera).*\\bhigh\\b|\\bhigh\\b.*(?:rückfahrkamera|rfk)|rückfahrkamera.*dynamisch",
  "general-pdc": "einparkhilfe|parksensor|\\bpdc\\b",
  "general-pla": "parklenkassistent|park assist|\\bpla\\b",
  "general-side": "side assist|spurwechsel|blind spot",
  "general-area": "area.?view|umgebungsansicht|umfeldkamera|360°|vier kameras",
  "general-ahk": "anhängerkupplung|anhängervorrichtung|\\bahk\\b|anhängersteuergerät",
  "general-trailer": "trailer assist|anhängerrangierassistent",
  "general-rdk": "direkt.*reifendruck|reifendruck.*high|rdk high|drucksensoren",
  "general-hold": "auto.?hold",
  "general-qi": "phone box|qi.laden|induktiv.*lad",
  "general-dab": "\\bdab\\b",
  "general-sound": "soundsystem|sound system|verstärker|bang.*olufsen|b&o",
  "general-rear-speakers": "lautsprecher.*hinten|hinter.*lautsprecher|lautsprecher.*fond",
  "general-usb": "usb",
  "general-hud": "head.?up.?display|\\bhud\\b",
  "general-memory": "memory.*sitz|sitz.*memory",
  "general-homelink": "homelink|garagentor",
  "general-easy-open": "easy open|fußgeste|fussgeste|heckklappe.*sensor",
  "general-rear-kessy": "(?:kessy|keyless).*(?:hinter|fond)|(?:hinter|fond).*(?:kessy|keyless)",
  "general-windshield": "beheiz.*frontscheibe|frontscheibe.*heiz",
  "general-cargo-cover": "elektrisch.*laderaumabdeckung|laderaumabdeckung.*elektrisch",
  "general-drive-select": "fahrprofilauswahl|drive select",
  "general-front-camera": "frontkamera.*park|park.*frontkamera",
  "general-dual-camera": "front.*(?:rückfahrkamera|heckkamera)|front.*heckkamera",
  "general-dcc": "\\bdcc\\b|dämpferregelung|adaptive.*fahrwerk"
};
const patterns=Object.fromEntries(Object.entries(patternText).map(([id,pattern])=>[id,new RegExp(pattern,"i")]));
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
 for(const r of [...researchedGuidesForModel(vehicle.model,"Nachrüstungen"),...researchedGuidesForModel(vehicle.model,"Umbauten")]){
  if(yearCompatible(r.title,r.note,vehicle,year)&&!/(?:testfahrzeug|probeverbau|nur autorisiert|sfd2.inbetriebnahme nur|nicht möglich ab)/i.test(r.title+" "+r.note)&&!/(?:mib[123].*(?:umbau|upgrade)|(?:umbau|upgrade).*mib[123]|carplay|android auto|navigationssystem|reinigungsdüse|led.scheinwerfer|voll.led|virtual cockpit|digitales kombiinstrument)/i.test(r.title)&&codingEffortStep(r.title,r.note,r.id)!==null)evidence.push({title:r.title,note:r.note,id:r.id});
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
 if(!/\b(?:Born|ID\.3)\b/i.test(vehicle.model)&&ahkGuidesForVehicle(vehicle.model,year).length)evidence.push({id:"ahk-reference",title:"Anhängerkupplung nachrüsten",note:"Passendes Anhängersteuergerät, Elektrosatz und Zulässigkeit prüfen."});
 if(mqbRfkGuideForVehicle(vehicle.model))evidence.push({id:"rfk-reference",title:"Rückfahrkamera nachrüsten",note:"Kameravariante, Infotainment, Verkabelung, Parametrierung und gegebenenfalls Kalibrierung prüfen."});
 // Additional model-specific KUFATEC references. Conservative pre-2024
 // window because calendar year alone cannot establish SFD2 or model year.
 const supplemental: {models:RegExp;title:string;url:string;from?:number;to:number}[] = [
  {models:/^(?:A4 \/ S4 B9|A5 \/ S5 F5|A6 \/ S6 C8|A7 \/ S7 4K|A8 D5|Q5 FY|Q7 4M|Q8 4M|e-tron GE|Touareg CR)/i,title:"Head-up-Display nachrüsten",url:"https://kufatec.com/de/kufatec-codierdongle-fuer-audi-mlb-headupdisplay/49945",to:2023},
  {models:/^(?:A6 \/ S6 C7|A7 \/ S7 4G)/i,title:"Einparkhilfe nachrüsten",url:"https://kufatec.com/de/kufatec-codierdongle-einparkhilfe-fuer-audi-a6-a7-4g-ab-mj.-2015/41931",from:2015,to:2018},
  {models:/^(?:A6 \/ S6 C7)/i,title:"Front- und Rückfahrkamera nachrüsten",url:"https://kufatec.com/de/kufatec-komplettset-front-und-rueckfahrkamera-fuer-audi-a6-4g/39071-2",to:2018},
  {models:/^(?:Golf 8 \(CD\)|ID\.3 \(E11\)|ID\. Buzz \(EB\)|CUPRA Born K11|Enyaq 5A)/i,title:"Lautsprecher hinten nachrüsten",url:"https://kufatec.com/de/kufatec-codierdongle-sound-system-fuer-audi-vw-seat-skoda/44782",to:2023},
  {models:/^(?:ID\.4 \(E21\)|ID\.5 \(E39\)|ID\. Buzz \(EB\)|Q4 e-tron|Enyaq 5A|CUPRA Born K11)/i,title:"Rückfahrkamera nachrüsten",url:"https://kufatec.com/de/kufatec-kabelsatz-rueckfahrkamera-fuer-vw-id4-e21/46673",to:2023},
  {models:/^(?:Enyaq 5A|CUPRA Born K11)/i,title:"Front- und Rückfahrkamera nachrüsten",url:"https://kufatec.com/de/kufatec-komplettset-front-und-rueckfahrkamera-fuer-skoda-enyaq-5a/47300",to:2023},
  ...["ACC","KESSY","Parklenkassistent","Area View","Side Assist"].map(title=>({models:/^CUPRA Born K11$/i,title:title+" nachrüsten",url:"https://kufatec.com/de/seat/born/born-k11/?p=1",to:2023})),
  {models:/^(?:ID\.4 \(E21\)|Enyaq 5A)/i,title:"ACC nachrüsten",url:"https://kufatec.com/de/assistenz-parken/fahrassistenz/",to:2023},
 ];
 for(const r of supplemental)if(r.models.test(vehicle.model)&&year>=(r.from??vehicle.startYear)&&year<=r.to)evidence.push({id:r.url,title:r.title,note:"KUFATEC-Referenz; technische Inbetriebnahme und Freigabe vorab prüfen."});
 const byOffer=retrofitOffers.flatMap(offer=>{
  const pattern=patterns[offer.id];
  const matches=evidence.filter(e=>{
   if(!pattern.test(e.title))return false;
   if(offer.id==="general-gra"&&patterns["general-acc"].test(e.title))return false;
   if(offer.id==="general-ambient"&&patterns["general-ambient-rgb"].test(e.title))return false;
   if(offer.id==="general-keyless"&&patterns["general-rear-kessy"].test(e.title))return false;
   if(offer.id==="general-tailgate"&&patterns["general-easy-open"].test(e.title))return false;
   if(offer.id==="general-mfsw"&&(patterns["general-heated-wheel"].test(e.title)||patterns["general-paddles"].test(e.title)))return false;
   if(offer.id==="general-rear-light"&&patterns["general-dynamic-turn"].test(e.title))return false;
   if(offer.id==="general-pdc"&&patterns["general-pla"].test(e.title))return false;
   if(offer.id==="general-sound"&&patterns["general-rear-speakers"].test(e.title))return false;
   if(offer.id==="general-rfk"&&["general-rfk-low","general-rfk-high","general-dual-camera","general-area"].some(id=>patterns[id].test(e.title)))return false;
   return codingEffortStep(e.title,e.note,e.id)!==null;
  });
  if(!matches.length)return [];
  return [{id:offer.id,title:offer.title,search:offer.search,price:offer.price,notes:Array.from(new Set(matches.map(e=>e.note).filter(Boolean))).slice(0,4)}];
 });
 // A generic camera entry is redundant when a low/high variant is documented.
 return byOffer.filter(e=>e.id!=="general-rfk"||!byOffer.some(x=>x.id==="general-rfk-low"||x.id==="general-rfk-high"));
}

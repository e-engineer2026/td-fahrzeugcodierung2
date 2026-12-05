"use client";

import { useState } from "react";
import { ChevronDown, MessageCircle, Search } from "lucide-react";
import { vehicles } from "../data/catalog";
import { researchedGuidesForModel } from "../data/guideResearch";
import { guideHardware } from "../lib/guideHardware";
import { retrofitFocusFor } from "../lib/retrofitFocus";
import { ahkGuidesForVehicle } from "../lib/ahkGuideProducts";
import { mqbRfkGuideForVehicle } from "../lib/mqbRfkProducts";
import { sfdDatesForVehicle } from "../lib/sfdProtection";
import { needsProtectionReview } from "../lib/vehicleCodings";
import { retrofitOffers } from "../lib/retrofitOffer";

const normalize = (s: string) => s.toLocaleLowerCase("de").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
const aliases: Record<string,string> = { ahk:"anhangerkupplung", rfk:"ruckfahrkamera", gra:"tempomat", pdc:"einparkhilfe", rdk:"reifendruck" };
function matches(query:string, text:string) {
  const haystack=normalize(text);
  return normalize(query).split(" ").filter(Boolean).every(term=>haystack.includes(term)||haystack.includes(aliases[term]??term));
}

type Candidate = { id:string; title:string; note:string; hardware?:string|null; activation?:string; search?:string };
type Props = {brand:string;model:string;year:number;mode:"onsite"|"remote";initialQuery?:string};
export default function HomeRetrofitList({brand,model,year,mode,initialQuery=""}:Props){
  const [query,setQuery]=useState(initialQuery);
  const [chosen,setChosen]=useState<string[]>([]);
  const [expanded,setExpanded]=useState<string[]>(["Fahrzeugspezifische Nachrüstungen","Weitere Nachrüstungen"]);
  const selected=vehicles.find(v=>v.brand===brand&&v.model===model&&Number.isInteger(year)&&year>=v.startYear&&year<=v.endYear);
  const dates:{sfd1?:string;sfd2?:string}=selected?sfdDatesForVehicle({vehicleBrand:selected.brand,vehicleModel:selected.model,sfd1From:selected.sfd1From}):{};
  const possibleSfd2=!!dates.sfd2&&year>=Number(dates.sfd2.match(/\d{4}$/)?.[0]);
  const review=!!selected&&(needsProtectionReview(year)||possibleSfd2);
  const candidates:Candidate[]=[];
  if(selected) {
    for(const entry of researchedGuidesForModel(selected.model,"Nachrüstungen")){
      const focus=retrofitFocusFor(entry);
      candidates.push({id:entry.id,title:entry.title,note:entry.note,hardware:guideHardware(entry.note),activation:focus?.activation});
    }
    if(ahkGuidesForVehicle(selected.model,year).length) candidates.push({
      id:"td-ahk",title:"Anhängerkupplung (AHK) nachrüsten und codieren",
      note:"Für diese Modell-/Baujahrzuordnung ist eine Codierreferenz hinterlegt. Anhängelast, Zulässigkeit, Kupplung, Elektrosatz, Steuergerät und fahrzeugspezifische Inbetriebnahme separat prüfen. Keine Bestätigung der mechanischen Eignung.",
      hardware:"Fahrzeugspezifische Anhängerkupplung und Elektrosatz; Steuergerätevariante prüfen.",
      activation:"Codierbedarf nach Ausstattung und tatsächlichem Schutzstatus prüfen."
    });
    if(mqbRfkGuideForVehicle(selected.model)) candidates.push({
      id:"td-rfk",title:"Rückfahrkamera (RFK) Low / High nachrüsten",
      note:"Für diese Baureihe ist eine Codierreferenz vorgesehen. Kamera Low/High und MIB2/MIB3 nicht pauschal kompatibel; konkrete Variante, Verkabelung, Infotainment und gegebenenfalls Kalibrierung prüfen.",
      hardware:"Kompatible Kamera, Verkabelung und Infotainment.",
      activation:"Codierung und gegebenenfalls Parametrierung/Kalibrierung prüfen."
    });
  }

  const general:Candidate[]=retrofitOffers.map(v=>({id:v.id,title:v.title,search:v.search,note:"Individuelle Machbarkeitsprüfung erforderlich. Ausstattung, Hardware, Software und Zulässigkeit prüfen."}));
  const groups=[{name:"Fahrzeugspezifische Nachrüstungen",items:candidates},{name:"Weitere Nachrüstungen",items:general}];
  const chosenItems=[...candidates,...general].filter(v=>chosen.includes(v.id));
  const message="Hallo, ich möchte folgende Nachrüstungen prüfen lassen:\n"+brand+" "+model+", Baujahr "+year+"\nTerminart: "+(mode==="remote"?"Remote":"Vor Ort in Leipzig-Süd")+"\n"+chosenItems.map(v=>"• "+v.title).join("\n")+"\nBitte Machbarkeit und Pauschalpreis für Codierung/Inbetriebnahme prüfen.";
  if(!selected)return null;
  return <section className="card td-retrofit-card">
    <div className="td-coding-step text-xs font-bold uppercase tracking-widest text-blue-600">2 · Nachrüstungen</div>
    <h3 className="td-coding-model font-black">{brand} {model} · {year}</h3>
    <p className="td-retrofit-note">Codierung und Inbetriebnahme zum vereinbarten Pauschalpreis. Hardware, Einbau und tatsächliche Kompatibilität separat prüfen. SFD1 bei Bedarf +10 €; keine SFD2-Codierung.</p>
    {review&&<p className="td-retrofit-warning">Technische Vorprüfung erforderlich. SFD2-geschützte Funktionen sind ausgeschlossen.</p>}
    <label className="td-retrofit-search"><Search aria-hidden="true"/><input type="search" aria-label="Nachrüstung suchen" placeholder="Nachrüstung suchen …" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {groups.map(group=>{
      const list=group.items.filter(v=>matches(query,[v.title,v.note,v.hardware,v.search].filter(Boolean).join(" ")));
      const open=expanded.includes(group.name)||!!query;
      const count=group.items.filter(v=>chosen.includes(v.id)).length;
      return <div key={group.name} className="td-retrofit-group overflow-hidden rounded-xl border border-slate-200 bg-white">
        <button type="button" className="td-coding-group-heading flex w-full items-center justify-between gap-2 text-left" aria-expanded={open} onClick={()=>setExpanded(old=>old.includes(group.name)?old.filter(x=>x!==group.name):[...old,group.name])}><span className="font-bold">{group.name} <span className="font-normal text-slate-500">({list.length})</span></span><span className="flex items-center gap-2 shrink-0">{count>0&&<span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700 whitespace-nowrap">{count} gewählt</span>}<ChevronDown className={open?"h-4 w-4 rotate-180":"h-4 w-4"}/></span></button>
        {open&&<div className="td-coding-group-body">{!list.length&&<p className="p-3 text-xs text-slate-600">Keine passende Referenz. Individuelle Anfrage möglich.</p>}{list.map(entry=><div key={entry.id} className="td-coding-item">
          <label className="flex items-start justify-between gap-2 cursor-pointer"><span className="flex min-w-0 flex-1 items-start"><input type="checkbox" checked={chosen.includes(entry.id)} onChange={()=>setChosen(old=>old.includes(entry.id)?old.filter(id=>id!==entry.id):[...old,entry.id])}/><span className="font-bold">{entry.title}</span></span><b className="td-retrofit-price">Auf Anfrage</b></label>
          <details className="td-coding-detail"><summary>Voraussetzungen &amp; Hinweise</summary><div className="mt-2 text-slate-600 leading-5">{entry.hardware&&<p><b>Hardware:</b> {entry.hardware}</p>}<p>{entry.note}</p>{entry.activation&&<p><b>Inbetriebnahme:</b> {entry.activation}</p>}</div></details>
        </div>)}</div>}
      </div>;
    })}
    <div className="td-retrofit-request"><div><b>{chosenItems.length} Nachrüstung(en) gewählt</b><small>Preis und Machbarkeit vorab klären</small></div>{chosenItems.length?<a href={"https://wa.me/4915563047044?text="+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer" className="td-button"><MessageCircle aria-hidden="true"/>Anfragen</a>:<button type="button" disabled className="td-button">Anfragen</button>}</div>
  </section>;
}

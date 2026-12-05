"use client";
import { useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { vehicles } from "../data/catalog";
import { homeRetrofitsFor } from "../lib/homeRetrofitCatalog";
import { sfdDatesForVehicle } from "../lib/sfdProtection";
import { needsProtectionReview } from "../lib/vehicleCodings";

const normalize = (s: string) => s.toLocaleLowerCase("de").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
const aliases: Record<string,string> = { ahk:"anhangerkupplung", rfk:"ruckfahrkamera", gra:"tempomat", pdc:"einparkhilfe", rdk:"reifendruck" };
function matches(query:string, text:string) {
  const haystack=normalize(text);
  return normalize(query).split(" ").filter(Boolean).every(term=>haystack.includes(term)||haystack.includes(aliases[term]??term));
}


type Props = {brand:string;model:string;year:number;mode:"onsite"|"remote";initialQuery?:string};
export default function HomeRetrofitList({brand,model,year,mode,initialQuery=""}:Props){
 const [query,setQuery]=useState(initialQuery);
 const [chosen,setChosen]=useState<string[]>([]);
 const selected=vehicles.find(v=>v.brand===brand&&v.model===model&&Number.isInteger(year)&&year>=v.startYear&&year<=v.endYear);
 const dates=selected?sfdDatesForVehicle({vehicleBrand:selected.brand,vehicleModel:selected.model,sfd1From:selected.sfd1From}):{};
 const possibleSfd2=!!dates.sfd2&&year>=Number(dates.sfd2.match(/\d{4}$/)?.[0]);
 const review=!!selected&&(needsProtectionReview(year)||possibleSfd2);
 const entries=selected?homeRetrofitsFor(selected,year):[];
 const shown=entries.filter(v=>matches(query,v.title+" "+v.search));
 const chosenItems=entries.filter(v=>chosen.includes(v.id));
 const total=chosenItems.reduce((sum,v)=>sum+v.price,0);
 const message="Hallo, ich möchte folgende Nachrüstungen codieren lassen:\n"+brand+" "+model+", Baujahr "+year+"\nTerminart: "+(mode==="remote"?"Remote":"Vor Ort in Leipzig-Süd")+"\n"+chosenItems.map(v=>"• "+v.title+" (ab "+v.price+" €)").join("\n")+"\nRichtpreis ab "+total+" € (Codierung, ggf. SFD1 +10 €). Bitte Machbarkeit und verbindlichen Preis prüfen.";
 if(!selected)return null;
 return <section className="card td-retrofit-card">
  <div className="td-coding-step text-xs font-bold uppercase tracking-widest text-blue-600">2 · Nachrüstungen codieren</div>
  <h3 className="td-coding-model font-black">{brand} {model} · {year}</h3>
  {review&&<p className="td-retrofit-warning">Technische Vorprüfung erforderlich. SFD2-geschützte Funktionen sind ausgeschlossen.</p>}
  <label className="td-retrofit-search"><Search aria-hidden="true"/><input type="search" aria-label="Nachrüstung suchen" placeholder="Nachrüstung suchen …" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  <div className="td-retrofit-group overflow-hidden rounded-xl border border-slate-200 bg-white">
   <div className="td-coding-group-heading flex items-center justify-between font-bold">Nachrüstungen ({shown.length})</div>
   <div className="td-coding-group-body">
    {!shown.length&&<p className="p-3 text-xs text-slate-600">{entries.length?"Keine passende Nachrüstung gefunden.":"Keine belegte Nachrüst-Codierung für dieses Modell und Baujahr hinterlegt."}</p>}
    {shown.map(entry=><div key={entry.id} className="td-coding-item">
     <label className="flex items-start justify-between gap-2 cursor-pointer"><span className="flex min-w-0 flex-1 items-start"><input type="checkbox" checked={chosen.includes(entry.id)} onChange={()=>setChosen(old=>old.includes(entry.id)?old.filter(id=>id!==entry.id):[...old,entry.id])}/><span className="font-bold">{entry.title}</span></span><b className="td-retrofit-price">ab {entry.price} €</b></label>
     <details className="td-coding-detail"><summary>Voraussetzungen &amp; Hinweise</summary><div className="mt-2 text-slate-600 leading-5">{entry.notes.map((note,i)=><p key={i}>{note}</p>)}<p>Kompatibilität und endgültigen Codierpreis vorab prüfen. Hardware, Einbau und zusätzliche Arbeiten nicht enthalten. SFD1 bei Bedarf +10 €; SFD2 ausgeschlossen.</p></div></details>
    </div>)}
   </div>
  </div>
  <div className="td-retrofit-request"><div><b>{chosenItems.length} Nachrüstung(en) gewählt</b><small>Richtpreis ab {total} € · nur Codierung</small></div>{chosenItems.length?<a href={"https://wa.me/4915563047044?text="+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer" className="td-button"><MessageCircle aria-hidden="true"/>Anfragen</a>:<button type="button" disabled className="td-button">Anfragen</button>}</div>
 </section>;
}

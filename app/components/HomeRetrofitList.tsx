"use client";
import { useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import ServiceSearchField from "./ServiceSearchField";
import { serviceVehicleKey, useServiceCart, toggleRetrofit, setServiceQuery } from "../lib/homeServiceCart";
import { serviceMatches } from "../lib/serviceSearch";
import { trackAnalytics } from "../lib/analytics";
import { vehicles } from "../data/catalog";
import { homeRetrofitsFor } from "../lib/homeRetrofitCatalog";
import { sfdDatesForVehicle } from "../lib/sfdProtection";
import { needsProtectionReview } from "../lib/vehicleCodings";

type Props = {brand:string;model:string;year:number;mode:"onsite"|"remote";initialQuery?:string;showSearch?:boolean};
export default function HomeRetrofitList({brand,model,year,initialQuery="",showSearch=true}:Props){
 const key=serviceVehicleKey(brand,model,year);
 const cart=useServiceCart(key);
 const chosen=cart.retrofits;
 const query=cart.query;
 useEffect(()=>{if(initialQuery)setServiceQuery(key,initialQuery)},[key,initialQuery]);
 const selected=vehicles.find(v=>v.brand===brand&&v.model===model&&Number.isInteger(year)&&year>=v.startYear&&year<=v.endYear);
 const dates=selected?sfdDatesForVehicle({vehicleBrand:selected.brand,vehicleModel:selected.model,sfd1From:selected.sfd1From}):{};
 const possibleSfd2=!!dates.sfd2&&year>=Number(dates.sfd2.match(/\d{4}$/)?.[0]);
 const review=!!selected&&(needsProtectionReview(year)||possibleSfd2);
 const entries=selected?homeRetrofitsFor(selected,year):[];
 const shown=entries.filter(v=>serviceMatches(query,v.title+" "+v.search));
 const chosenItems=entries.filter(v=>chosen.includes(v.id));

 if(!selected)return null;
 return <section className="card td-retrofit-card">
  <div className="td-coding-step text-xs font-bold uppercase tracking-widest text-blue-600">2 · Nachrüstungen codieren</div>

  {showSearch&&<ServiceSearchField value={query} onChange={value=>setServiceQuery(key,value)}/> }
  <details className="td-extra"><summary aria-label="Hinweise zu Nachrüstungen">*</summary>Nur softwareseitige Inbetriebnahme, keine Hardware-Nachrüstung.{review&&" Technische Vorprüfung erforderlich. SFD2-geschützte Funktionen sind ausgeschlossen."}</details>
  <details className="td-retrofit-group overflow-hidden rounded-xl border border-slate-200 bg-white">
   <summary className="td-coding-group-heading flex items-center justify-between font-bold">Nachrüstungen ({shown.length})</summary>
   <div className="td-coding-group-body">
    {!shown.length&&<p className="p-3 text-xs text-slate-600">{entries.length?"Keine passende Nachrüstung gefunden.":"Keine belegte Nachrüst-Codierung für dieses Modell und Baujahr hinterlegt."}</p>}
    {shown.map(entry=><div key={entry.id} className="td-coding-item">
     <label className="flex items-start justify-between gap-2 cursor-pointer"><span className="flex min-w-0 flex-1 items-start"><input type="checkbox" checked={chosen.includes(entry.id)} onChange={()=>{if(!chosen.includes(entry.id))window.dispatchEvent(new Event("td-coding-added"));trackAnalytics(chosen.includes(entry.id)?"retrofit_deselected":"retrofit_selected",{coding:entry.title,price:entry.price});toggleRetrofit(key,entry.id)}}/><span className="font-bold">{entry.title}</span></span><b className="td-retrofit-price">{entry.price} €</b></label>
    </div>)}
   </div>
  </details>

 </section>;
}

"use client";
import { Search } from "lucide-react";
export default function ServiceSearchField({value,onChange}:{value:string;onChange:(value:string)=>void}){
 return <label className="td-retrofit-search"><Search aria-hidden="true"/><input type="search" aria-label="Alle Leistungen durchsuchen" placeholder="Funktion suchen (z. B. AHK, Spiegel, Tempomat)" value={value} onChange={e=>onChange(e.target.value)}/></label>;
}

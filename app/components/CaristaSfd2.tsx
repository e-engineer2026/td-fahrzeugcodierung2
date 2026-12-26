"use client";

import { useState } from "react";
import { caristaOptions, caristaProfile, caristaSummary, type OptionId, type CaristaProfile } from "../lib/caristaSfd2";

type Props = {
  brand: string;
  model: string;
  year: number;
  initialQuery?: string;
  remote?: boolean;
};

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g," ").trim();

export default function CaristaSfd2(props: Props) {
  const profile = caristaProfile(props.brand, props.model, props.year);
  if (!profile) return null;
  return <Choice key={[props.brand, props.model, props.year, props.initialQuery].join("|")} {...props} profile={profile}/>;
}

function Choice({ profile, year, initialQuery, remote }: Props & { profile: CaristaProfile }) {
  const [picked, setPicked] = useState<OptionId[]>([]);
  const [search, setSearch] = useState(initialQuery ?? "");
  const [onlySelected, setOnlySelected] = useState(false);
  const { selected, total, href } = caristaSummary(profile, year, picked, remote);
  const terms = normalize(search).split(" ").filter(Boolean);
  const shown = profile.options.filter(id => {
    if (onlySelected) return picked.includes(id);
    const o = caristaOptions[id];
    const label = normalize([o.name, o.category, "Carista SFD2", id.startsWith("pdc") ? "PDC" : "", id === "staging" ? "Staging" : ""].join(" "));
    return terms.every(t => label.includes(t));
  });
  const groups = Array.from(new Set(shown.map(id => caristaOptions[id].category)));
  function toggle(id: OptionId) {
    if (picked.length === 1 && picked.includes(id)) setOnlySelected(false);
    setPicked(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  }
  return <section aria-label="Carista-Anpassungen für SFD2" className="mt-4 rounded-2xl border border-blue-200 bg-white p-4 text-slate-950 sm:p-6">
    <div className="text-xs font-bold uppercase tracking-widest text-blue-700">Carista · SFD2</div>
    <h3 className="mt-1 text-xl font-black">{profile.variant} · {year}</h3>
    <p className="mt-2 text-sm leading-6">Diese Auswahl gilt nur für die genannte Variante. Wir prüfen vorab Modelljahr, Ausstattung, Software und den Schutz der einzelnen Steuergeräte. Das Baujahr allein bestätigt kein SFD2.</p>
    <p className="mt-1 text-sm leading-6">Die Preise sind Richtwerte von TD. Du stellst eine separate Anfrage ohne Buchung oder Zahlung.{remote ? " Ob Fernzugriff möglich ist, klären wir vorab." : ""}</p>
    <a href={profile.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-bold text-blue-700 underline">Modell bei Carista prüfen ↗</a>
    <div className="mt-4 rounded-xl bg-blue-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-bold" aria-live="polite">
        <span>{picked.length} von {profile.options.length} ausgewählt</span><span className="text-blue-800">Richtpreis {total} €</span>
      </div>
      {selected.length > 0 && <>
        <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-blue-800">
          <button type="button" className="min-h-11 underline" onClick={()=>{setSearch("");setOnlySelected(!onlySelected)}}>{onlySelected ? "Alle anzeigen" : "Auswahl prüfen"}</button>
          <button type="button" className="min-h-11 underline" onClick={()=>{setPicked([]);setOnlySelected(false)}}>Auswahl löschen</button>
        </div>
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary w-full text-center">Per WhatsApp prüfen lassen</a>
      </>}
    </div>
    <label className="mt-4 block text-sm font-bold">Funktion suchen
      <input type="search" value={search} onChange={e=>{setSearch(e.target.value);setOnlySelected(false)}} placeholder={caristaOptions[profile.options[0]].name} className="mt-1 block w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-base font-normal text-slate-950"/>
    </label>
    {!shown.length && <div role="status" className="mt-3 text-sm">Keine passende Anpassung gefunden. <button type="button" onClick={()=>{setSearch("");setOnlySelected(false)}} className="font-bold text-blue-700 underline">Alle anzeigen</button></div>}
    {groups.map(group=><fieldset key={group} className="mt-5 min-w-0">
      <legend className="mb-2 text-base font-bold">{group}</legend>
      <div className="grid gap-2 lg:grid-cols-2">{shown.filter(id=>caristaOptions[id].category===group).map(id=>{
        const item = caristaOptions[id];
        const checked = picked.includes(id);
        return <label key={id} className={"flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm "+(checked?"border-blue-600 bg-blue-50":"border-slate-200 bg-white")}>
          <input type="checkbox" checked={checked} onChange={()=>toggle(id)} className="h-5 w-5 shrink-0 accent-blue-700"/>
          <span className="min-w-0 flex-1 break-words">{item.name}</span><b className="shrink-0">{item.price} €</b>
        </label>;
      })}</div>
    </fieldset>)}
    {picked.length>0&&<div className="mt-5 border-t border-blue-100 pt-4">
      <p className="mb-2 font-bold">{picked.length} ausgewählt · Richtpreis {total} €</p>
      <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary w-full text-center">Per WhatsApp prüfen lassen</a>
    </div>}
    <a href="/#kontakt" className="mt-4 inline-block text-sm font-bold text-blue-700 underline">Andere Variante oder Funktion anfragen</a>
  </section>;
}

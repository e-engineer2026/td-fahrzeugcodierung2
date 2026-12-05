"use client";

import { useState } from "react";

type Choice = { brand: string; model: string; startYear: number; endYear: number };
export default function CompatibilityForm({ choices, initial, retrofit = false }: { choices: Choice[]; retrofit?: boolean; initial: { brand: string; model: string; year: number; query: string } }) {
  const [brand, setBrand] = useState(initial.brand);
  const [model, setModel] = useState(initial.model);
  const [year, setYear] = useState(initial.year);
  const brands = [...new Set(choices.map(v => v.brand))].sort((a,b) => a.localeCompare(b,"de"));
  const models = choices.filter(v => v.brand === brand).sort((a,b) => a.model.localeCompare(b.model,"de",{numeric:true}));
  const vehicle = models.find(v => v.model === model);
  const years = vehicle ? Array.from({length: vehicle.endYear - vehicle.startYear + 1}, (_,i) => vehicle.endYear-i) : [];
  const field = "mt-1 block w-full min-h-12 rounded-lg border border-slate-300 bg-white p-3 text-slate-950";
  return <form action={retrofit ? "/nachruestungs-kompatibilitaetscheck" : "/fahrzeug-kompatibilitaetscheck"} method="get" className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-slate-950 sm:grid-cols-2">
    <label className="text-sm font-bold">Marke<select className={field} name="brand" required value={brand} onChange={e=>{setBrand(e.target.value);setModel("");setYear(0);}}><option value="">Marke wählen</option>{brands.map(v=><option key={v}>{v}</option>)}</select></label>
    <label className="text-sm font-bold">Modell / Generation<select className={field} name="model" disabled={!brand} required value={model} onChange={e=>{setModel(e.target.value);setYear(0);}}><option value="">Modell wählen</option>{models.map(v=><option key={v.model}>{v.model}</option>)}</select></label>
    <label className="text-sm font-bold">Baujahr<select className={field} name="year" required disabled={!vehicle} value={year||""} onChange={e=>setYear(Number(e.target.value))}><option value="">Baujahr wählen</option>{years.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
    <label className="text-sm font-bold">{retrofit ? "Gewünschte Nachrüstung (optional)" : "Wunschfunktion (optional)"}<input className={field} name="q" maxLength={100} defaultValue={initial.query} placeholder={retrofit ? "z. B. Rückfahrkamera, AHK" : "z. B. Lane Assist, CarPlay"} /></label>
    <button type="submit" disabled={!vehicle||!years.includes(year)} className="min-h-12 rounded-xl bg-blue-700 px-5 py-3 font-bold text-white disabled:opacity-50 sm:col-span-2">Kompatibilität prüfen</button>
  </form>;
}

"use client";
import { useMemo, useState } from "react";
import { priceKindLabels, validPrice, type PriceKind, type PriceRow } from "../lib/livePriceKeys";

type Row = PriceRow & { price: number; version: number };
const format=(value:number)=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",minimumFractionDigits:2}).format(value);
export default function AdminPriceList({initialRows,editable}:{initialRows:Row[];editable:boolean}) {
  const [rows,setRows]=useState(initialRows);
  const [query,setQuery]=useState("");
  const [kind,setKind]=useState<PriceKind|"">("");
  const [changedOnly,setChangedOnly]=useState(false);
  const [drafts,setDrafts]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const [error,setError]=useState(false);
  const [limit,setLimit]=useState(60);
  const filtered=useMemo(()=>rows.filter(row=>(!kind||row.kind===kind)&&(!changedOnly||row.price!==row.base)&&
    (row.name+" "+row.group+" "+(row.example||"")).toLocaleLowerCase("de").includes(query.trim().toLocaleLowerCase("de"))),[rows,kind,changedOnly,query]);
  async function save(row:Row,reset=false){
    const price=reset?row.base:Number(drafts[row.key]??row.price);
    if(!validPrice(price)){setError(true);setMessage("Bitte einen ganzen Eurobetrag zwischen 1 und 9.999 eingeben.");return;}
    setBusy(row.key);setError(false);setMessage("");
    try {
      const result=await fetch("/api/admin/service-prices",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:row.key,price,version:row.version,reset})});
      const data=await result.json();
      if(!result.ok)throw new Error(data.error||"Speichern fehlgeschlagen.");
      setRows(old=>old.map(item=>item.key===row.key?{...item,price:data.price,version:data.version}:item));
      setDrafts(old=>{const next={...old};delete next[row.key];return next;});
      setMessage(row.name+" · "+format(data.price)+" gespeichert.");
    }catch(error){setError(true);setMessage(error instanceof Error?error.message:"Speichern fehlgeschlagen.");}
    finally{setBusy(null);}
  }
  function exportCsv(){
    const cell=(value:unknown)=>'"'+String(value).replaceAll('"','""').replace(/^[=+@-]/,"'$&")+'"';
    const lines=[["Kategorie","Leistung","Gruppe","Standardpreis EUR","Aktueller Preis EUR","Fahrzeugzuordnungen","Beispiel"],...filtered.map(row=>[priceKindLabels[row.kind],row.name,row.group,row.base,row.price,row.count||"",row.example||""])];
    const file=new Blob(["\uFEFF"+lines.map(line=>line.map(cell).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(file); const link=document.createElement("a");link.href=url;link.download="TD-Preisliste.csv";link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const inputStyle="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950";
  return <section className="mt-6 space-y-4 text-slate-950">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {(Object.keys(priceKindLabels) as PriceKind[]).map(key=><button type="button" key={key} aria-pressed={kind===key} onClick={()=>{setKind(kind===key?"":key);setLimit(60);}} className={`rounded-xl border p-4 text-left ${kind===key?"border-blue-700 bg-blue-50":"border-slate-300 bg-white"}`}>
        <span className="text-sm font-bold text-slate-700">{priceKindLabels[key]}</span><strong className="mt-1 block text-2xl tabular-nums">{rows.filter(row=>row.kind===key).length}</strong>
      </button>)}
    </div>
    <div className="rounded-xl border border-slate-300 bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-bold">Leistung suchen<input className={inputStyle+" mt-1"} type="search" value={query} onChange={event=>{setQuery(event.target.value);setLimit(60);}} placeholder="z. B. Ambientebeleuchtung" /></label>
        <label className="text-sm font-bold">Kategorie<select className={inputStyle+" mt-1"} value={kind} onChange={event=>{setKind(event.target.value as PriceKind|"");setLimit(60);}}><option value="">Alle Leistungen</option>{Object.entries(priceKindLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <button type="button" className="min-h-11 rounded-lg border border-blue-700 px-4 font-bold text-blue-800" onClick={exportCsv}>CSV exportieren</button>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={changedOnly} onChange={event=>{setChangedOnly(event.target.checked);setLimit(60);}}/>Nur geänderte Preise anzeigen</label>
      <p className="mt-3 text-sm text-slate-600">{filtered.length} Preispositionen · {rows.filter(row=>row.price!==row.base).length} angepasst</p>
    </div>
    {!editable&&<p className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm font-bold">Vorschau: Preisänderungen sind nur in der Produktionsumgebung möglich.</p>}
    {message&&<p role={error?"alert":"status"} className={`sticky top-2 z-10 rounded-lg border p-3 text-sm font-bold ${error?"border-red-300 bg-red-50 text-red-900":"border-green-300 bg-green-50 text-green-900"}`}>{message}</p>}
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
      <div className="hidden grid-cols-[minmax(0,1.8fr)_100px_110px_180px] gap-3 bg-slate-100 p-3 text-xs font-bold md:grid"><span>Leistung</span><span>Standard</span><span>Aktuell</span><span>Neuer Preis</span></div>
      {filtered.slice(0,limit).map(row=><article key={row.key} className="grid gap-3 border-t border-slate-200 p-3 md:grid-cols-[minmax(0,1.8fr)_100px_110px_180px] md:items-center">
        <div className="min-w-0"><p className="font-bold">{row.name}</p><p className="mt-0.5 text-xs text-slate-600">{priceKindLabels[row.kind]} · {row.group}{row.count>0?" · "+row.count+" Modellzuordnung(en)":""}</p>{row.example&&<p className="text-xs text-slate-500">Beispiel: {row.example}</p>}</div>
        <div className="flex items-center justify-between gap-2 md:block"><span className="text-xs text-slate-600 md:hidden">Standardpreis</span><span className="text-sm tabular-nums">{format(row.base)}</span></div>
        <div className="flex items-center justify-between gap-2 md:block"><span className="text-xs text-slate-600 md:hidden">Aktueller Preis</span><strong className={row.price!==row.base?"text-green-800":"text-slate-950"}>{format(row.price)}</strong></div>
        <form className="flex flex-wrap gap-2" onSubmit={event=>{event.preventDefault();void save(row);}}>
          <label className="flex min-w-0 flex-1 items-center gap-1"><span className="sr-only">Neuer Preis für {row.name}</span><input type="number" step="1" min="1" max="9999" required className="min-w-0 w-full rounded-md border border-slate-300 px-2 py-2 text-right tabular-nums" value={drafts[row.key]??String(row.price)} disabled={!editable||busy!==null} onChange={event=>setDrafts(old=>({...old,[row.key]:event.target.value}))}/>€</label>
          <button type="submit" className="rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50" disabled={!editable||busy!==null||!validPrice(Number(drafts[row.key]??row.price))||Number(drafts[row.key]??row.price)===row.price}>{busy===row.key?"Speichern …":"Speichern"}</button>
          {row.price!==row.base&&<button type="button" className="w-full text-right text-xs font-semibold text-blue-800 underline disabled:opacity-50" disabled={!editable||busy!==null} onClick={()=>void save(row,true)}>Standardpreis wiederherstellen</button>}
        </form>
      </article>)}
      {!filtered.length&&<p className="p-5 text-sm text-slate-600">Keine Treffer.</p>}
    </div>
    {filtered.length>limit&&<button type="button" className="min-h-11 w-full rounded-lg border border-blue-700 bg-white px-4 font-bold text-blue-800" onClick={()=>setLimit(old=>old+60)}>Weitere Preise anzeigen ({filtered.length-limit})</button>}
  </section>;
}

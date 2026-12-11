"use client";
import { useRef, useState } from "react";
import Link from "next/link";

export type RequestSelection={vehicle:string;year:string;mode:"onsite"|"remote";services:string[];estimateCents:number|null};
export default function RequestComposer({selection,manual=false}:{selection?:RequestSelection;manual?:boolean}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const [saved,setSaved]=useState<{reference:string;accountLinked:boolean;notificationStatus?:string}|null>(null);
  const key=useRef("");
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();if(busy)return;setBusy(true);setError("");
    const form=event.currentTarget,data=new FormData(form);
    if(!key.current)key.current=crypto.randomUUID();
    try {
      const response=await fetch("/api/customer-requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        ...selection,name:data.get("name"),email:data.get("email"),phone:data.get("phone"),
        vehicle:selection?.vehicle??data.get("vehicle"),year:selection?.year??data.get("year"),mode:selection?.mode??data.get("mode"),
        services:selection?.services??[],estimateCents:selection?.estimateCents??null,message:data.get("message"),website:data.get("website"),
        consent:data.get("consent")==="on",idempotencyKey:key.current,
      })});
      const result=await response.json();if(!response.ok)throw new Error(result.error??"Speichern fehlgeschlagen.");
      setSaved(result);key.current="";window.dispatchEvent(new Event("td-request-created"));
    }catch(e){setError(e instanceof Error?e.message:"Speichern fehlgeschlagen.");}finally{setBusy(false);}
  }
  if(saved)return <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-slate-950"><p className="font-bold">Anfrage gespeichert · {saved.reference}</p><p className="mt-2">Noch kein verbindlicher Auftrag oder Termin. Wir prüfen deine Anfrage persönlich.</p>{["failed","pending"].includes(saved.notificationStatus??"")&&<p className="mt-2 text-sm">Die zusätzliche E-Mail-Benachrichtigung war nicht möglich. Deine Anfrage ist gespeichert; bitte nicht erneut senden.</p>}{saved.accountLinked?<Link href="/konto/anfragen" className="mt-3 inline-block font-bold text-blue-700 underline">Meine Vorgänge ansehen</Link>:<p className="mt-2">Die Rückmeldung erfolgt über die angegebenen Kontaktdaten. Gastanfragen werden nicht nachträglich automatisch einem Konto zugeordnet.</p>}<button type="button" className="mt-3 block font-bold text-blue-700 underline" onClick={()=>setSaved(null)}>Weitere Anfrage erfassen</button></div>;
  const field="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-950";
  return <form onSubmit={submit} className="mt-4 rounded-xl border border-blue-200 bg-white p-4 text-slate-950">
    <h3 className="text-lg font-bold">{manual?"Anfrage manuell erfassen":"Auswahl als Anfrage speichern"}</h3>
    {selection&&<><p className="mt-2">{selection.vehicle} · {selection.year} · {selection.mode==="remote"?"Remote":"Leipzig-Süd"}</p><ul className="mt-2 list-inside list-disc">{selection.services.map(s=><li key={s}>{s}</li>)}</ul><p className="mt-2 text-sm">Konfiguratorpreise sind eine ungeprüfte Kalkulation. Ein freigegebenes Angebot wird separat persönlich erstellt.</p></>}
    <p className="mt-2 text-sm">Angemeldete Kunden finden ihren Vorgang später unter „Meine Anfragen & Angebote“. Ohne Anmeldung speichern wir eine Gastanfrage.</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-2"><label>Name<input name="name" required maxLength={120} autoComplete="name" className={field}/></label><label>E-Mail<input name="email" type="email" maxLength={254} autoComplete="email" className={field}/></label><label>Telefon<input name="phone" type="tel" maxLength={60} autoComplete="tel" className={field}/></label>
    {!selection&&<><label>Fahrzeug<input name="vehicle" required maxLength={160} className={field}/></label><label>Baujahr<input name="year" inputMode="numeric" maxLength={4} className={field}/></label><label>Terminart<select name="mode" className={field}><option value="onsite">Vor Ort in Leipzig-Süd</option><option value="remote">Remote</option></select></label></>}</div>
    <p className="mt-2 text-sm">Bitte mindestens E-Mail oder Telefonnummer angeben.</p><label className="mt-3 block">{selection?"Zusätzliche Nachricht":"Gewünschte Leistungen / Nachricht"}<textarea name="message" required={!selection} maxLength={3000} rows={3} className={field}/></label>
    <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <label className="mt-3 flex gap-2 text-sm"><input name="consent" type="checkbox" required className="mt-1"/><span>{manual?"Die Angaben wurden für die Bearbeitung dieser Kundenanfrage übermittelt. ":"Ich habe den "}<Link href="/datenschutz" className="text-blue-700 underline">Datenschutzhinweis</Link>{manual?" ist berücksichtigt.":" zur Speicherung und Bearbeitung meiner Anfrage gelesen."}</span></label>
    {error&&<p role="alert" className="mt-3 text-red-700">{error}</p>}<button disabled={busy} className="mt-4 min-h-11 rounded-lg bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-60">{busy?"Wird gespeichert …":"Anfrage speichern"}</button>
  </form>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isGuideAdmin } from "../../lib/guideAdmin";
import { shopDatabase } from "../../lib/guideShopDb";
import { vehicles } from "../../data/catalog";
import { retrofitApproval, retrofitTotal, type Protection } from "../../lib/retrofitOffer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title:"Nachrüstungsfreigaben",robots:{index:false,follow:false,noarchive:true} };
const route="/konto/nachruestungsfreigaben";
async function database(){
  const sql=shopDatabase();
  await sql`CREATE TABLE IF NOT EXISTS td_retrofit_reviews (
    reference text PRIMARY KEY, vehicle text NOT NULL, build_year integer NOT NULL,
    request text NOT NULL, protection text NOT NULL CHECK(protection IN ('unknown','none','sfd1','sfd2')),
    base_cents integer, total_cents integer,
    status text NOT NULL CHECK(status IN ('pending','approved','declined')),
    tested boolean NOT NULL, hardware_confirmed boolean NOT NULL, legal_confirmed boolean NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;
  return sql;
}
async function save(form:FormData){
  "use server";
  if(!(await isGuideAdmin())) notFound();
  if(process.env.VERCEL_ENV!=="production") redirect(route+"?error=preview");
  const val=(key:string)=>String(form.get(key)??"").trim();
  const reference=val("reference");
  const vehicle=vehicles.find(v=>v.brand+"|"+v.model===val("vehicle"));
  const year=Number(val("year")), request=val("request"), protection=val("protection") as Protection;
  const price=val("price");
  const baseCents=/^\d{1,5}(?:[.,]\d{1,2})?$/.test(price)?Math.round(Number(price.replace(",","."))*100):0;
  const status=val("status");
  const tested=form.get("tested")==="on",hardwareConfirmed=form.get("hardware")==="on",legalConfirmed=form.get("legal")==="on";
  if(!/^[A-Za-z0-9_-]{3,48}$/.test(reference)||!vehicle||!Number.isInteger(year)||year<vehicle.startYear||year>vehicle.endYear||!request||request.length>180||!["unknown","none","sfd1","sfd2"].includes(protection)||!["pending","approved","declined"].includes(status)) redirect(route+"?error=input");
  if(status==="approved"&&!retrofitApproval({protection,baseCents,tested,hardwareConfirmed,legalConfirmed})) redirect(route+"?error=approval");
  const total=status==="approved"?retrofitTotal(baseCents,protection):null;
  try {
    const sql=await database();
    await sql`INSERT INTO td_retrofit_reviews(reference,vehicle,build_year,request,protection,base_cents,total_cents,status,tested,hardware_confirmed,legal_confirmed)
    VALUES(${reference},${vehicle.brand+" "+vehicle.model},${year},${request},${protection},${baseCents||null},${total},${status},${tested},${hardwareConfirmed},${legalConfirmed})
    ON CONFLICT(reference) DO UPDATE SET vehicle=EXCLUDED.vehicle,build_year=EXCLUDED.build_year,request=EXCLUDED.request,protection=EXCLUDED.protection,base_cents=EXCLUDED.base_cents,total_cents=EXCLUDED.total_cents,status=EXCLUDED.status,tested=EXCLUDED.tested,hardware_confirmed=EXCLUDED.hardware_confirmed,legal_confirmed=EXCLUDED.legal_confirmed,updated_at=now()`;
  } catch { redirect(route+"?error=database"); }
  redirect(route+"?saved=1");
}
const euro=(c:unknown)=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(Number(c)/100);
const field="mt-1 block w-full min-h-11 rounded-lg border border-slate-300 bg-white p-2 text-slate-950";
export default async function RetrofitReviews({searchParams}:{searchParams:Promise<{error?:string;saved?:string}>}){
  if(!(await isGuideAdmin())) notFound();
  const params=await searchParams;
  const production=process.env.VERCEL_ENV==="production";
  let rows:Record<string,unknown>[]|null=null;
  if(production){try{const sql=await database();rows=await sql`SELECT reference,vehicle,build_year,request,protection,status,total_cents FROM td_retrofit_reviews ORDER BY updated_at DESC LIMIT 100`;}catch{}}
  const errors:Record<string,string>={preview:"Vorschau: Speichern ist deaktiviert.",input:"Bitte alle Fahrzeug- und Auftragsdaten prüfen.",approval:"Freigabe nur nach tatsächlichem Test, bestätigter Hardware, Zulässigkeit, geklärtem Schutzstatus ohne SFD2 und gültigem Pauschalpreis.",database:"Speichern fehlgeschlagen. Datenbank prüfen."};
  return <main className="container-x min-h-screen max-w-5xl py-8">
    <Link href="/konto/business-center" className="text-sm font-bold text-blue-700">← Business Center</Link>
    <h1 className="mt-4 text-3xl font-black">Nachrüstungsfreigaben</h1>
    <p className="mt-3 text-sm text-slate-600">Eine Freigabe gilt ausschließlich für den konkreten geprüften Auftrag, nicht für alle Fahrzeuge derselben Baureihe. Keine VIN oder Kundendaten in der Referenz speichern. Bei gleicher Referenz wird der bestehende Prüfauftrag aktualisiert.</p>
    {params.error&&<p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-amber-900">{errors[params.error]??"Prüfung fehlgeschlagen."}</p>}
    {params.saved==="1"&&<p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-green-900">Prüfstatus gespeichert. Keine automatische Kundenbenachrichtigung.</p>}
    <form action={save} className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 text-slate-950 sm:grid-cols-2">
      <label className="text-sm font-bold">Interne Auftragsreferenz<input name="reference" required pattern="[A-Za-z0-9_-]{3,48}" maxLength={48} className={field}/></label>
      <label className="text-sm font-bold">Fahrzeug<select name="vehicle" required className={field}><option value="">Auswählen</option>{[...vehicles].sort((a,b)=>(a.brand+" "+a.model).localeCompare(b.brand+" "+b.model,"de")).map(v=><option key={v.brand+"|"+v.model} value={v.brand+"|"+v.model}>{v.brand} {v.model}</option>)}</select></label>
      <label className="text-sm font-bold">Baujahr<input name="year" type="number" required className={field}/></label>
      <label className="text-sm font-bold">Gewünschte Nachrüstung<input name="request" required maxLength={180} className={field}/></label>
      <label className="text-sm font-bold">Tatsächlich geprüfter Schutzstatus<select name="protection" className={field}><option value="unknown">Ungeklärt</option><option value="none">Kein SFD-Zuschlag erforderlich</option><option value="sfd1">SFD1 erforderlich (+10 €)</option><option value="sfd2">SFD2 – keine Freigabe</option></select></label>
      <label className="text-sm font-bold">Vereinbarter Grundpreis in EUR<input name="price" inputMode="decimal" placeholder="z. B. 49,00" className={field}/></label>
      <div className="space-y-3 sm:col-span-2"><label className="flex items-start gap-2"><input type="checkbox" name="tested"/> Funktion und Steuergeräte am konkreten Fahrzeug getestet</label><label className="flex items-start gap-2"><input type="checkbox" name="hardware"/> Hardware, Software und Ausstattung bestätigt</label><label className="flex items-start gap-2"><input type="checkbox" name="legal"/> Zulässigkeit und erforderliche Freigaben bestätigt</label></div>
      <label className="text-sm font-bold">Prüfentscheidung<select name="status" className={field}><option value="pending">Vorprüfung offen</option><option value="approved">Freigegeben</option><option value="declined">Nicht freigegeben</option></select></label>
      <button disabled={!production} className="self-end min-h-11 rounded-lg bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-50">Prüfstatus speichern</button>
    </form>
    <section className="mt-6"><h2 className="text-xl font-black">Prüfaufträge</h2>{rows===null?<p className="mt-3 text-sm">Prüfaufträge derzeit nicht verfügbar oder Vorschauumgebung.</p>:rows.length===0?<p className="mt-3 text-sm">Noch keine Prüfaufträge.</p>:<div className="mt-3 space-y-2">{rows.map(row=><article key={String(row.reference)} className="rounded-xl border border-slate-200 bg-white p-4 text-slate-950"><p className="font-bold">{String(row.vehicle)} · {String(row.build_year)} · {String(row.request)}</p><p className="mt-1 text-sm">{String(row.reference)} · {row.status==="approved"?"Freigegeben":row.status==="declined"?"Nicht freigegeben":"Vorprüfung offen"} · {String(row.protection)}</p>{row.status==="approved"&&row.total_cents!==null&&<p className="mt-1 text-sm font-bold">Pauschalpreis inkl. ggf. SFD1: {euro(row.total_cents)}</p>}</article>)}</div>}</section>
  </main>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { sfd2Profile } from "../lib/sfd2Codings";
import CompatibilityForm from "../components/CompatibilityForm";
import { vehicles } from "../data/catalog";
import { needsProtectionReview, vehicleSpecificCodings } from "../lib/vehicleCodings";
import { sfdDatesForVehicle } from "../lib/sfdProtection";
import { vehicleBookingHref } from "../lib/homeVehicleSelection";

export const metadata: Metadata = {
  title: "Fahrzeug-Kompatibilitätscheck | TD Fahrzeugcodierung",
  description: "Codiermöglichkeiten, Hardwarevoraussetzungen und SFD-Hinweise für VW, Audi, Škoda, SEAT und CUPRA vorab prüfen.",
  alternates: { canonical: "/fahrzeug-kompatibilitaetscheck" },
};
type Params = { brand?: string; model?: string; year?: string; q?: string };
const clean = (s: unknown) => typeof s === "string" ? s.trim().slice(0,100) : "";
const normalize = (s: string) => s.toLocaleLowerCase("de").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
const yearOf = (s?:string) => s ? Number(s.match(/\d{4}$/)?.[0]) : NaN;

export default async function CompatibilityPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params=await searchParams;
  const brand=clean(params.brand), model=clean(params.model), year=Number(clean(params.year)), query=clean(params.q);
  const vehicle=vehicles.find(v=>v.brand===brand&&v.model===model);
  const valid=!!vehicle&&Number.isInteger(year)&&year>=vehicle.startYear&&year<=vehicle.endYear;
  const selected=valid?vehicle:undefined;
  const dates: { sfd1?: string; sfd2?: string }=selected?sfdDatesForVehicle({vehicleBrand:selected.brand,vehicleModel:selected.model,sfd1From:selected.sfd1From}):{};
  const possibleSfd2=!!dates.sfd2&&year>=yearOf(dates.sfd2);
  const profile=selected&&!selected.diagnosticsOnly?sfd2Profile(brand,model,year):undefined;
  const review=!!selected&&!profile&&(needsProtectionReview(year)||possibleSfd2);
  const sfd1=!!dates.sfd1&&year>=yearOf(dates.sfd1);
  const entries=selected&&!review&&!selected.diagnosticsOnly?vehicleSpecificCodings(selected,year,sfd1,false).filter(v=>v.id!=="vehicle-diagnose"):[];
  const terms=normalize(query).split(" ").filter(Boolean);
  const results=entries.filter(v=>terms.every(t=>normalize(v.name).includes(t)));
  const contact="https://wa.me/4915563047044?text="+encodeURIComponent("Hallo, ich möchte die Kompatibilität prüfen lassen: "+brand+" "+model+", Baujahr "+year+(query?", Wunschfunktion: "+query:"")+".");
  return <main className="container-x min-h-screen max-w-5xl py-8 sm:py-12">
    <Link href="/" className="text-sm font-bold text-blue-700 hover:underline">← Zur Startseite</Link>
    <h1 className="mt-4 text-3xl font-black sm:text-4xl">Fahrzeug-Kompatibilitätscheck</h1>
    <p className="mt-3 text-slate-600">Wähle dein Fahrzeug und sieh dir die verfügbaren Funktionen und Einzelpreise an.</p>
    <Link href="/nachruestungs-kompatibilitaetscheck" className="mt-3 inline-block text-sm font-bold text-blue-700 underline">Nachrüstungen prüfen</Link>
    <div className="mt-3"><Link href="/ratgeber" className="text-sm font-bold text-blue-700 underline">TD-Wissen: Technische Informationen zu Codierungen</Link></div>
    <CompatibilityForm key={JSON.stringify([brand,model,year,query])} choices={vehicles.map(v=>({brand:v.brand,model:v.model,startYear:v.startYear,endYear:v.endYear}))} initial={{brand:vehicles.some(v=>v.brand===brand)?brand:"",model:vehicle?model:"",year:valid?year:0,query}} />
    {!selected&&(brand||model||params.year)&&<p role="status" className="mt-4 text-sm text-amber-700">Bitte eine gültige Kombination aus Marke, Modell und Baujahr auswählen.</p>}
    {selected&&<section aria-label="Codierangebote" className="mt-6 space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-950">
        <h2 className="text-xl font-black">{selected.brand} {selected.model} · {year}</h2>
        <p className="mt-2 text-sm">Plattform: <strong>{selected.platform}</strong></p>
        {!profile&&<p className="mt-2 text-sm">SFD-Hinweis laut Baureihenübersicht: {dates.sfd1?"SFD1 ab "+dates.sfd1+". ":""}{dates.sfd2?"SFD2 ab "+dates.sfd2+". ":""}{!dates.sfd1&&!dates.sfd2?"Keine Angabe hinterlegt.":""} Der tatsächliche Schutz ist am Steuergerät zu prüfen.</p>}
        <p className="mt-3 text-sm font-bold">{selected.diagnosticsOnly?"Derzeit nur Diagnose im Katalog":review?"Technische Vorprüfung erforderlich":profile?entries.length+" direkt buchbare Funktionen für "+profile.variant:entries.length+" Codierangebote und Prüfkandidaten im Katalog"}</p>
        {review&&<p className="mt-2 text-sm text-amber-800">Auto-Scan, Modelljahr, Steuergeräte und Softwarestand müssen geprüft werden.</p>}
        <p className="mt-2 text-sm text-slate-600">{profile?"Die Funktionen gelten für die angegebene Variante mit passender Ausstattung.":"Dieses Ergebnis ist keine Funktionsgarantie. Ausstattung, Hardware, Software, Lizenz und rechtliche Zulässigkeit müssen vor Durchführung bestätigt werden."}</p>
      </div>
      {!review&&!selected.diagnosticsOnly&&<div className="space-y-3">
        <h3 className="text-lg font-black">{query?"Ergebnis für „"+query+"“":"Codiermöglichkeiten"} ({results.length})</h3>
        {!results.length&&<p className="rounded-xl border p-4 text-sm">Kein passender Eintrag gefunden.</p>}
        {results.map(entry=><article key={entry.id} className="rounded-xl border border-slate-200 bg-white p-4 text-slate-950">
          <div className="flex flex-wrap items-start justify-between gap-2"><h4 className="font-bold">{entry.name}</h4><span className="text-sm font-bold">{entry.price} €</span></div>
          <p className={"mt-2 text-sm font-semibold "+(entry.reviewOnly?"text-amber-800":"text-blue-800")}>{entry.reviewOnly?"Plattformreferenz – Vorprüfung nötig":profile?"Direkt buchbar":"Im Fahrzeugkatalog – Ausstattung prüfen"}</p>
          {entry.hardware&&<p className="mt-2 text-sm">Hardware: {entry.hardware}</p>}
          {entry.requirements&&<p className="mt-2 text-sm">Voraussetzungen: {entry.requirements}</p>}
          {entry.interfaceInfo&&<p className="mt-2 text-sm">Diagnosezugang: {entry.interfaceInfo}</p>}
          {entry.sfd==="Ja"&&<p className="mt-2 text-sm">SFD1-Freischaltung erforderlich; Zuschlag gemäß Konfigurator.</p>}
        </article>)}
      </div>}
      <div className="flex flex-wrap gap-3">
        {!profile&&<a href={contact} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">Persönliche Vorprüfung anfragen</a>}
        {!review&&!selected.diagnosticsOnly&&entries.some(e=>!e.reviewOnly)&&<Link href={vehicleBookingHref({brand:selected.brand,model:selected.model,year})} className="rounded-xl border border-blue-200 px-5 py-3 font-bold text-blue-700">{profile?"Funktionen wählen und Termin buchen":"Zum Fahrzeugkonfigurator"}</Link>}
      </div>
    </section>}
  </main>;
}

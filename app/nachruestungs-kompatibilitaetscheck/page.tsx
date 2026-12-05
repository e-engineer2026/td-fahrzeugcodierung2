import type { Metadata } from "next";
import Link from "next/link";
import CompatibilityForm from "../components/CompatibilityForm";
import { vehicles } from "../data/catalog";
import { researchedGuidesForModel } from "../data/guideResearch";
import { guideHardware } from "../lib/guideHardware";
import { retrofitFocusFor } from "../lib/retrofitFocus";
import { ahkGuidesForVehicle } from "../lib/ahkGuideProducts";
import { mqbRfkGuideForVehicle } from "../lib/mqbRfkProducts";
import { sfdDatesForVehicle } from "../lib/sfdProtection";
import { needsProtectionReview } from "../lib/vehicleCodings";
import { retrofitOffers, RETROFIT_SFD1_CENTS } from "../lib/retrofitOffer";

export const metadata: Metadata = {
  title: "Nachrüstungs-Kompatibilitätscheck | TD Fahrzeugcodierung",
  description: "Fahrzeugbezogene Nachrüstungen, Hardware, PR-Nummern und Codierbedarf vorab prüfen.",
  alternates: { canonical: "/nachruestungs-kompatibilitaetscheck" },
};
type Params = { brand?: string; model?: string; year?: string; q?: string };
const clean = (s: unknown) => typeof s === "string" ? s.trim().slice(0,100) : "";
const normalize = (s: string) => s.toLocaleLowerCase("de").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
const aliases: Record<string,string> = { ahk:"anhangerkupplung", rfk:"ruckfahrkamera", gra:"tempomat", pdc:"einparkhilfe", rdk:"reifendruck" };
function matches(query:string, text:string) {
  const haystack=normalize(text);
  return normalize(query).split(" ").filter(Boolean).every(term=>haystack.includes(term)||haystack.includes(aliases[term]??term));
}
type Candidate = { id:string; title:string; note:string; hardware?:string|null; activation?:string; source?:{name:string;url:string}; access?:string; search?:string };

export default async function RetrofitCompatibilityPage({searchParams}:{searchParams:Promise<Params>}) {
  const params=await searchParams;
  const brand=clean(params.brand), model=clean(params.model), year=Number(clean(params.year)), query=clean(params.q);
  const vehicle=vehicles.find(v=>v.brand===brand&&v.model===model);
  const valid=!!vehicle&&Number.isInteger(year)&&year>=vehicle.startYear&&year<=vehicle.endYear;
  const selected=valid?vehicle:undefined;
  const dates:{sfd1?:string;sfd2?:string}=selected?sfdDatesForVehicle({vehicleBrand:selected.brand,vehicleModel:selected.model,sfd1From:selected.sfd1From}):{};
  const possibleSfd2=!!dates.sfd2&&year>=Number(dates.sfd2.match(/\d{4}$/)?.[0]);
  const review=!!selected&&(needsProtectionReview(year)||possibleSfd2);
  const candidates:Candidate[]=[];
  if(selected) {
    for(const entry of researchedGuidesForModel(selected.model,"Nachrüstungen")){
      const focus=retrofitFocusFor(entry);
      candidates.push({id:entry.id,title:entry.title,note:entry.note,hardware:guideHardware(entry.note),activation:focus?.activation,source:{name:entry.sourceName,url:entry.sourceUrl},access:entry.access});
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
  const results=candidates.filter(v=>matches(query,[v.title,v.note,v.hardware,v.search].filter(Boolean).join(" ")));
  const generalOffers=retrofitOffers.filter(v=>matches(query,v.title+' '+v.search));
  const message="Hallo, ich möchte eine Nachrüstung prüfen lassen: "+brand+" "+model+", Baujahr "+year+(query?", Wunsch: "+query:"")+".";
  const contact="https://wa.me/4915563047044?text="+encodeURIComponent(message);
  return <main className="container-x min-h-screen max-w-5xl py-8 sm:py-12">
    <Link href="/" className="text-sm font-bold text-blue-700 hover:underline">← Zur Startseite</Link>
    <h1 className="mt-4 text-3xl font-black sm:text-4xl">Nachrüstungs-Kompatibilitätscheck</h1>
    <p className="mt-3 text-slate-600">Nachrüstungen grundsätzlich für alle Fahrzeuge anfragen. Die Codierung und Freischaltung wird zum vereinbarten Pauschalpreis angeboten, sofern die Funktion am konkreten Fahrzeug getestet und technisch freigegeben werden kann.</p>
    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-950"><strong>Pauschalangebot für Codierung und Freischaltung.</strong><p className="mt-1">Einziger Zuschlag für diese Leistung: {RETROFIT_SFD1_CENTS/100} € bei tatsächlich erforderlicher SFD1-Freischaltung. SFD2 wird nicht angeboten. Hardware und mechanischer Einbau sind nicht Bestandteil dieser Codierpauschale. Den Grundpreis bestätigen wir vor der Durchführung.</p></div>
    <Link href="/fahrzeug-kompatibilitaetscheck" className="mt-3 inline-block text-sm font-bold text-blue-700 underline">Stattdessen Codierungen prüfen</Link>
    <CompatibilityForm retrofit key={JSON.stringify([brand,model,year,query])} choices={vehicles.map(v=>({brand:v.brand,model:v.model,startYear:v.startYear,endYear:v.endYear}))} initial={{brand:vehicles.some(v=>v.brand===brand)?brand:"",model:vehicle?model:"",year:valid?year:0,query}} />
    {!selected&&(brand||model||params.year)&&<p role="status" className="mt-4 text-sm text-amber-700">Bitte eine gültige Kombination aus Marke, Modell und Baujahr auswählen.</p>}
    {selected&&<section aria-label="Prüfergebnis" className="mt-6 space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-950">
        <h2 className="text-xl font-black">{selected.brand} {selected.model} · {year}</h2>
        <p className="mt-2 text-sm">Plattform: <strong>{selected.platform}</strong></p>
        <p className="mt-2 text-sm">SFD-Hinweis: {dates.sfd1?"SFD1 ab "+dates.sfd1+". ":""}{dates.sfd2?"SFD2 ab "+dates.sfd2+". ":""}{!dates.sfd1&&!dates.sfd2?"Keine Angabe hinterlegt.":""} Tatsächlicher Schutz am Steuergerät zu prüfen.</p>
        {review&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Technische Vorprüfung erforderlich. SFD2-geschützte Codierungen bietet TD nicht an. Hardware-Einbau und Inbetriebnahme sind getrennt zu bewerten.</p>}
        <p className="mt-3 text-sm text-slate-600">Die Treffer sind baureihenbezogene Prüfkandidaten, keine bestätigte Kompatibilität für dein Baujahr, keine Teileliste und keine Einbauzusage. PR-Nummern, Modelljahr, Karosserie, Steuergeräte und Software müssen individuell geprüft werden. Externe Quellen wurden bei dieser Abfrage nicht erneut geprüft.</p>
      </div>
      <h3 className="text-lg font-black">{query?"Ergebnis für „"+query+"“":"Nachrüstungsreferenzen"} ({results.length})</h3>
      {!results.length&&<p className="rounded-xl border p-4 text-sm">Keine passende Referenz hinterlegt. Das bedeutet nicht, dass die Nachrüstung unmöglich ist. Bitte individuell prüfen lassen.</p>}
      {results.map(entry=><article key={entry.id} className="rounded-xl border border-slate-200 bg-white p-4 text-slate-950">
        <h4 className="font-bold">{entry.title}</h4>
        <p className="mt-2 text-sm font-semibold text-amber-800">Individuelle Machbarkeitsprüfung erforderlich</p>
        {entry.hardware&&<p className="mt-2 text-sm"><strong>Hardware:</strong> {entry.hardware}</p>}
        <p className="mt-2 text-sm"><strong>Voraussetzungen und Einschränkungen:</strong> {entry.note}</p>
        {entry.activation&&<p className="mt-2 text-sm"><strong>Inbetriebnahme:</strong> {entry.activation}</p>}
        {entry.source&&<p className="mt-2 text-sm"><a className="font-semibold text-blue-700 underline" href={entry.source.url} target="_blank" rel="noopener noreferrer">Quelle: {entry.source.name}</a>{entry.access?" · "+entry.access:""}</p>}
        <p className="mt-2 text-xs text-slate-600">Codierung zum vereinbarten Pauschalpreis; nur bei notwendiger SFD1-Freischaltung zusätzlich 10 €.</p>
        <a href={"https://wa.me/4915563047044?text="+encodeURIComponent(message+" Konkret: "+entry.title)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-lg border border-blue-200 px-3 py-2 text-sm font-bold text-blue-700">Diese Nachrüstung anfragen</a>
      </article>)}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-950"><h3 className="text-lg font-black">Weitere Nachrüstungen pauschal anfragen</h3><p className="mt-2 text-sm text-slate-600">Auch ohne hinterlegte Baureihenreferenz ist eine Anfrage möglich. Keine automatische Freigabe: Die tatsächliche Ausstattung, Software, Schutzmechanismen und Zulässigkeit werden am konkreten Fahrzeug geprüft.</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{generalOffers.map(offer=><a key={offer.id} href={"https://wa.me/4915563047044?text="+encodeURIComponent(message+" Konkret: "+offer.title+". Bitte Pauschalpreis und Machbarkeit prüfen.")} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-200 p-3 text-sm font-bold text-blue-700">{offer.title}<span className="mt-1 block text-xs font-normal text-slate-600">Vorprüfung anfragen</span></a>)}</div>{!generalOffers.length&&<p className="mt-2 text-sm">Auch individuelle Wünsche können angefragt werden.</p>}</section>
      <a href={contact} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">Persönliche Vorprüfung anfragen</a>
    </section>}
  </main>;
}

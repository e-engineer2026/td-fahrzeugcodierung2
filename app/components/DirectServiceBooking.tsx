"use client";
import { useLivePrices } from "../lib/useLivePrices";
import { pricePackages } from "../lib/livePriceKeys";
import Link from "next/link";
import BookingEmbed from "./BookingEmbed";
import { growthServices } from "../lib/growthServices";

export default function DirectServiceBooking({ slug }: { slug?: string }) {
  const priceState=useLivePrices();
  if(!priceState.prices) return <p role="status">{priceState.error?"Preise derzeit nicht verfügbar. Bitte Kontakt aufnehmen.":"Aktuelle Preise werden geladen …"}</p>;
  const services = pricePackages(growthServices,priceState.prices).filter(s => (s.slug === "gebrauchtwagen-kaufpruefung-leipzig" || s.slug === "fahrzeugdiagnose-leipzig") && (!slug || s.slug === slug));
  return <section id="direktbuchung" className={slug ? "mt-5" : "td-container my-4 scroll-mt-24"} aria-label="Direkte Terminbuchung">
    {!slug && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-black text-slate-900">Direkt einen Termin buchen</h2><Link href="/#fahrzeugauswahl" className="text-sm font-bold text-blue-700 underline">Codierungen auswählen →</Link></div>}
    <div className={slug ? "" : "grid gap-3 md:grid-cols-2"}>
      {services.map(service => {
        const params = new URLSearchParams({ codierungen: service.title, gesamtpreis: service.price.toFixed(2) + " EUR", zahlung: "Bezahlung vor Ort beim Termin; keine Vorauszahlung", utm_source: "td-fahrzeugcodierung", utm_medium: "website" });
        return <article key={service.slug} className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
          {!slug && <><div className="flex items-start justify-between gap-2"><h3 className="font-black">{service.slug.startsWith("gebrauchtwagen") ? "Gebrauchtwagen-Kaufprüfung" : "Fahrzeugdiagnose"}</h3><strong className="shrink-0 text-lg text-blue-900">{service.price} €</strong></div><p className="mt-1 text-sm text-slate-600">{service.slug.startsWith("gebrauchtwagen") ? "Auto-Scan, Kilometerstand und Lackdicke" : "Fehlerspeicher und elektronische Fehleranalyse"}</p></>}
          <BookingEmbed url={"https://cal.com/timo-drechsler-lej6jm/vag-codierung-vor-ort?" + params.toString()} mode="onsite" service={service.slug}/>
          {!slug && <Link href={"/leistungen/"+service.slug} className="mt-2 inline-block text-xs font-semibold text-blue-700 underline">Leistungsdetails</Link>}
        </article>;
      })}
    </div>
  </section>;
}

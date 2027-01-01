import PrintCodingList from "../../../components/PrintCodingList";
import {remoteKey,searchServices} from "../../../lib/searchServices";
import CodingHint from "../../../components/CodingHint";
import { publishedGuideCatalog } from "../../../lib/publishedGuideCatalog";
import { growthServices, serviceHref } from "../../../lib/growthServices";
import { readLivePrices } from "../../../lib/livePriceDb";
import { priceCodings,pricePackages } from "../../../lib/livePriceKeys";

import { sfd2Profiles } from "../../../lib/sfd2Codings";
import { vehicleBookingHref } from "../../../lib/homeVehicleSelection";
import type { Metadata } from "next";
import Image from "next/image";
import { vehicleHeroImage } from "../../../lib/vehicleHero";
import Link from "next/link";
import { notFound } from "next/navigation";
import { needsProtectionReview, vehicleSpecificCodings, protectionReviewMessage } from "../../../lib/vehicleCodings";
import { codingGroups } from "../../../data/catalog";
import { priorityVehicleSeoByPath as prioritySeoByPath } from "../../../lib/priorityVehicleSeo";
import { findVehicleBySlugs, seoVehicles, vehicleBrandSlug, vehicleModelSlug } from "../../../lib/vehicleSeo";

export const dynamic = "force-dynamic";

// Exact platform matches only. Keep facelift, brand and generation boundaries.
const catalogAliases: Record<string, string> = {
  "audi-a3-s3-8v":"audi-a3-8v", "audi-a4-s4-b9":"audi-a4-b9-8w",
  "audi-a5-s5-f5":"audi-a5-f5", "audi-a6-s6-c8":"audi-a6-c8-4a",
  "audi-a7-s7-4k":"audi-a7-c8-4k", "seat-leon-5f":"seat-leon-iii-5f",
  "seat-ateca-kh7":"seat-ateca-kh", "skoda-kodiaq-ns":"skoda-kodiaq-i-ns",
  "skoda-octavia-3-5e":"skoda-octavia-iii-5e",
  "skoda-octavia-3-5e-facelift":"skoda-octavia-iii-5e-facelift",
  "skoda-superb-3v":"skoda-superb-iii-3v", "vw-touran-5t":"vw-touran-ii-5t",
  "vw-tiguan-ii-ad-bw":"vw-tiguan-ii-ad1"
};

function guidePaths(brand: string, model: string) {
  const key = (brand === "seat-cupra" ? "" : brand + "-") + model.replace(/-codierung$/, "");
  const id = catalogAliases[key] ?? key;
  const paths = new Set(["/codieranleitungen/vze-modelle/" + id,
    ...["fla","lane","tja","trailer"].map(topic => "/codieranleitungen/mqb-assistenten/mqb-" + topic + "-" + id)]);
  if (id === "vw-golf-7-5g") paths.add("/codieranleitungen/golf7-vze");
  return paths;
}

async function vehicleGuides(brand: string, model: string) {
  const paths = guidePaths(brand, model);
  try {
    const {links} = await publishedGuideCatalog();
    return links.filter(link => paths.has(link.href));
  } catch {
    // The vehicle page remains available during a shop outage.
    return [];
  }
}

const BASE = "https://td-fahrzeugcodierung.de";
type PageParams = { brand: string; model: string };

function shortBrand(brand: string): string {
  if (brand === "Volkswagen") return "VW";
  if (brand === "SEAT / CUPRA") return "SEAT / CUPRA";
  return brand;
}

function vehicleDisplayName(vehicle: (typeof seoVehicles)[number]): string {
  const brand = shortBrand(vehicle.brand);
  if (brand === "SEAT / CUPRA" && /^(SEAT|CUPRA)\s/i.test(vehicle.model)) return vehicle.model;
  return `${brand} ${vehicle.model}`;
}

function brandLanding(brand: string): { href: string; label: string } | null {
  if (brand === "Volkswagen") return { href: "/vw-codierung-leipzig", label: "VW Codierung Leipzig" };
  if (brand === "Audi") return { href: "/audi-codierung-leipzig", label: "Audi Codierung Leipzig" };
  if (brand === "Škoda") return { href: "/skoda-codierung-leipzig", label: "Škoda Codierung Leipzig" };
  if (brand === "SEAT / CUPRA") return { href: "/seat-codierung-leipzig", label: "SEAT / CUPRA Codierung Leipzig" };
  return null;
}

export function generateStaticParams(): PageParams[] {
  return seoVehicles.map((vehicle) => ({ brand: vehicleBrandSlug(vehicle), model: vehicleModelSlug(vehicle) }));
}

export async function generateMetadata(props: { params: Promise<PageParams> }): Promise<Metadata> {
  const params = await props.params;
  const vehicle = findVehicleBySlugs(params.brand, params.model);
  if (!vehicle) return {};

  const name = vehicleDisplayName(vehicle);
  const photo = vehicleHeroImage({brand:vehicle.brand,model:vehicle.model,year:vehicle.startYear});
  const url = `${BASE}/fahrzeuge/${params.brand}/${params.model}`;
  const priority = prioritySeoByPath[`${params.brand}/${params.model}`];
  const fullTitle = params.brand==="audi"&&params.model==="a6-s6-c8-codierung" ? "Audi A6 C8 Codierungsliste | Preise & PDF-Übersicht" : priority?.title ?? (vehicle.diagnosticsOnly ? `${name} Diagnose Leipzig | TD Fahrzeugcodierung` : `${name} Codierung Leipzig | TD`);
  const description = priority?.description ?? (vehicle.diagnosticsOnly
    ? `Fahrzeugdiagnose für ${name} in Leipzig. Für diese neue PPE-Plattform sind Codierfunktionen derzeit noch nicht im Baukasten hinterlegt.`
    : `Codierung und Diagnose für ${name} in Leipzig oder per Remote. Funktionen auswählen, Preise ansehen und Termin buchen.`);

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title: fullTitle, description, url, siteName: "TD Fahrzeugcodierung", locale: "de_DE", type: "website", ...(photo ? {images:[{url:BASE+photo.src,alt:photo.alt}]}:{}) },
    ...(photo ? {twitter:{card:"summary_large_image",images:[BASE+photo.src]}}:{}),
  };
}

export default async function VehicleSeoPage(props: { params: Promise<PageParams> }) {
  const params = await props.params;
  const vehicle = findVehicleBySlugs(params.brand, params.model);
  if (!vehicle) notFound();

  const seoKey = `${params.brand}/${params.model}`;
  const priority = prioritySeoByPath[seoKey];
  const name = vehicleDisplayName(vehicle);
  const photo = vehicleHeroImage({brand:vehicle.brand,model:vehicle.model,year:vehicle.startYear});
  const reviewFirst = !vehicle.diagnosticsOnly && needsProtectionReview(vehicle.startYear, vehicle);
  const profile = vehicle.diagnosticsOnly ? undefined : sfd2Profiles.find(p => p.brand === vehicle.brand && p.model === vehicle.model);
  const contactHref = "/#kontakt";
  const mainActionHref = reviewFirst ? contactHref : vehicleBookingHref(vehicle);
  const reviewActionLabel = "Diagnose oder Beratung anfragen";
  const years = vehicle.endYear >= 2026 ? `ab ${vehicle.startYear}` : `${vehicle.startYear}–${vehicle.endYear}`;
  const url = `${BASE}/fahrzeuge/${params.brand}/${params.model}`;
  const landing = params.model.startsWith("cupra-")
    ? {href:"/cupra-codierung-leipzig",label:"CUPRA Codierung Leipzig"}
    : brandLanding(vehicle.brand);
  const guides = vehicle.diagnosticsOnly ? [] : await vehicleGuides(params.brand, params.model);
  const livePrices=await readLivePrices().catch(()=>null);
  const diagnosisPrice=livePrices?pricePackages(growthServices,livePrices).find(service=>service.slug==="fahrzeugdiagnose-leipzig")?.price:undefined;
  const exampleYear = Math.min(vehicle.endYear, 2023);
  const serviceCodings = reviewFirst || !livePrices ? [] : priceCodings(vehicleSpecificCodings(vehicle, exampleYear, Boolean(vehicle.sfd1From && exampleYear >= vehicle.sfd1From), false),livePrices).filter((coding) => coding.id !== "vehicle-diagnose");
  const catalogs = [
    ...(profile ? [{
      label: profile.variant + " · " + (profile.from === profile.until ? profile.from : profile.from + "–" + profile.until),
      entries: livePrices?priceCodings(vehicleSpecificCodings(vehicle, profile.from, false, false),livePrices):[],
    }] : []),
    {label: profile ? "Beispiele bis Baujahr " + exampleYear : "", entries: serviceCodings},
  ].filter(catalog => catalog.entries.length);
  const printGroups=catalogs.flatMap(({label,entries})=>codingGroups.map(group=>({
    title:[label,group].filter(Boolean).join(" · "),
    rows:entries.filter(c=>c.uiGroup===group).map(c=>({name:c.name,price:Number(c.price)}))
  })).filter(group=>group.rows.length>0));
  const example = priority?.priceExample
    ? serviceCodings.find(item => item.name === priority.priceExample)
    : undefined;
  const inquiryUrl = "https://wa.me/4915563047044?text=" + encodeURIComponent(
    `Hallo Timo, ich interessiere mich für eine Codierung für meinen ${name}.\nBaujahr: \nGewünschte Funktion: \nWunschtermin: `
  );
  const relatedPriority = Object.entries(prioritySeoByPath)
    .filter(([key]) => key !== seoKey && key.startsWith(`${params.brand}/`))
    .slice(0, 5);
  const remotePage = vehicle.diagnosticsOnly ? undefined : searchServices.find(s=>s.brand===remoteKey(params.brand,params.model));
  const faq = priority
    ? [
        {
          question: `Welche Codierungen sind beim ${name} möglich?`,
          answer: profile ? `Für ${profile.variant} findest du die passenden Funktionen und Einzelpreise in der Codierliste. Die Auswahl hängt von Baujahr und Ausstattung ab.` : `Das hängt von Baujahr, Ausstattung, Steuergeräten und Softwarestand ab. Besonders häufig werden ${priority.focus.slice(0, 3).join(", ")} geprüft. Die konkrete Machbarkeit wird vor der Durchführung bestätigt.`,
        },
        {
          question: `Kann der ${name} auch per Remote codiert werden?`,
          answer: "Für technisch geeignete Arbeiten ist Remote-Codierung möglich. Voraussetzung sind ein kompatibles Diagnoseinterface, ein Windows-PC, eine stabile Internetverbindung und eine Funktion, die sich sicher aus der Ferne umsetzen lässt.",
        },
        {
          question: profile ? "Wie buche ich mehrere Funktionen?" : `Was wird vor der Codierung beim ${name} geprüft?`,
          answer: profile ? "Wähle dein Baujahr und markiere alle gewünschten Funktionen. Im Warenkorb siehst du den Gesamtpreis mit Rabatt und kannst einen Termin buchen." : "Geprüft werden die tatsächlich verbauten Steuergeräte, der Softwarestand, die vorhandene Hardware und – sofern relevant – Schutzmechanismen wie SFD. Dadurch werden ungeeignete oder nicht unterstützte Anpassungen vorab ausgeschlossen.",
        },
      ]
    : [{question:`Welche Ausführung des ${name} ist hier gemeint?`,answer:`Diese Übersicht umfasst die Plattform ${vehicle.platform}, Baujahre ${years}. Wähle im Konfigurator das Baujahr deines Fahrzeugs, um die Auswahl einzugrenzen.`},
      {question:`Welche Leistungen gibt es für den ${name}?`,answer:vehicle.diagnosticsOnly?"Aktuell ist nur die Diagnose aufgeführt. Eine Codierliste ist für dieses Modell noch nicht verfügbar.": catalogs.length ? `Im Katalog findest du unter anderem ${catalogs.slice(0,3).map(c=>c.label).join(", ")}. Die tatsächliche Auswahl hängt von Ausstattung und Softwarestand ab.`:"Sende Modell, Baujahr und die gewünschte Funktion zur individuellen Prüfung."}];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type":"ListItem", position:1, name:"Startseite", item:BASE + "/" },
        { "@type":"ListItem", position:2, name:"Fahrzeuge", item:BASE + "/fahrzeuge" },
        { "@type":"ListItem", position:3, name, item:url }
      ] },
      {
        "@type": "Service",
        name: vehicle.diagnosticsOnly ? `${name} Fahrzeugdiagnose` : `${name} Codierung und Diagnose`,
        serviceType: vehicle.diagnosticsOnly ? ["Fahrzeugdiagnose"] : ["Fahrzeugcodierung", "Fahrzeugdiagnose"],
        url,
        areaServed: { "@type": "City", name: "Leipzig" },
        provider: { "@id": BASE + "/#business", "@type": "LocalBusiness", name: "TD Fahrzeugcodierung", url: BASE },
      },
      ...(faq.length
        ? [{ "@type": "FAQPage", mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }]
        : []),
    ],
  };

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <header className="border-b border-blue-100 bg-white">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center" aria-label="TD Fahrzeugcodierung – Startseite">
            <Image src="/td-logo-status.webp" alt="TD Fahrzeugcodierung Logo" width={128} height={85} className="h-10 w-auto" priority />
            <span className="ml-2 whitespace-nowrap text-xs font-black sm:text-sm">TD <span className="text-blue-600">Fahrzeugcodierung</span></span>
          </Link>
          <Link href="/fahrzeuge" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Alle Fahrzeuge</Link>
        </div>
      </header>

      <section className="border-b border-blue-100 bg-blue-50/50">
        <div className="container-x py-12 sm:py-16 lg:py-20">
          <nav className="text-sm text-slate-500">
            <Link href="/" className="hover:text-blue-700">Startseite</Link><span className="mx-2">/</span>
            <Link href="/fahrzeuge" className="hover:text-blue-700">Fahrzeuge</Link><span className="mx-2">/</span><span>{name}</span>
          </nav>
          <div className="mt-6 max-w-4xl">
            <div className="inline-flex rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[.14em] text-blue-700">{vehicle.platform} · {years}</div>
            <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl">{name} {vehicle.diagnosticsOnly ? "Diagnose" : "Codierung"} in Leipzig</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{priority?.intro ?? (vehicle.diagnosticsOnly
              ? `Fahrzeugdiagnose für den ${name} in Leipzig-Süd. Für die PPE-Plattform sind aktuell noch keine Codierungen im Baukasten freigegeben.`
              : `Codierungen und Fahrzeugdiagnose für den ${name} – persönlich in Leipzig-Süd oder, je nach Funktion, per Remote. Wähle dein Baujahr für die passende Funktionsliste.`)}</p>
            {example && (
              <div className="mt-5 max-w-3xl rounded-xl border border-blue-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3 font-bold">
                  <span>{example.name}</span><span className="shrink-0 text-blue-800">{example.price} €</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">Preisbeispiel bei passender Ausstattung</p>
                <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-blue-700 underline underline-offset-4" href="#codierliste">Zur Codierliste mit Einzelpreisen ↓</a>
              </div>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={mainActionHref} className="btn-primary w-full text-center sm:w-auto">
                {reviewFirst ? reviewActionLabel : vehicle.diagnosticsOnly ? "Diagnose auswählen & Preis berechnen" : "Codierung auswählen & Preis berechnen"}
              </Link>

              {example && <a className="btn-secondary w-full text-center sm:w-auto" href={inquiryUrl} target="_blank" rel="noopener noreferrer">Per WhatsApp anfragen</a>}
              {!profile && !reviewFirst && <Link href={contactHref} className="btn-secondary w-full text-center sm:w-auto">{vehicle.diagnosticsOnly ? "Diagnose anfragen" : "Machbarkeit anfragen"}</Link>}
              {landing ? <Link href={landing.href} className="btn-secondary w-full text-center sm:w-auto">{landing.label}</Link> : null}
            </div>
          </div>
          {photo&&<figure className="mt-8 max-w-3xl overflow-hidden rounded-xl border border-blue-100 bg-white"><div className="relative aspect-[16/9]"><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 100vw, 768px" className="object-contain"/></div><figcaption className="p-3 text-xs text-slate-600">{photo.label} · Beispielhafte Modellabbildung</figcaption></figure>}
        </div>
      </section>

      {priority ? (
        <section className="container-x py-10 sm:py-12">
          <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">Häufig nachgefragt</div>
            <h2 className="mt-2 text-2xl font-black">Typische Themen beim {priority.label}</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {priority.focus.map((item) => <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-semibold leading-6 text-slate-800">{item}</div>)}
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">Ob eine konkrete Funktion verfügbar ist, hängt immer von der tatsächlichen Fahrzeugausstattung ab.</p>
          </div>
        </section>
      ) : null}

      <section id="codierliste" className="container-x py-12 sm:py-16 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:gap-10">
          <div>
            <div className="max-w-3xl">
              <div className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">{vehicle.diagnosticsOnly || reviewFirst ? "Verfügbare Leistungen" : "Codiermöglichkeiten"}</div>
              <h2 className="mt-2 text-3xl font-black">{reviewFirst ? "Diagnose und technische Prüfung" : vehicle.diagnosticsOnly ? `Diagnose für ${name}` : `Codierungsliste für ${name}`}</h2>
              <p className="mt-3 leading-7 text-slate-600">{vehicle.diagnosticsOnly
                ? "Für diese Baureihe ist derzeit die Fehlerdiagnose hinterlegt. Codierungen werden erst ergänzt, wenn passende Funktionen für Plattform und Steuergeräte verifiziert sind."
                : reviewFirst
                  ? "Die Fehlerdiagnose ist verfügbar. Wenn du eine Codierung wünschst, prüfen wir anhand von Modelljahr und Auto-Scan, welche Funktionen bei deinem Fahrzeug möglich sind."
                  : profile
                    ? "Wähle dein Baujahr und die passenden Funktionen im Konfigurator. Dort siehst du die Einzelpreise und den Gesamtpreis inklusive Rabatt und kannst deinen Termin direkt buchen."
                    : "Die Beispiele gelten für unterstützte Ausstattungen bis Baujahr 2023. Wähle dein genaues Baujahr im Konfigurator. Die angezeigten Hardwarevoraussetzungen sind zu beachten. Preise gelten je ausgewählter Funktion. Mehrere Codierungen werden auf der Hauptseite automatisch nach der aktuellen Rabattstaffel zusammengefasst."}</p>
            </div>
            {vehicle.diagnosticsOnly && <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 leading-7 text-slate-700">Fehlerspeicher auslesen und Steuergeräte prüfen{diagnosisPrice!==undefined?<>: <strong>{diagnosisPrice} €</strong></>:" – Preis derzeit nicht verfügbar"}. Für den Audi Q6 e-tron (PPE) sind noch keine Codierungen zur Auswahl freigegeben.</div>}
            {printGroups.length>0 && printGroups.every(g=>g.rows.every(r=>Number.isFinite(r.price)&&r.price>0)) && !reviewFirst && !vehicle.diagnosticsOnly && <PrintCodingList name={name} groups={printGroups}/>}
            {catalogs.map(({label, entries}) => <div key={label} className="mt-8 space-y-9">
              {label && <h3 className="text-2xl font-black">{label}</h3>}
              {codingGroups.map((group) => {
                const list = entries.filter((coding) => coding.uiGroup === group);
                if (!list.length) return null;
                return (
                  <section key={group}>
                    <h3 className="text-xl font-black text-blue-700">{group}</h3>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {list.map((coding) => (
                        <div key={coding.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-4"><div className="font-semibold leading-6">{coding.name}<CodingHint entry={coding} /></div><div className="shrink-0 font-black">{`${coding.price} €`}</div></div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>)}

            <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="text-2xl font-black">Technische Voraussetzungen beim {name}</h2>
              {reviewFirst ? <p className="mt-3 leading-7 text-slate-600">Für die Prüfung sind Modelljahr, Ausstattung, verbaute Steuergeräte und deren Softwarestand wichtig. Der Auto-Scan hilft uns, den tatsächlichen SFD-Schutz zu prüfen.</p> : <>
              <p className="mt-3 leading-7 text-slate-600">Der {name} gehört zur Plattform {vehicle.platform} und wurde {years} angeboten. Für die {vehicle.diagnosticsOnly ? "Diagnose" : "Codierungen"} sind die tatsächlich verbauten Steuergeräte, der Softwarestand und die vorhandene Hardware maßgeblich. Die nötigen Hardwarevoraussetzungen stehen bei den jeweiligen Funktionen.</p>
              <p className="mt-3 leading-7 text-slate-600">Je nach gewünschter Funktion erfolgt die Umsetzung über Codierung, Anpassung oder Grundeinstellung. Für Remote-Termine brauchst du ein geeignetes Diagnoseinterface und eine stabile Internetverbindung.</p>
              </>}
            </section>

            <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
              <h3 className="text-xl font-black">{reviewFirst ? "Fehlerdiagnose" : "Fehlerdiagnose ebenfalls möglich"}</h3>
              <p className="mt-2 leading-7 text-slate-700">Steuergeräte auslesen, Fehlerspeicher prüfen und das Fehlerbild vorbewerten{diagnosisPrice!==undefined?" – aktuell für "+diagnosisPrice+" €":""}.</p>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:sticky lg:top-6">
            <h2 className="text-lg font-black">Fahrzeugdaten</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-slate-500">Marke</dt><dd className="font-semibold">{vehicle.brand}</dd></div>
              <div><dt className="text-slate-500">Baureihe</dt><dd className="font-semibold">{vehicle.model}</dd></div>
              <div><dt className="text-slate-500">Baujahre</dt><dd className="font-semibold">{years}</dd></div>
              <div><dt className="text-slate-500">Plattform</dt><dd className="font-semibold">{vehicle.platform}</dd></div>
            </dl>
            {!profile && vehicle.endYear >= 2024 && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-slate-700"><b>Fahrzeuge ab 2024:</b> {protectionReviewMessage}</div>}

            <Link href={mainActionHref} className="btn-primary mt-5 w-full text-center">{reviewFirst ? reviewActionLabel : vehicle.diagnosticsOnly ? "Diagnose konfigurieren" : "Jetzt konfigurieren"}</Link>
          </aside>
        </div>
      </section>

      {faq.length ? (
        <section className="border-t border-blue-100 bg-white">
          <div className="container-x py-12 sm:py-16">
            <h2 className="text-2xl font-black sm:text-3xl">Häufige Fragen zum {priority?.label ?? name}</h2>
            {remotePage && <a className="inline-block py-3 font-bold underline" href={"/codierung/"+remotePage.slug}>{remotePage.title}</a>}
            <div className="mt-6 space-y-3">
              {faq.map((item) => <details key={item.question} className="rounded-2xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer font-bold">{item.question}</summary><p className="mt-3 leading-7 text-slate-600">{item.answer}</p></details>)}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-slate-200 bg-white">
        <div className="container-x py-10">
          <h2 className="text-2xl font-black">Diagnose und Kaufprüfung für {name} in Leipzig-Süd</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {pricePackages(growthServices,livePrices??{}).filter(service => service.slug === "fahrzeugdiagnose-leipzig" || service.slug === "gebrauchtwagen-kaufpruefung-leipzig").map(service =>
              <Link key={service.slug} href={serviceHref(service.slug)} className="rounded-xl border border-blue-100 bg-slate-50 p-4 hover:border-blue-400">
                <strong className="text-blue-800">{service.title}{livePrices? " · "+service.price+" €":""}</strong>
                <span className="mt-1 block text-slate-700">{service.slug === "fahrzeugdiagnose-leipzig"
                  ? "Eine Warnmeldung im Display? Lass den Fehlerspeicher auslesen und die Einträge einordnen."
                  : "Vor dem Kauf zusätzlich den Kilometerstand auf Plausibilität und die Lackschichtdicke prüfen lassen."}</span>
              </Link>)}
          </div>
          {guides.length > 0 && <div className="mt-8">
            <h2 className="text-xl font-bold">PDF-Codieranleitungen für die Baureihe</h2>
            <p className="mt-2 text-slate-600">Vergleiche vor dem Kauf Modellvariante, Baujahr und Ausstattung mit den Voraussetzungen der jeweiligen Anleitung.</p>
            <ul className="mt-3 space-y-2">{guides.map(guide =>
              <li key={guide.href}><Link className="font-semibold text-blue-700 underline" href={guide.href}>{guide.title}</Link></li>)}</ul>
          </div>}
        </div>
      </section>

      {priority && (relatedPriority.length || landing) ? (
        <section className="border-t border-blue-100 bg-slate-50">
          <div className="container-x py-12 sm:py-16">
            <h2 className="text-2xl font-black">Weitere passende Fahrzeugseiten</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {landing ? <Link href={landing.href} className="rounded-xl border border-blue-200 bg-white px-4 py-3 font-bold text-blue-700 hover:border-blue-300">{landing.label}</Link> : null}
              {relatedPriority.map(([key, item]) => <Link key={key} href={`/fahrzeuge/${key}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 hover:border-blue-200 hover:text-blue-700">{item.label}</Link>)}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-blue-100 bg-slate-50">
        <div className="container-x py-12 sm:py-16">
          <h2 className="text-2xl font-black">{vehicle.diagnosticsOnly ? `${name} diagnostizieren lassen` : reviewFirst ? `${name} prüfen lassen` : `${name} codieren lassen`}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-600">{reviewFirst
            ? "Nenne uns Modell, Baujahr und deinen Codierwunsch oder beschreibe das Fehlerbild für die Diagnose."
            : "Wähle auf der Hauptseite Vor Ort oder Remote, anschließend Marke, Modell und Baujahr. Danach erscheinen die für diese Baureihe hinterlegten Leistungen inklusive Preisberechnung."}</p>
          <Link href={mainActionHref} className="btn-primary mt-6 inline-flex">{reviewFirst ? reviewActionLabel : "Zur Fahrzeugauswahl"}</Link>
        </div>
      </section>

      <footer className="border-t border-blue-100 bg-white">
        <div className="container-x flex flex-col gap-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 TD Fahrzeugcodierung</span>
          <div className="flex flex-wrap gap-5"><Link href="/fahrzeuge">Fahrzeuge</Link><Link href="/fahrzeugcodierung-leipzig">Fahrzeugcodierung Leipzig</Link><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link></div>
        </div>
      </footer>
    </main>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import GuideCatalogPage from "../components/GuideCatalogPage";
import GuideSelector from "../components/GuideSelector";
import Link from "next/link";
import {seoTopics,topicHref} from "../lib/seoTopics";
import { publishedGuideCatalog, type PublishedGuideLink } from "../lib/publishedGuideCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "VAG Codieranleitungen als PDF | VCDS & VCP" },
  description: "Fahrzeugspezifische PDF-Codieranleitungen für VW, Audi, Škoda, SEAT und CUPRA. Nach Fahrzeug, Baujahr und Thema auswählen. Für qualifizierte Fachkräfte.",
  alternates: { canonical: "/codieranleitungen" },
  openGraph:{type:"website",locale:"de_DE",siteName:"TD Fahrzeugcodierung",url:"/codieranleitungen",title:"VAG Codieranleitungen als PDF | VCDS & VCP",description:"Fahrzeugspezifische PDF-Anleitungen für VAG-Codierungen und Nachrüstungen.",images:[{url:"/td-hero-chrome-v2.webp"}]},
  robots: { index: true, follow: true },
};

/** Die öffentliche Liste enthält ausschließlich tatsächlich abrufbare, freigegebene PDFs.
 * Entwürfe, zurückgezogene Einträge und reine Produktkatalog-Datensätze bleiben intern.
 * Die Produkt-IDs in der Datenbank dürfen sich durch diese Anzeige nicht ändern.
 */
export default async function CodieranleitungenPage({ searchParams }: { searchParams: Promise<{ brand?: string | string[]; model?: string | string[]; year?: string | string[] }> }) {
  const params = await searchParams;
  const initialBrand = typeof params.brand === "string" ? params.brand : undefined;
  const initialModel = typeof params.model === "string" ? params.model : undefined;
  const initialYear = typeof params.year === "string" && /^\d{4}$/.test(params.year) ? Number(params.year) : undefined;
  return <GuideCatalogPage><Suspense fallback={<section className="container-x py-5 sm:py-7" aria-live="polite" aria-busy="true"><div className="rounded-xl border border-blue-100 bg-white p-5"><p className="font-semibold text-blue-700">Passende PDF-Anleitungen werden geladen …</p><div aria-hidden="true" className="mt-4 space-y-3 animate-pulse"><div className="h-10 rounded-lg bg-slate-100"/><div className="h-10 rounded-lg bg-slate-100"/><div className="h-10 rounded-lg bg-slate-100"/></div></div></section>}><PublishedGuideList initialBrand={initialBrand} initialModel={initialModel} initialYear={initialYear}/></Suspense></GuideCatalogPage>;
}

async function PublishedGuideList({initialBrand, initialModel, initialYear}: {initialBrand?:string;initialModel?:string;initialYear?:number}) {
  let publishedPdfSlugs: string[] = [];
  let links: PublishedGuideLink[] = [];
  try {
    const published = await publishedGuideCatalog();
    publishedPdfSlugs = published.slugs;
    links = published.links;
  } catch (error) {
    console.error("Published PDF catalog unavailable", error);
  }

  return <>
    <section className="container-x py-5 sm:py-7" aria-label="Anleitung und Fahrzeug auswählen">
      <GuideSelector key={JSON.stringify([initialBrand, initialModel, initialYear])} publishedCatalogSlugs={publishedPdfSlugs} initialBrand={initialBrand} initialModel={initialModel} initialYear={initialYear} />
    </section>
    <section className="container-x pb-5"><details className="rounded-xl border border-slate-400/30 p-4"><summary className="cursor-pointer font-semibold">Codieranleitungen nach Thema</summary><ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{seoTopics.map(topic=><li key={topic.slug}><Link className="hover:underline" href={topicHref(topic.slug)}>{topic.title}</Link></li>)}</ul><Link className="mt-3 inline-block text-blue-700" href="/ratgeber">Technischer Ratgeber</Link></details></section>
    {links.length > 0 && <section className="container-x pb-5">
      <details className="rounded-xl border border-slate-400/40 p-4">
        <summary className="cursor-pointer font-bold">Mehrere Anleitungen als Paket anfragen</summary>
        <p className="my-3">Für PDF-Einzelartikel zu je 13,99 €. Bitte sende die gewünschten Titel und dein Fahrzeug. Du erhältst nach Prüfung ein separates Angebot. Im Einzelkauf wird kein Paketrabatt abgezogen.</p>
        <div className="flex flex-wrap gap-2">{["3 PDFs · 34,99 €","5 PDFs · 49,99 €","MQB Assistenz · Lane Assist, Fernlichtassistent und VZE · 39,99 €"].map(pack=><a key={pack} className="rounded-lg border border-blue-500 p-3 font-semibold" href={"https://wa.me/4915563047044?text="+encodeURIComponent("Bitte prüfe das Paket "+pack+". Fahrzeug und gewünschte Anleitungen: ")}>{pack} anfragen ↗</a>)}</div>
      </details>
    </section>}
    {links.length > 0 && <section className="container-x pb-8" aria-label="Veröffentlichte PDF-Anleitungen">
      <details className="rounded-xl border border-slate-400/30 p-4">
        <summary className="cursor-pointer font-semibold">Alle verfügbaren PDF-Anleitungen ({links.length})</summary>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {links.map(link => <li key={link.href}><Link prefetch={false} className="hover:underline" href={link.href}>{link.title}</Link></li>)}
        </ul>
      </details>
    </section>}
  </>;
}

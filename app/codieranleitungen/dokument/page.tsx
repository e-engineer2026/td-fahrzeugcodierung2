import {publishedGuideCatalog} from "../../lib/publishedGuideCatalog";
import GuideProductJsonLd from "../../components/GuideProductJsonLd";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import ModelVzeCheckout from "../../components/ModelVzeCheckout";
import { catalogGuideProduct } from "../../lib/guideCatalogDocuments";
import { catalogDocumentHref } from "../../lib/guideCatalogLinks";
import { readGuidePdf } from "../../lib/guideDocuments";
import { formatGuidePrice } from "../../lib/guidePricing";
import { ensureGuideShopSchema } from "../../lib/guideShopDb";

export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ produkt?: string | string[] }>;
}): Promise<Metadata> {
  const { produkt } = await searchParams;
  const product = typeof produkt === "string" ? catalogGuideProduct(produkt) : null;
  if (!product) return { robots: { index: false } };
  return {
    title: { absolute: `${product.name.replace("Rückfahrkamera nachrüsten (Low/High, MIB2/MIB3)", "Rückfahrkamera nachrüsten")} · ${product.model} | PDF` },
    description: `Professionelle PDF-Codieranleitung für ${product.name} am ${product.model}.`,
    alternates: { canonical: catalogDocumentHref(product.slug) },
    robots: { index: true, follow: true },
  };
}

export default async function CatalogDocumentPage({ searchParams }: {
  searchParams: Promise<{ produkt?: string | string[] }>;
}) {
  const { produkt } = await searchParams;
  const product = typeof produkt === "string" ? catalogGuideProduct(produkt) : null;
  if (!product) notFound();

  const { userId } = await auth();
  let ready = false;
  try {
    const sql = await ensureGuideShopSchema();
    ready = !!(await readGuidePdf(sql, product.id, product.sha256, product.filename));
  } catch { /* Bei fehlender Statusprüfung keine Zahlung anbieten. */ }
  if (!ready) notFound();
  const catalog=await publishedGuideCatalog().catch(()=>null);
  const related=catalog?.links.filter(link=>link.href!==catalogDocumentHref(product.slug)&&link.title.endsWith(" · "+product.model)).slice(0,4);

  return <main className="min-h-screen bg-slate-50 text-slate-950">
      <GuideProductJsonLd href={catalogDocumentHref(product.slug)} name={product.name + " · " + product.model} description={"PDF-Codieranleitung für " + product.name + " am " + product.model + "."} priceCents={product.priceCents} sku={product.id} />
    <div className="container-x max-w-4xl py-8 sm:py-12">
      <Link href="/codieranleitungen" className="text-sm font-bold text-blue-700 hover:underline">← PDF-Anleitungen</Link>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <p className="text-sm font-semibold text-blue-700">{product.model}</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">{product.name}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-700">PDF-Codieranleitung für {product.name} am {product.model}. Digitales Dokument für qualifizierte Fachkräfte. Vor der Anwendung Hardware, Steuergeräte und Softwarestand des konkreten Fahrzeugs prüfen.</p>
        <details className="my-5 rounded-xl border border-slate-300 p-4">
          <summary className="cursor-pointer font-bold text-blue-800">Produktvorschau und Voraussetzungen</summary>
          <div className="my-4 rounded-lg bg-slate-900 p-6 text-white">
            <small>TD FAHRZEUGCODIERUNG · PDF</small>
            <p className="mt-6 text-xl font-bold">{product.name}</p><p>{product.model}</p>
          </div>
          <p>Prüfe vor dem Kauf Modellgeneration, vorhandene Hardware und Diagnosezugang. Das Angebot umfasst eine digitale Anleitung. Hardware und Einbau sind separat zu organisieren.</p>
          <a className="mt-3 inline-block underline" href={"https://wa.me/4915563047044?text="+encodeURIComponent("Welche Diagnosesoftware und Ausstattung brauche ich für "+product.name+" am "+product.model+"?")}>Software und Ausstattung abklären</a>
        </details>
        <><p className="mt-4 text-xl font-black text-blue-700">{formatGuidePrice(product.priceCents / 100)}</p>
          <ModelVzeCheckout signedIn={!!userId} slug={product.slug} name={product.name} catalogPriceCents={product.priceCents} /></>
        {!!related?.length && <nav className="mt-6" aria-label="Weitere Anleitungen"><h2 className="font-bold">Mehr für {product.model}</h2>{related.map(l=><Link className="block py-2 underline" prefetch={false} key={l.href} href={l.href}>{l.title}</Link>)}</nav>}
      </article>
    </div>
  </main>;
}

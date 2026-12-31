import GuideProductJsonLd from "../../../components/GuideProductJsonLd";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import ModelVzeCheckout from "../../../components/ModelVzeCheckout";
import { ensureGuideShopSchema } from "../../../lib/guideShopDb";
import { readGuidePdf } from "../../../lib/guideDocuments";
import { readMqbGuideDocument } from "../../../lib/mqbGuideDocument";
import { findMqbGuideProduct } from "../../../lib/mqbGuideProducts";
import { formatGuidePrice } from "../../../lib/guidePricing";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = findMqbGuideProduct(slug);
  if (!product) return { robots: { index: false } };
  return {
    title: { absolute: product.name
      .replace("Anhängerrangierassistent (Trailer Assist)", "Trailer Assist")
      .replace("Fernlichtassistent (FLA/DLA)", "FLA/DLA")
      .replace("Spurhalteassistent (Lane Assist)", "Lane Assist")
      .replace("Stauassistent (TJA) & Emergency Assist", "TJA & Emergency Assist") + " | PDF" },
    description: `${product.name}. ${product.description.replace("Hardwarepruefung", "Hardwareprüfung")}`,
    alternates: { canonical: `/codieranleitungen/mqb-assistenten/${encodeURIComponent(product.slug)}` },
    robots: { index: true, follow: true },
  };
}

export default async function MqbGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const product = findMqbGuideProduct((await params).slug);
  if (!product) notFound();
  const { userId } = await auth();
  let ready = false;
  try {
    const sql = await ensureGuideShopSchema();
    ready = !!(await readGuidePdf(sql, product.id, product.sha256, product.filename,
      () => readMqbGuideDocument(product)));
  } catch { ready = false; }
  if (!ready) notFound();
  return <main className="min-h-screen bg-slate-50 text-slate-950">
      <GuideProductJsonLd href={"/codieranleitungen/mqb-assistenten/" + encodeURIComponent(product.slug)} name={product.name} description={product.description} priceCents={product.priceCents} sku={product.sku} />
    <div className="container-x max-w-4xl py-8 sm:py-12">
      <Link href="/codieranleitungen" className="text-sm font-bold text-blue-700 hover:underline">← PDF-Anleitungen</Link>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">MQB-Prüfunterlage · {product.sku} · Rev. {product.revision}</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">{product.name}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-700">{product.description}</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">{product.slug.startsWith("mqb-tja-") ? "Sechsseitige technische TJA-Anleitung mit Referenzcodierungen für A5 und ACC; optionale Emergency-Assist-Codierungen sind getrennt dokumentiert. Anwendung nur bei kompatibler Hardware und Software. Verkauf erst nach Veröffentlichung durch TD Fahrzeugcodierung." : product.slug.startsWith("mqb-trailer-") ? "Fünfseitige Modellanleitung mit vollständigen VCDS-Referenzcodierungen für 10, 17, 6C und den optionalen 5F-Anpassungskanälen. Nur bei kompatibler Hardware und Software; Verkauf erst nach Veröffentlichung durch TD Fahrzeugcodierung." : (product.slug.startsWith("mqb-fla-") || (product.slug.startsWith("mqb-lane-") && product.slug !== "mqb-lane-assist")) ? "Vierseitiger Modell-Entwurf. Codierwerte, Kamera, Steuergeräte und Hardware müssen am konkreten Fahrzeug geprüft werden. Verkauf erst nach Veröffentlichung durch TD Fahrzeugcodierung." : "Zweiseitige Prüfunterlage für Fachkräfte."}</p>
        <p className="mt-4 text-xl font-black text-blue-700">{formatGuidePrice(product.priceCents / 100)}</p>
        <ModelVzeCheckout signedIn={!!userId} slug={product.slug} name={product.name} mqb />
      </article>
    </div>
  </main>;
}

import type {Metadata} from "next";
import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {auth} from "@clerk/nextjs/server";
import {isGuideAdmin} from "../../lib/guideAdmin";
import {adminPriceCatalog} from "../../lib/livePriceCatalog";
import {priceRecords} from "../../lib/livePriceDb";
import AdminPriceList from "../../components/AdminPriceList";

export const dynamic="force-dynamic";
export const maxDuration=120;
export const metadata:Metadata={title:"Interne Preisverwaltung",robots:{index:false,follow:false,noarchive:true}};
export default async function PriceManagement(){
  const {userId}=await auth();
  if(!userId)redirect("/sign-in?redirect_url=%2Fkonto%2Fpreise");
  if(!(await isGuideAdmin()))notFound();
  const production=process.env.VERCEL_ENV==="production";
  const records=await priceRecords().catch(()=>null);
  const rows=adminPriceCatalog().map(row=>({...row,price:records?.[row.key]?.price??row.base,version:records?.[row.key]?.version??0}));
  return <main className="container-x min-h-screen max-w-6xl py-8 sm:py-12">
    <Link href="/konto/business-center" className="text-sm font-bold text-blue-700 hover:underline">Business Center</Link>
    <h1 className="mt-3 text-3xl font-black">Preisverwaltung</h1>
    <p className="mt-2 text-sm text-slate-600">Preise in ganzen Euro bearbeiten. Änderungen gelten für neue Auswahlen im Konfigurator, den Warenkorb und die Fahrzeug-Preislisten. Separate Markenkataloge werden unabhängig geführt. Gleiche Codierungen mit demselben Standardpreis werden gemeinsam aktualisiert; unterschiedliche Preisvarianten bleiben getrennt. Bestehende Angebote, PDF-Shop und technische Voraussetzungen bleiben unverändert.</p>
    {!records&&<p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 font-bold text-red-900">Preisdatenbank nicht erreichbar. Speichern ist deaktiviert; die Standardpreise sind nur zur Orientierung sichtbar.</p>}
    <AdminPriceList initialRows={rows} editable={production&&records!==null}/>
  </main>;
}

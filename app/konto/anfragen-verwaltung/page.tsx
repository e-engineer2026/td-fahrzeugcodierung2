import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isGuideAdmin } from "../../lib/guideAdmin";
import CustomerRequestsPanel from "../../components/CustomerRequestsPanel";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Anfragen- und Angebotsverwaltung",robots:{index:false,follow:false,noarchive:true}};
export default async function RequestsAdmin(){if(!(await isGuideAdmin()))notFound();return <main className="container-x min-h-screen max-w-6xl py-10"><Link href="/konto/business-center" className="font-bold text-blue-700">TD Business Center</Link><h1 className="mt-4 text-3xl font-black">Anfragen & Angebote verwalten</h1><CustomerRequestsPanel admin/></main>;}

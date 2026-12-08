import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import CustomerRequestsPanel from "../../components/CustomerRequestsPanel";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Meine Anfragen & Angebote",robots:{index:false,follow:false,noarchive:true}};
export default async function RequestsPage(){const {userId}=await auth();if(!userId)redirect("/sign-in?redirect_url=%2Fkonto%2Fanfragen");return <main className="container-x min-h-screen max-w-5xl py-10"><Link href="/konto" className="font-bold text-blue-700">Mein Konto</Link><h1 className="mt-4 text-3xl font-black">Meine Anfragen & Angebote</h1><CustomerRequestsPanel/></main>;}

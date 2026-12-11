import type {Metadata} from "next";
import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {isGuideAdmin} from "../../lib/guideAdmin";
import {businessRating,ratingDatabase} from "../../lib/businessRating";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Google-Bewertung verwalten",robots:{index:false,follow:false,noarchive:true}};
async function save(form:FormData){
 "use server";
 if(!(await isGuideAdmin()))notFound();
 const rating=Number(String(form.get("rating")??"").replace(",",".")),count=Number(form.get("count")),date=String(form.get("checkedAt")??"");
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin"}).format(new Date());
 const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&date<=today;
 if(process.env.VERCEL_ENV!=="production"||!Number.isFinite(rating)||rating<1||rating>5||Math.abs(rating*10-Math.round(rating*10))>0.00001||!Number.isInteger(count)||count<1||count>1000000||!validDate||form.get("verified")!=="on")redirect("/konto/bewertung?error=1");
 try{const sql=await ratingDatabase();await sql`INSERT INTO td_business_rating(id,rating,review_count,checked_at) VALUES('google',${rating},${count},${date}::date) ON CONFLICT(id) DO UPDATE SET rating=EXCLUDED.rating,review_count=EXCLUDED.review_count,checked_at=EXCLUDED.checked_at`;}catch{redirect("/konto/bewertung?error=1")}
 redirect("/konto/bewertung?saved=1");
}
export default async function RatingAdmin({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
 if(!(await isGuideAdmin()))notFound();
 const [value,params]=await Promise.all([businessRating(),searchParams]);
 const age=Math.floor((Date.now()-Date.parse(value.checkedAt))/86400000);
 return <main className="container-x max-w-2xl py-10"><Link href="/konto/business-center" className="font-bold text-blue-700">← Business Center</Link><h1 className="mt-4 text-3xl font-black">Google-Bewertung</h1><p className="mt-2">Letzter hinterlegter Stand: {value.rating.toFixed(1)} · {value.count} Rezensionen · {value.checkedAt}</p>{age>=7&&<p className="mt-2 font-semibold text-amber-800">Bewertung erneut im Google-Unternehmensprofil prüfen.</p>}<a href="https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU" target="_blank" rel="noreferrer" className="mt-3 inline-block font-bold text-blue-700 underline">Google-Profil öffnen</a>{params.saved&&<p role="status">Bewertung gespeichert.</p>}{params.error&&<p role="alert">Speichern nicht möglich. Eingaben oder Produktionsumgebung prüfen.</p>}<form action={save} className="mt-5 grid gap-3 rounded-xl border bg-white p-4"><label>Bewertung<input className="mt-1 block w-full rounded border p-2" name="rating" type="number" step="0.1" min="1" max="5" defaultValue={value.rating} required/></label><label>Anzahl Rezensionen<input className="mt-1 block w-full rounded border p-2" name="count" type="number" min="1" step="1" defaultValue={value.count} required/></label><label>Geprüft am<input className="mt-1 block w-full rounded border p-2" name="checkedAt" type="date" defaultValue={value.checkedAt} required/></label><label className="flex items-start gap-2"><input name="verified" type="checkbox" required/>Ich habe die Werte im Google-Unternehmensprofil geprüft.</label><button className="rounded-lg bg-blue-700 p-3 font-bold text-white" disabled={process.env.VERCEL_ENV!=="production"}>Aktualisieren</button></form><p className="mt-3 text-sm text-slate-600">Die Website lädt den hinterlegten Wert automatisch; dies ist keine direkte Google-API-Synchronisierung.</p></main>
}

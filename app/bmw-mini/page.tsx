import {series,items} from "../lib/bmwModels";
import {readLivePrices} from "../lib/livePriceDb";
import {brandPriceKey,livePrice} from "../lib/livePriceKeys";
export const dynamic="force-dynamic";
export const metadata={title:"BMW & MINI in Leipzig – Modellübersicht",description:"Baureihe und Generation finden, Funktionen mit Preisen vergleichen und Diagnose in Leipzig-Süd anfragen.",alternates:{canonical:"/bmw-mini"},openGraph:{title:"BMW & MINI Modellübersicht",url:"/bmw-mini"}};
export default async function Models(){
 const prices=await readLivePrices().catch(()=>null);
 const diagnostic=items.find(entry=>entry[1]==="Fahrzeugdiagnose mit Auswertung");
 const diagnosisPrice=prices&&diagnostic?livePrice(prices,brandPriceKey("BMW / MINI",diagnostic[1],diagnostic[2],diagnostic[4]),diagnostic[2]):null;
 return <main className="mx-auto max-w-4xl px-4 py-10 pb-32">
 <a href="/" className="underline">← Alle Marken</a>
 <h1 className="mt-6 text-3xl font-bold">BMW & MINI Codierung in Leipzig</h1>
 <p className="my-4">Wähle deine Baureihe für die Funktionsliste mit Preisen. Bei überlappenden Baujahren entscheidet die tatsächlich verbaute Generation.</p>
 <a href="/bmw-mini.html#vehicle" className="inline-block rounded-xl bg-blue-700 px-5 py-3 text-white">Direkt zum Konfigurator</a>
 {["BMW","MINI"].map(brand=><section key={brand}><h2 className="my-5 text-2xl font-bold">{brand}</h2>
 <div className="grid gap-3 sm:grid-cols-2">{series.filter(s=>s.rows[0].brand===brand).map(s=><a key={s.slug} className="rounded-xl border border-slate-400/40 p-4 hover:underline" href={s.href}><strong>{s.title} →</strong><small className="mt-1 block">{[...new Set(s.rows.map(p=>p.gen))].join(" · ")}</small></a>)}</div></section>)}
 <h2 className="mt-8 text-xl font-bold">BMW Diagnose oder CarPlay?</h2>
 <p className="my-3">Die Fahrzeugdiagnose mit Auswertung {diagnosisPrice===null?"ist auf Anfrage verfügbar.":"kostet "+diagnosisPrice+" €."} Für eine CarPlay-Anfrage gib bitte Baureihe, Baujahr und Infotainmentsystem an. Eine Aktivierung ist damit noch nicht zugesagt.</p>
 <a className="underline" href="https://wa.me/4915563047044?text=Frage%20zu%20BMW%20CarPlay">CarPlay prüfen lassen</a>
 </main>
}
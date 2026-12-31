import {notFound} from "next/navigation";
import {series,items} from "../../lib/bmwModels";
import {readLivePrices} from "../../lib/livePriceDb";
import {brandPriceKey,livePrice} from "../../lib/livePriceKeys";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return series.map(({slug})=>({slug}))}
async function resolve({params}:Props){
  const {slug}=await params;
  return series.find(s=>s.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
  const s=await resolve(props);
  const generations=[...new Set(s.rows.map(p=>p.gen))].join(", ");
  return {title:{absolute:s.title+" Codierung & Diagnose Leipzig | TD"},description:s.title+" in Leipzig-Süd · "+generations+". Funktionen und Einzelpreise nach Generation vergleichen und Termin anfragen.",alternates:{canonical:s.href},openGraph:{title:s.title+" in Leipzig",url:s.href}};
}
export default async function Page(props:Props){
  const s=await resolve(props);
  const prices=await readLivePrices().catch(()=>null);
  return <main className="mx-auto max-w-3xl px-4 py-10 pb-32">
    <a className="underline" href="/bmw-mini">← BMW & MINI in Leipzig</a>
    <h1 className="mt-6 text-3xl font-bold">{s.title} – Codierung und Diagnose</h1>
    <p className="my-4">Vergleiche die Generationen und wähle anschließend dein Baujahr. Welche Funktionen möglich sind, hängt von Ausstattung und Softwarestand ab. Alle Preise sind Einzelpreise vor Rabatt.</p>
    {s.rows.map(p=>{
      const query=new URLSearchParams({brand:p.brand,series:p.series,gen:p.gen,from:String(p.from)});
      return <section key={query.toString()} className="my-5 rounded-2xl border border-slate-400/40 p-5">
        <h2 className="text-xl font-bold">{p.gen} · {p.until?p.from+"–"+p.until:"ab "+p.from}</h2>
        <a className="my-4 inline-block rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white" href={"/bmw-mini.html?"+query+"#vehicle"}>Baujahr wählen & Termin anfragen</a>
        <ul className="divide-y divide-slate-400/30">{p.options.map(id=>{
          const [,name,base,description,group]=items[id];
          const price=prices?livePrice(prices,brandPriceKey("BMW / MINI",name,base,group),base):null;
          return <li key={id} className="py-3"><div className="flex justify-between gap-3"><strong>{name}</strong><span className="whitespace-nowrap">{price===null?"Preis aktuell nicht verfügbar":price+" €"}</span></div>
          <p className="mt-1 text-sm">{description} {p.check?.includes(id)||p.series==="i3"&&id===87?"Verfügbarkeit vorab anfragen.":""}</p></li>
        })}</ul>
      </section>
    })}
    <a className="underline" href="/anfahrt">Anfahrt und Parkplatz in Leipzig-Süd</a>
  </main>
}
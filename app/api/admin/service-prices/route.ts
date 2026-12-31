import { isGuideAdmin } from "../../../lib/guideAdmin";
import { sameOrigin, privateHeaders } from "../../../lib/customerRequests";
import { adminPriceCatalog } from "../../../lib/livePriceCatalog";
import { validPrice } from "../../../lib/livePriceKeys";
import { saveLivePrice } from "../../../lib/livePriceDb";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
export async function POST(request:Request) {
  const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:privateHeaders});
  if (!sameOrigin(request) || process.env.VERCEL_ENV !== "production" || !(await isGuideAdmin())) return reply({error:"Kein Zugriff."},403);
  let body: {key?:unknown;price?:unknown;version?:unknown;reset?:unknown};
  try {
    if (Number(request.headers.get("content-length")||0)>4096) return reply({error:"Ungültige Eingabe."},400);
    const raw=await request.text();
    if(raw.length>4096) return reply({error:"Ungültige Eingabe."},400);
    body=JSON.parse(raw);
    if(!body || typeof body!=="object") return reply({error:"Ungültige Eingabe."},400);
  } catch { return reply({error:"Ungültige Eingabe."},400); }
  if(typeof body.key!=="string"||body.key.length>500||typeof body.version!=="number"||!Number.isSafeInteger(body.version)||body.version<0) return reply({error:"Ungültige Eingabe."},400);
  try {
    const row=adminPriceCatalog().find(entry=>entry.key===body.key);
    if(!row) return reply({error:"Leistung nicht im aktuellen Katalog gefunden."},404);
    const price=body.reset===true?row.base:body.price;
    if(!validPrice(price))return reply({error:"Bitte einen ganzen Eurobetrag zwischen 1 und 9.999 eingeben."},400);
    const saved=await saveLivePrice(row.key,price,body.version);
    if(!saved)return reply({error:"Preis wurde inzwischen geändert. Bitte Liste neu laden."},409);
    return reply(saved);
  } catch { return reply({error:"Der Preis konnte nicht gespeichert werden. Bitte erneut versuchen."},503); }
}

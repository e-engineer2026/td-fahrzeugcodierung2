export const requestStatuses = ["neu", "rueckfrage", "angebot", "termin", "abgeschlossen"] as const;
export const statusLabels = {neu:"Neu",rueckfrage:"Rückfrage",angebot:"Angebot",termin:"Termin",abgeschlossen:"Abgeschlossen"};
export const feasibilityLabels = {offen:"Noch nicht geprüft",machbar:"Persönlich geprüft: machbar",nicht_machbar:"Nicht umsetzbar"};
export const paymentLabels = {offen:"Offen",angezahlt:"Anzahlung manuell bestätigt",bezahlt:"Zahlung manuell bestätigt"};
export type RequestStatus = typeof requestStatuses[number];
export type RequestDraft = {name:string;email:string;phone:string;vehicle:string;year:string;mode:"onsite"|"remote";services:string[];message:string;estimateCents:number|null;consent:true;idempotencyKey:string};
export type CustomerRequest = {
  id:string;reference:string;name:string;email:string;phone:string;vehicle:string;year:string;
  mode:"onsite"|"remote";services:string[];message:string;estimate_cents:number|null;
  status:RequestStatus;feasibility:keyof typeof feasibilityLabels;payment_status:keyof typeof paymentLabels;
  offer_cents:number|null;offer_lines:string;customer_note:string;internal_note?:string;
  appointment_at:string|null;customer_reply:string;version:number;created_at:string;updated_at:string;
};
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function textField(value:unknown,max:number) {return typeof value === "string" ? value.trim().slice(0,max) : "";}
export function parseRequest(value:unknown):RequestDraft {
  if (!value || typeof value!=="object") throw new Error("Ungültige Anfrage.");
  const b=value as Record<string,unknown>;
  const name=textField(b.name,120),email=textField(b.email,254),phone=textField(b.phone,60);
  const vehicle=textField(b.vehicle,160),year=textField(b.year,4),message=textField(b.message,3000);
  const services=Array.isArray(b.services)?[...new Set(b.services.filter((v):v is string=>typeof v==="string").map(v=>v.trim().slice(0,240)).filter(Boolean))].slice(0,60):[];
  if (!name || !vehicle || (!services.length&&!message) || (!email&&!phone) || b.consent!==true) throw new Error("Bitte Name, Fahrzeug, gewünschte Leistung, Kontakt und Datenschutzhinweis ergänzen.");
  if (email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Bitte eine gültige E-Mail-Adresse eingeben.");
  if (year&&(!/^\d{4}$/.test(year)||Number(year)<1980||Number(year)>new Date().getFullYear()+1)) throw new Error("Bitte das Baujahr prüfen.");
  const idempotencyKey=textField(b.idempotencyKey,36);
  if(!uuidPattern.test(idempotencyKey))throw new Error("Bitte die Seite neu laden.");
  const estimateCents=typeof b.estimateCents==="number"&&Number.isSafeInteger(b.estimateCents)&&b.estimateCents>=0&&b.estimateCents<=10000000?b.estimateCents:null;
  return {name,email,phone,vehicle,year,services,message,mode:b.mode==="remote"?"remote":"onsite",estimateCents,consent:true,idempotencyKey};
}
export function parseAdminUpdate(value:unknown) {
  const b=(value&&typeof value==="object"?value:{}) as Record<string,unknown>;
  const status=textField(b.status,30) as RequestStatus;
  const feasibility=textField(b.feasibility,30) as keyof typeof feasibilityLabels;
  const paymentStatus=textField(b.paymentStatus,20) as keyof typeof paymentLabels;
  if(!requestStatuses.includes(status)||!Object.hasOwn(feasibilityLabels,feasibility)||!Object.hasOwn(paymentLabels,paymentStatus)||!Number.isSafeInteger(b.version)||Number(b.version)<1)throw new Error("Ungültiger Status oder Version.");
  const offerCents=b.offerCents===null?null:Number(b.offerCents);
  if(offerCents!==null&&(!Number.isSafeInteger(offerCents)||offerCents<=0||offerCents>10000000))throw new Error("Angebotsbetrag muss zwischen 0,01 € und 100.000 € liegen.");
  const offerLines=textField(b.offerLines,6000),customerNote=textField(b.customerNote,3000),internalNote=textField(b.internalNote,6000);
  const raw=textField(b.appointmentAt,40);
  if(raw&&(!/(Z|[+-]\d\d:\d\d)$/.test(raw)||!Number.isFinite(Date.parse(raw))))throw new Error("Ungültiger Termin.");
  const appointmentAt=raw?new Date(raw).toISOString():null;
  if(["angebot","termin","abgeschlossen"].includes(status)&&(feasibility!=="machbar"||offerCents===null||!offerLines))throw new Error("Bitte zuerst Machbarkeit persönlich bestätigen, Leistungen und Angebotsbetrag ergänzen.");
  if(status==="termin"&&!appointmentAt)throw new Error("Bitte einen persönlich abgestimmten Termin eintragen.");
  return {status,feasibility,paymentStatus,offerCents,offerLines,customerNote,internalNote,appointmentAt,version:Number(b.version)};
}
export function customerProjection(row:Record<string,unknown>):CustomerRequest {
  // Explicit allowlist: never spread database rows into customer responses.
  return {id:String(row.id),reference:String(row.reference),name:String(row.name),email:String(row.email),phone:String(row.phone),vehicle:String(row.vehicle),year:String(row.year),mode:row.mode==="remote"?"remote":"onsite",services:Array.isArray(row.services)?row.services as string[]:[],message:String(row.message),estimate_cents:row.estimate_cents===null?null:Number(row.estimate_cents),status:row.status as RequestStatus,feasibility:row.feasibility as CustomerRequest["feasibility"],payment_status:row.payment_status as CustomerRequest["payment_status"],offer_cents:row.offer_cents===null?null:Number(row.offer_cents),offer_lines:String(row.offer_lines),customer_note:String(row.customer_note),appointment_at:row.appointment_at?new Date(String(row.appointment_at)).toISOString():null,customer_reply:String(row.customer_reply),version:Number(row.version),created_at:new Date(String(row.created_at)).toISOString(),updated_at:new Date(String(row.updated_at)).toISOString()};
}
export function canShareOffer(row:Pick<CustomerRequest,"status"|"feasibility"|"offer_cents"|"offer_lines">) {
  return ["angebot","termin","abgeschlossen"].includes(row.status)&&row.feasibility==="machbar"&&row.offer_cents!==null&&row.offer_cents>0&&Boolean(row.offer_lines);
}
export const money=(cents:number)=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(cents/100);
export function escapeHtml(value:unknown){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));}
export function publicOfferHtml(row:Record<string,unknown>) {
  // No contact details, private messages, internal notes, payment details or account IDs.
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Angebotsübersicht · TD Fahrzeugcodierung</title><style>body{font:18px/1.6 system-ui;margin:0;background:#f1f5f9;color:#0f172a}main{max-width:760px;margin:40px auto;padding:28px;background:white;border-radius:20px}h1{font-size:30px}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}.price{font-size:30px;font-weight:800;color:#1d4ed8}a{color:#1d4ed8}@media print{body{background:white}main{margin:0}}</style><main><p>TD Fahrzeugcodierung · Leipzig-Süd & Remote</p><h1>Angebotsübersicht</h1><p>${escapeHtml(row.vehicle)} · ${escapeHtml(row.year)} · ${row.mode==="remote"?"Remote":"Vor Ort in Leipzig-Süd"}</p><pre>${escapeHtml(row.offer_lines)}</pre><p class="price">Gesamtbetrag: ${money(Number(row.offer_cents))}</p><p>Unverbindliche Übersicht, Version ${Number(row.version)}. Kein Auftrag und keine Terminbuchung durch Aufruf dieses Links. Durchführung und Termin werden persönlich vereinbart. Keine Hardware und kein Einbau, sofern nicht ausdrücklich im Leistungsumfang enthalten.</p><p>Link gültig bis ${escapeHtml(new Date(String(row.expires_at)).toLocaleDateString("de-DE",{timeZone:"Europe/Berlin"}))}. Änderungen am Vorgang können diesen Link ungültig machen.</p><p>Du kannst diese Seite über die Druckfunktion deines Browsers als PDF speichern.</p><a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a></main></html>`;
}

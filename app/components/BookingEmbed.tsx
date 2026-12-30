"use client";

import { useEffect, useRef, useState } from "react";
import {useReferral,record} from "./Referral";
import { CalendarDays } from "lucide-react";
import { trackAnalytics } from "../lib/analytics";

type CalCall = ((...args: unknown[]) => void) & { q: unknown[][] };
type CalRoot = CalCall & { ns: Record<string, CalCall>; loaded: boolean };
let nextInstance = 0;

// The Cal.com inline embed queue is initialized only following a booking click.
function getCal(): CalRoot {
  const w = window as Window & { Cal?: CalRoot };
  if (w.Cal) return w.Cal;
  const cal = ((...args: unknown[]) => {
    if (!cal.loaded) {
      cal.loaded = true;
      const script = document.createElement("script");
      script.src = "https://app.cal.com/embed/embed.js";
      script.async = true;
      document.head.appendChild(script);
    }
    if (args[0] === "init" && typeof args[1] === "string") {
      const namespace = args[1];
      if (!cal.ns[namespace]) {
        const api: CalCall = Object.assign((...commands: unknown[]) => { api.q.push(commands); }, { q: [] as unknown[][] });
        cal.ns[namespace] = api;
      }
      cal.ns[namespace].q.push(args);
      cal.q.push(["initNamespace", namespace]);
    } else cal.q.push(args);
  }) as CalRoot;
  cal.q = [];
  cal.ns = {};
  cal.loaded = false;
  w.Cal = cal;
  return cal;
}

type Props = {
  url: string;
  mode: "onsite" | "remote";
  service: string;
  totalLabel?: string;
  prepayment?: React.ReactNode;
  onBook?: () => void;
};

function InlineCalendar({ url, mode, service, prepayment, onClose }: Omit<Props, "onBook"> & { onClose: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [external, setExternal] = useState(false);
  const [calPayment, setCalPayment] = useState(false);
  const [refError,refMessage]=useState("");
  const [externalSent,setExternalSent]=useState(false)
  const completed = useRef(false);
  const externalUrl = new URL(url);
  externalUrl.searchParams.set("metadata[td_source]", "website");
  externalUrl.searchParams.set("metadata[td_service]", service);
  const [status, setStatus] = useState<"loading" | "ready" | "failed" | "success">("loading");
  useEffect(() => {
    const wrapper = container.current;
    if (!wrapper) return;
    const target = document.createElement("div");
    wrapper.appendChild(target);
    let active = true;
    const bookingUrl = new URL(url);
    const namespace = "td-booking-" + (++nextInstance);
    const reported = new Set<string>();
    const reportCalendar = (outcome: "ready" | "failed", reason?: string) => {
      if (!active || completed.current || reported.has(outcome)) return;
      reported.add(outcome);
      trackAnalytics("booking_calendar_" + outcome, { booking_mode: mode, service, ...(reason ? { reason } : {}) });
      setStatus(outcome);
    };
    const timeout = window.setTimeout(() => {
      if (!reported.has("ready")) reportCalendar("failed", "timeout");
    }, 15000);
    try {
      const cal = getCal();
      cal("init", namespace, { origin: "https://cal.com" });
      const api = cal.ns[namespace];
      api("on", { action: "linkReady", callback: () => { window.clearTimeout(timeout); reportCalendar("ready"); } });
      api("on", { action: "linkFailed", callback: () => { window.clearTimeout(timeout); reportCalendar("failed", "embed"); } });
      api("on", { action: "bookingSuccessfulV2", callback: (event: CustomEvent) => {
        if (!active || completed.current) return;
        completed.current = true;
        const code=bookingUrl.searchParams.get("metadata[td_partner]");
        if(code){
          const data=event.detail?.data||{};
          const booking=String(data.uid||data.booking?.uid||data.bookingId||"").slice(0,120)
          const details={action:'calendar',id:bookingUrl.searchParams.get('metadata[td_attempt]')!,booking,code,visit:bookingUrl.searchParams.get('metadata[td_visit]')||'',vehicle:(bookingUrl.searchParams.get('fahrzeug')||service).slice(0,150),work:(bookingUrl.searchParams.get('codierungen')||mode).slice(0,690)}
          record(details).catch(()=>record(details)).catch(()=>refMessage('Termin übermittelt. Bitte TD den Empfehlungscode '+code+' separat mitteilen.'))
        }
        setCalPayment(event.detail?.data?.paymentRequired === true);
        setStatus("success");
        const paymentRequired = event.detail?.data?.paymentRequired === true;
        trackAnalytics("booking_success", { booking_mode: mode, service, payment_required: paymentRequired });
      } });
      api("inline", {
        elementOrSelector: target,
        calLink: bookingUrl.pathname.replace(/^\//, ""),
        config: { ...Object.fromEntries(bookingUrl.searchParams), layout: "month_view", theme: "light", "metadata[td_source]": "website", "metadata[td_service]": service },
      });
    } catch { window.clearTimeout(timeout); reportCalendar("failed", "initialization"); }
    return () => { active = false; window.clearTimeout(timeout); target.remove(); };
  }, [url, mode, service]);

  return <section data-booking-calendar="" tabIndex={-1} className="mt-4 scroll-mt-36 rounded-xl border border-blue-200 bg-white p-3 sm:p-4" aria-label="Online-Terminbuchung">
    {refError&&<p role="alert">{refError}</p>}
    <div className="flex items-center justify-between gap-3"><h3 className="font-bold text-slate-900">Wunschtermin wählen</h3><button type="button" className="text-sm font-bold text-blue-700 underline" onClick={() => { if (!completed.current) trackAnalytics("booking_closed", { booking_mode: mode, service, calendar_status: status }); onClose(); }}>Schließen</button></div>
    {status === "loading" && <p role="status" className="mt-3 text-sm text-slate-600">Kalender wird geladen …</p>}
    {status === "failed" && <p role="alert" className="mt-3 text-sm text-slate-700">Kalender konnte nicht geladen werden. Nutze den alternativen Buchungslink unten.</p>}
    {status === "success" && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-900">Terminanfrage übermittelt. Bitte beachte die Bestätigung von Cal.com bzw. TD Fahrzeugcodierung.</p>}
    {prepayment && !calPayment && (status === "success" || external) && <div>{external && status !== "success" ? <details><summary className="cursor-pointer font-bold">Termin bei Cal.com gebucht? Weiter zur Vorauszahlung</summary>{prepayment}</details> : prepayment}</div>}
    <div ref={container} className="mt-2 w-full min-w-0 overflow-x-auto" />
    {external && status!=="success"&&externalUrl.searchParams.has("metadata[td_partner]")&&<div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-900">
    {externalSent?"Vermittlung zur Prüfung übermittelt.":<><p>Wenn du den Termin im externen Fenster angefragt hast, bestätige hier deine Empfehlung.</p><button type="button" className="font-bold underline" onClick={async()=>{
       const id=externalUrl.searchParams.get("metadata[td_attempt]")!
       try{await record({action:"calendar",code:externalUrl.searchParams.get("metadata[td_partner]")!,visit:externalUrl.searchParams.get("metadata[td_visit]")||"",id,vehicle:(externalUrl.searchParams.get("fahrzeug")||service).slice(0,150),work:"Extern angefragt · "+(externalUrl.searchParams.get("codierungen")||mode).slice(0,650)});setExternalSent(true);refMessage("")}
       catch{refMessage("Bitte TD den Empfehlungscode separat mitteilen.")}
    }}>Termin extern angefragt · Empfehlung zuordnen</button></>}
    </div>}
    {status !== "success" && <a href={externalUrl.toString()} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-semibold text-blue-700 underline" data-booking-fallback="true" onClick={() => { setExternal(true); trackAnalytics("booking_external_fallback", { booking_mode: mode, service }); }}>Alternativ: Buchung bei Cal.com öffnen</a>}
  </section>;
}

export default function BookingEmbed({ url, mode, service, onBook, prepayment, totalLabel }: Props) {
  const [choice, setChoice] = useState<"onsite" | "advance" | null>(null);
  const {entry,field}=useReferral()
  const [pending,setPending]=useState(false),[error,setError]=useState("")
  const [referral,setReferral]=useState({code:"",visit:"",attempt:""})
  const calendarUrl = new URL(url, "https://cal.com");
  if(referral.code){
    calendarUrl.searchParams.set("metadata[td_partner]",referral.code)
    calendarUrl.searchParams.set("metadata[td_attempt]",referral.attempt)
    calendarUrl.searchParams.set("metadata[td_visit]",referral.visit)
  }
  const onsiteBooking = service === "configurator" && mode === "onsite";
  if (onsiteBooking && choice) {
    calendarUrl.searchParams.set("metadata[td_payment]", choice);
    calendarUrl.searchParams.set("zahlung", choice === "onsite" ? "Zahlung vor Ort: Bar oder PayPal" : prepayment ? "Onlinezahlung per PayPal" : "PayPal nach technischer Freigabe und Preisbestätigung");
  }
  const button = (kind: "onsite" | "advance", label: string, subtitle?: string) => (
    <button type="button" data-booking-trigger="" data-payment-kind={kind} aria-expanded={choice === kind}
      className="scroll-mt-36 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16365c] px-3 py-3 text-center font-bold text-white transition hover:bg-blue-900"
      style={kind === "advance" ? {backgroundColor:"#0756b5"} : undefined}
      disabled={pending} onClick={async () => {
        if (choice === kind||pending) return;
        setError("")
        if(entry.code&&entry.until<=Date.now()){setError("Zuordnung abgelaufen. Bitte Code erneut eingeben.");return}
        if(entry.code){
          setPending(true)
          try{await record({action:"check",code:entry.code})}
          catch{setError("Empfehlungscode prüfen oder die Zuordnung entfernen.");return}
          finally{setPending(false)}
        }
        setReferral({code:entry.code,visit:entry.visit,attempt:entry.code?crypto.randomUUID():""})
        trackAnalytics("booking_start", { booking_mode: mode, service });
        onBook?.();
        setChoice(kind);
      }}><CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true"/><span>{label}{subtitle && <span className="block text-sm font-medium leading-5">{subtitle}</span>}{totalLabel && <strong className="block text-lg leading-6 tabular-nums">{totalLabel}</strong>}</span></button>
  );
  return <div className="mt-4 grid min-w-0 gap-3">
    {!choice&&!pending&&field}
    {error&&<p role="alert" className="text-red-700">{error}</p>}
    {pending&&<p>Code wird geprüft …</p>}
    {choice&&referral.code&&<p>Empfehlung TD-{referral.code.toUpperCase()} · Zum Ändern den Kalender schließen.</p>}
    {onsiteBooking ? button("onsite", "Onlinebuchung", "Zahlung vor Ort: Bar oder PayPal") : button("onsite", mode === "remote" ? "Remote-Termin anfragen" : "Termin buchen – Zahlung vor Ort")}
    {onsiteBooking && button("advance", "Onlinebuchung mit Zahlung", prepayment ? "PayPal" : "PayPal nach Preisbestätigung")}
    {choice && <InlineCalendar key={calendarUrl.href} url={calendarUrl.href} mode={mode} service={service} prepayment={choice === "advance" ? prepayment : undefined} onClose={() => setChoice(null)}/>}
  </div>;
}

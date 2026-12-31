"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ChevronRight, MapPin, MessageCircle, Phone, PackageCheck, Stethoscope, Wrench, X } from "lucide-react";
import { growthServices } from "../lib/growthServices";
import { useLivePrices } from "../lib/useLivePrices";
import { pricePackages } from "../lib/livePriceKeys";
import Link from "next/link";

import { openSelectedBooking } from "../lib/bookingShortcut";
import { trackAnalytics } from "../lib/analytics";

function track(channel: string) { trackAnalytics("contact_clicked", { channel }); }

export default function MobileContactBar() {
  const priceState=useLivePrices();
  const prices=priceState.prices?pricePackages(growthServices,priceState.prices):[];
  const inspectionPrice=prices.find(s=>s.slug==="gebrauchtwagen-kaufpruefung-leipzig")?.price;
  const diagnosisPrice=prices.find(s=>s.slug==="fahrzeugdiagnose-leipzig")?.price;
  const bookingDialog = useRef<HTMLDialogElement>(null);
  const [directService, setDirectService] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  const [hasPackageSelection,setHasPackageSelection]=useState(false);
  const [hasRetrofitSelection, setHasRetrofitSelection] = useState(false);
  const [selectionCount, setSelectionCount] = useState(0);
  const [tierHint,setTierHint]=useState("");
  const [progress,setProgress]=useState(0);
  const [summaryPrice, setSummaryPrice] = useState("");
  const [calendarUrl, setCalendarUrl] = useState("/#fahrzeugauswahl");
  const [whatsappUrl, setWhatsappUrl] = useState("https://wa.me/4915563047044");

  useEffect(() => {
    const update = () => {
      const configurator = document.querySelector<HTMLElement>("#konfigurator");

      const count = Number(configurator?.dataset.selectionCount ?? 0);
      const calUrl = configurator?.dataset.calUrl;
      const selected = count > 0;

      setDirectService(Boolean(document.querySelector("#direktbuchung [data-booking-trigger]")));
      setHasSelection(selected);
      setSelectionCount(count);

      const amount=Number(configurator?.dataset.progress||0),goal=Number(configurator?.dataset.nextTier||0);
      setTierHint(!amount?"":goal?"Noch "+configurator?.dataset.nextDifference+" € bis "+(goal/10+5)+" % Rabatt":"25 % Rabatt erreicht");
      setProgress(Math.min(100,amount*100/(goal||200)));
      setSummaryPrice(selected ? `Rabatt: −${configurator?.dataset.discount || "0,00"} € · Gesamt: ${configurator?.dataset.total || "0,00"} €` : "");
      setCalendarUrl(selected && calUrl ? "#termin-zahlung" : "/#buchen");


      if (selected && configurator) {
        const codings = JSON.parse(configurator.dataset.codings || "[]") as string[];
        setHasRetrofitSelection(Boolean(calUrl) && codings.some(name => name.startsWith("Nachrüstung: ")));
        setHasPackageSelection(Boolean(calUrl)&&codings.some(name=>name.startsWith("Pauschalleistung: ")));
        const vehicle = configurator.dataset.vehicle || "Fahrzeug";
        const subtotal = configurator.dataset.subtotal ?? "0,00";
        const discount = configurator.dataset.discount ?? "0,00";
        const total = configurator.dataset.total ?? "0,00";
        const lines = [
          "Hallo, ich möchte folgende Leistungen anfragen:",
          "",
          `Terminart: ${configurator.dataset.bookingMode === "remote" ? "Remote-Codierung" : "Vor Ort in Leipzig-Süd"}`,
          `Fahrzeug: ${vehicle}`,
          "Leistungen:",
          ...codings.map((coding) => `• ${coding}`),
          "",
          `Normalpreis: ${subtotal} €`,
          `Rabatt: -${discount} €`,
          ...(Number((configurator.dataset.sfdFee || "0").replace(",", ".")) > 0 ? [`Im Normalpreis enthalten: SFD1-Freischaltung ${configurator.dataset.sfdFee} € (Aktionsrabatt berücksichtigt).`] : []),
          `${configurator.dataset.hasRetrofits==="true"?"Richtpreis":configurator.dataset.retrofitReview==="true"?"Angebot:":"Mein Preis:"} ${total} €`,
          "",
          "Bitte kurz Machbarkeit und Termin bestätigen.",
        ];
        setWhatsappUrl(`https://wa.me/4915563047044?text=${encodeURIComponent(lines.join("\n"))}`);
      } else {
        setHasRetrofitSelection(false);
        setHasPackageSelection(false);
        setWhatsappUrl("https://wa.me/4915563047044");
      }
    };

    update();

    let pendingFrame: number | null = null;
    const scheduleUpdate = () => {
      if (pendingFrame !== null) return;
      pendingFrame = window.requestAnimationFrame(() => { pendingFrame = null; update(); });
    };
    const observer = new MutationObserver(scheduleUpdate);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-selection-count",
        "data-retrofit-review",
        "data-has-retrofits",
        "data-codings",
        "data-cal-url",
        "data-vehicle",
        "data-contact-vehicle",
        "data-contact-year",
        "data-subtotal",
        "data-discount",
        "data-total",
        "data-booking-mode",
        "data-sfd-fee",
        "data-discount-rate",
        "data-next-tier",
        "data-next-difference",
      ],
    });
    document.addEventListener("change", scheduleUpdate);

    return () => {
      observer.disconnect();
      if (pendingFrame !== null) window.cancelAnimationFrame(pendingFrame);
      document.removeEventListener("change", scheduleUpdate);
    };
  }, []);

  return (
    <>
      {hasSelection && <div className="td-booking-dock hidden" aria-label="Buchungsübersicht" role="region">
        <div className="td-bar-track" title={tierHint}><i style={{width:progress+"%"}}/></div>        <a href="#warenkorb">{selectionCount} {selectionCount===1?"Leistung":"Leistungen"} · Warenkorb →</a>
        <strong key={summaryPrice} aria-live="polite">{summaryPrice.replace(/^.*Gesamt: /, "")}</strong>
        <a href="#termin-zahlung" onClick={event=>{
          const picker=document.getElementById("terminart");
          if(picker){event.preventDefault();picker.focus({preventScroll:true});picker.scrollIntoView({block:"center"});}
        }}>Zur Buchung <ChevronRight size={16} aria-hidden="true"/></a>
      </div>}
      <div className="td-glass-bar fixed inset-x-0 bottom-0 z-[70] max-w-full border-t border-slate-200 bg-white/95 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur md:hidden">
        {hasSelection && tierHint && <div className="td-meter mobile-meter"><i style={{width:progress+"%"}} /></div>}
        {hasSelection && <a href="#warenkorb" className="td-mobile-sum mx-auto mb-1 flex max-w-lg items-center justify-between gap-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-slate-800" aria-live="polite"><span className="min-w-0 break-words"><b>{selectionCount} {selectionCount === 1 ? "Leistung" : "Leistungen"}</b> · <strong key={summaryPrice} className="text-base tabular-nums">{summaryPrice.replace(/^.*Gesamt: /, "")}</strong>{tierHint&&<small className="block">{tierHint}</small>}</span><span className="shrink-0 max-w-[48%] text-right font-bold text-blue-700">Warenkorb →</span></a>}
        <div className="mx-auto grid max-w-lg td-compact-links grid-cols-4 gap-1.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => track(hasSelection ? "mobile_whatsapp_selection" : "mobile_whatsapp")}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-700 px-1 text-[11px] leading-tight font-bold text-center text-white"
          >
            <MessageCircle className="h-4 w-4" /> {hasSelection ? "Auswahl senden" : "WhatsApp"}
          </a>
          <a
            href="tel:+4915563047044"
            onClick={() => track("mobile_phone")}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-900 px-1 text-[11px] leading-tight font-bold text-center text-white"
          >
            <Phone className="h-4 w-4" /> Anrufen
          </a>
          <button
            type="button"
            aria-haspopup={hasSelection || directService ? undefined : "dialog"}
            onClick={() => {
              const picker = document.getElementById("terminart");
              if (hasSelection && picker) {
                picker.focus({preventScroll:true});
                picker.scrollIntoView({block:"center"});
                return;
              }
              if (openSelectedBooking()) return;
              track("mobile_booking_options");
              bookingDialog.current?.showModal();
            }}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-blue-600 px-1 text-[11px] leading-tight font-bold text-center text-white"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />{hasSelection ? (calendarUrl === "#termin-zahlung" ? "Terminart wählen" : "Auswahl prüfen") : "Termin buchen"}
          </button>
          <Link href="/anfahrt" onClick={() => track("mobile_location")} className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-100 px-1 text-[11px] leading-tight font-bold text-center text-blue-800" aria-label="Standort und Anfahrt zum Kundenparkplatz"><MapPin className="h-4 w-4" aria-hidden="true" />Standort</Link>
        </div>
      </div>
      <dialog ref={bookingDialog} aria-labelledby="td-mobile-booking-title" onClick={event => { if (event.target === event.currentTarget) bookingDialog.current?.close(); }} className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none max-h-[85dvh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/45">
        <div className="mx-auto max-w-lg space-y-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3"><h2 id="td-mobile-booking-title" className="text-lg font-bold">Termin buchen</h2><button type="button" aria-label="Schließen" onClick={() => bookingDialog.current?.close()} className="rounded-full p-2 text-slate-600"><X className="h-5 w-5" /></button></div>
          <a href={calendarUrl} onClick={() => { track(hasSelection ? "mobile_appointment_inquiry" : "mobile_direct_inquiry"); bookingDialog.current?.close(); }} className="flex min-h-16 items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-800">
            <CalendarCheck className="h-6 w-6 shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><strong className="block text-sm">Termin für Codierungen</strong><small className="block text-xs text-slate-600">{hasSelection ? "Ausgewählte Leistungen buchen" : "Fahrzeug und Leistungen auswählen"}</small></span><ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
          <a href={hasRetrofitSelection ? "#termin-zahlung" : "/#nachruestungen"} onClick={event => {
            track("mobile_retrofit_booking");
            bookingDialog.current?.close();
            if (!hasRetrofitSelection && window.location.pathname === "/") {
              event.preventDefault();
              if (window.location.hash !== "#nachruestungen") window.location.hash = "nachruestungen";
              const target = document.getElementById("nachruestungen") ?? document.getElementById("fahrzeugauswahl");
              target?.scrollIntoView({ block: "start" });
            }
          }} className="flex min-h-16 items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-800">
            <Wrench className="h-6 w-6 shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><strong className="block text-sm">Termin für Nachrüstungen</strong><small className="block text-xs text-slate-600">{hasRetrofitSelection ? "Ausgewählte Nachrüstungen anfragen" : "Fahrzeug und Nachrüstung auswählen"}</small></span><ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
          <a href={hasPackageSelection?"#termin-zahlung":"/#pauschalleistungen"} onClick={event=>{track("mobile_package_booking");bookingDialog.current?.close();if(!hasPackageSelection&&window.location.pathname==="/"){event.preventDefault();window.location.hash="pauschalleistungen";requestAnimationFrame(()=>document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start"}));}}} className="flex min-h-16 items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-800"><PackageCheck className="h-6 w-6 shrink-0" aria-hidden="true"/><span className="min-w-0 flex-1"><strong className="block text-sm">Termin für Pauschalleistungen</strong><small className="block text-xs text-slate-600">{hasPackageSelection?"Ausgewählte Pauschalleistungen anfragen":"Kaufprüfung, Radio, AHK und Diagnose"}</small></span><ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true"/></a>
          <a href="/leistungen/fahrzeugdiagnose-leipzig#direktbuchung" onClick={() => { track("mobile_diagnosis_booking"); bookingDialog.current?.close(); }} className="flex min-h-16 items-center gap-3 rounded-xl border border-blue-200 bg-white p-3 text-blue-800">
            <Stethoscope className="h-6 w-6 shrink-0" aria-hidden="true" /><span className="min-w-0 flex-1"><strong className="block text-sm">Termin für Diagnose</strong><small className="block text-xs text-slate-600">Vor Ort in Leipzig-Süd</small></span><strong className="shrink-0 text-lg">{diagnosisPrice===undefined?"":diagnosisPrice+" €"}</strong><ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
          <a href="/leistungen/gebrauchtwagen-kaufpruefung-leipzig#direktbuchung" onClick={() => bookingDialog.current?.close()} className="flex min-h-16 items-center gap-3 rounded-xl border border-blue-200 bg-white p-3 text-blue-800"><PackageCheck className="h-6 w-6 shrink-0" aria-hidden="true"/><span className="min-w-0 flex-1"><strong className="block text-sm">Termin für Kaufprüfung</strong><small className="block text-xs text-slate-600">Vor Ort in Leipzig-Süd</small></span><strong className="shrink-0 text-lg">{inspectionPrice===undefined?"":inspectionPrice+" €"}</strong><ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true"/></a>
        </div>
      </dialog>
      <div className={hasSelection ? "h-32 md:hidden" : "h-20 md:hidden"} aria-hidden="true" />
    </>
  );
}

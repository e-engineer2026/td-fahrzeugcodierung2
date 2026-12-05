"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { trackAnalytics } from "../lib/analytics";

function track(channel: string) { trackAnalytics("contact_clicked", { channel }); }

export default function MobileContactBar() {
  const [hasSelection, setHasSelection] = useState(false);
  const [selectionCount, setSelectionCount] = useState(0);
  const [summaryPrice, setSummaryPrice] = useState("");
  const [calendarUrl, setCalendarUrl] = useState("/#fahrzeugauswahl");
  const [whatsappUrl, setWhatsappUrl] = useState("https://wa.me/4915563047044");

  useEffect(() => {
    const update = () => {
      const configurator = document.querySelector<HTMLElement>("#konfigurator");

      const count = Number(configurator?.dataset.selectionCount ?? 0);
      const calUrl = configurator?.dataset.calUrl;
      const selected = count > 0;

      setHasSelection(selected);
      setSelectionCount(count);

      setSummaryPrice(selected ? `Rabatt: −${configurator?.dataset.discount || "0,00"} € · Gesamt: ${configurator?.dataset.total || "0,00"} €` : "");
      setCalendarUrl(selected && calUrl ? "#termin-zahlung" : "/#fahrzeugauswahl");

      if (selected && configurator) {
        const codings = JSON.parse(configurator.dataset.codings || "[]") as string[];
        const vehicle = configurator.dataset.vehicle || "Fahrzeug";
        const subtotal = configurator.dataset.subtotal ?? "0,00";
        const discount = configurator.dataset.discount ?? "0,00";
        const total = configurator.dataset.total ?? "0,00";
        const lines = [
          "Hallo, ich möchte folgende Codierungen anfragen:",
          "",
          `Terminart: ${configurator.dataset.bookingMode === "remote" ? "Remote-Codierung" : "Vor Ort in Leipzig-Süd"}`,
          `Fahrzeug: ${vehicle}`,
          "Codierungen:",
          ...codings.map((coding) => `• ${coding}`),
          "",
          `Normalpreis: ${subtotal} €`,
          `Rabatt: -${discount} €`,
          ...(Number((configurator.dataset.sfdFee || "0").replace(",", ".")) > 0 ? [`Im Normalpreis enthalten: SFD1-Freischaltung ${configurator.dataset.sfdFee} € (Aktionsrabatt berücksichtigt).`] : []),
          `Mein Preis: ${total} €`,
          "",
          "Bitte kurz Machbarkeit und Termin bestätigen.",
        ];
        setWhatsappUrl(`https://wa.me/4915563047044?text=${encodeURIComponent(lines.join("\n"))}`);
      } else {
        setWhatsappUrl("https://wa.me/4915563047044");
      }
    };

    update();

    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-selection-count",
        "data-codings",
        "data-cal-url",
        "data-vehicle",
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
    document.addEventListener("change", update);

    return () => {
      observer.disconnect();
      document.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-[70] border-t border-slate-200 bg-white/95 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur md:hidden">
        {hasSelection && <a href="#termin-zahlung" className="mx-auto mb-2 flex max-w-lg items-center justify-between gap-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-slate-800" aria-live="polite"><span className="min-w-0 truncate"><b>{selectionCount} {selectionCount === 1 ? "Codierung" : "Codierungen"}</b> · {summaryPrice.replace(/^.*Gesamt: /, "")}</span><span className="shrink-0 font-bold text-blue-700">Auswahl ansehen →</span></a>}
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => track(hasSelection ? "mobile_whatsapp_selection" : "mobile_whatsapp")}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-700 px-1 text-[10px] leading-tight font-bold text-center text-white"
          >
            <MessageCircle className="h-4 w-4" /> {hasSelection ? "Auswahl senden" : "WhatsApp"}
          </a>
          <a
            href="tel:+4915563047044"
            onClick={() => track("mobile_phone")}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-900 px-1 text-[10px] leading-tight font-bold text-center text-white"
          >
            <Phone className="h-4 w-4" /> Anrufen
          </a>
          <a
            href={calendarUrl}
            onClick={() => track(hasSelection ? "mobile_appointment_inquiry" : "mobile_direct_inquiry")}
            className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-blue-600 px-1 text-[10px] leading-tight font-bold text-center text-white"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />Termin buchen
          </a>
          <Link href="/anfahrt" onClick={() => track("mobile_location")} className="inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-100 px-1 text-[10px] leading-tight font-bold text-center text-blue-800" aria-label="Standort und Anfahrt zum Kundenparkplatz"><MapPin className="h-4 w-4" aria-hidden="true" />Standort</Link>
        </div>
      </div>
      <div className={hasSelection ? "h-32 md:hidden" : "h-20 md:hidden"} aria-hidden="true" />
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import BookingEmbed from "./BookingEmbed";
import ArrivalGuide from "./ArrivalGuide";
import RequestComposer from "./RequestComposer";

type Snapshot = {
  count: number;
  review?: boolean;
  hasRetrofits?: boolean;
  sfdFee: number;
  prepay: number;
  finalpay: number;
  subtotal: string;
  discount: string;
  total: string;
  rate: number;
  nextTier: string;
  nextDifference: string;
  discountableSubtotal?:number;
  packageSubtotal?:number;
  mode: "onsite" | "remote";
  calUrl: string;
  vehicle: string;
  codings: string[];
  requestVehicle?:string;
  requestYear?:string;
};

export default function ConfiguratorLiveActions({ snapshot, onBook, onPayment, modePicker }: {
  modePicker?: React.ReactNode;
  snapshot: Snapshot | null;
  onBook: () => void;
  onPayment: () => void;
}) {
  const [showArrival, setShowArrival] = useState(false);
  const [reachedRate, setReachedRate] = useState(0);
  const previousRate = useRef(0);
  const rate = snapshot?.rate ?? 0;
  useEffect(() => {
    const increased = rate > previousRate.current;
    previousRate.current = rate;
    if (!increased) return;
    setReachedRate(rate);
    const timer = window.setTimeout(() => setReachedRate(0), 4000);
    return () => window.clearTimeout(timer);
  }, [rate]);
  const whatsappUrl = (() => {
    if (!snapshot) return "https://wa.me/4915563047044";
    const lines = [
      "Hallo, ich möchte folgende Leistungen anfragen:",
      "",
      `Terminart: ${snapshot.mode === "remote" ? "Remote-Codierung" : "Vor Ort in Leipzig-Süd"}`,
      `Fahrzeug: ${snapshot.vehicle}`,
      "Leistungen:",
      ...snapshot.codings.map((coding) => `• ${coding}`),
      "",
      `Normalpreis: ${snapshot.subtotal} €`,
      `Aktionsrabatt (${snapshot.rate} %): -${snapshot.discount} €`,
      "Für alle Kunden ohne Anmeldung, gültig bis einschließlich 31.01.2027.",
      ...(snapshot.sfdFee ? [`Im Normalpreis enthalten: Freischaltung ${snapshot.sfdFee.toFixed(2).replace(".", ",")} € (Aktionsrabatt berücksichtigt).`] : []),
      `${snapshot.hasRetrofits?"Richtpreis":snapshot.review?"Angebot:":"Mein Preis:"} ${snapshot.total} €`,
      "",
      "Bitte kurz Machbarkeit und Termin bestätigen.",
    ];
    return `https://wa.me/4915563047044?text=${encodeURIComponent(lines.join("\n"))}`;
  })();

  return (
    <div id="termin-zahlung" className="mt-4 scroll-mt-20" aria-label="Auswahl, Termin und Zahlung">
      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
        {snapshot ? (
          <>

            {modePicker}
            {snapshot.review && <p className="mt-2 text-sm leading-5">Wir bestätigen die technische Machbarkeit und den Preis vor der Zahlung.</p>}
            {snapshot.mode === "remote" && <p className="mt-2 text-sm leading-5">
              {snapshot.review
                ? "Remote per PayPal: 70 % des bestätigten Preises vor dem Termin, 30 % nach Durchführung."
                : <>Remote per PayPal: 70 % vor dem Termin ({snapshot.prepay.toFixed(2).replace(".", ",")} €) und 30 % nach Durchführung ({snapshot.finalpay.toFixed(2).replace(".", ",")} €).</>}
              {" "}Dein Termin ist nach Eingang der Anzahlung verbindlich.
            </p>}
            <BookingEmbed totalLabel={`${snapshot.hasRetrofits ? "Richtpreis" : snapshot.review ? "Angebot" : "Gesamt"} · ${snapshot.total} €`} key={JSON.stringify([snapshot.mode,snapshot.review,snapshot.total,snapshot.codings,snapshot.vehicle])} prepayment={snapshot.mode==="onsite" && !snapshot.review ? <a href={`https://paypal.me/TiDrechsler/${snapshot.total.replace(/\./g, "").replace(",", ".")}EUR`} onClick={onPayment} target="_blank" rel="noreferrer" aria-label={`Gesamtbetrag ${snapshot.total} € im Voraus per PayPal zahlen`} className="btn-primary mt-3 w-full text-center">Mit PayPal vorauszahlen · {snapshot.total} €</a> : undefined} url={snapshot.calUrl} mode={snapshot.mode} service="configurator" onBook={() => { onBook(); if (snapshot.mode === "onsite") setShowArrival(true); }} />
            
            {(snapshot.review || snapshot.mode==="remote") && <><details className="mt-4 rounded-xl border border-blue-200 bg-white p-4"><summary className="cursor-pointer font-bold text-blue-700">Auswahl speichern und Rückfrage stellen</summary><RequestComposer key={snapshot.vehicle+snapshot.mode+snapshot.codings.join("|")} selection={{vehicle:snapshot.requestVehicle??snapshot.vehicle,year:snapshot.requestYear??"",mode:snapshot.mode,services:snapshot.codings,estimateCents:Math.round(Number(snapshot.total.replace(/\./g,"").replace(",","."))*100)}}/></details>
            <a href={whatsappUrl} onClick={() => { if (snapshot.mode === "onsite") setShowArrival(true); }} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 font-semibold text-emerald-800 hover:bg-emerald-50 sm:w-auto">
              <MessageCircle className="h-5 w-5" /> Auswahl per WhatsApp anfragen
            </a></>}
            {!snapshot.review && snapshot.mode === "remote" && <details className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-3"><summary className="cursor-pointer text-sm font-semibold">Remote-Zahlungsinformationen nach Bestätigung</summary>
              <p className="text-sm leading-6 text-slate-700">Erst die persönliche Bestätigung und die Abstimmung der Machbarkeit abwarten, dann 70 % vorauszahlen. Die restlichen 30 % sind nach Durchführung fällig.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <a href={`https://paypal.me/TiDrechsler/${snapshot.prepay.toFixed(2)}EUR`} onClick={onPayment} target="_blank" rel="noreferrer" className="btn-primary flex-col gap-1 text-center">
                  <span>70 % per PayPal vorauszahlen</span><strong className="text-xl tabular-nums">{snapshot.prepay.toFixed(2).replace(".", ",")} €</strong>
                </a>
                <a href={`https://paypal.me/TiDrechsler/${snapshot.finalpay.toFixed(2)}EUR`} onClick={onPayment} target="_blank" rel="noreferrer" className="btn-secondary flex-col gap-1 text-center">
                  <span>30 % nach Durchführung zahlen</span><strong className="text-xl tabular-nums">{snapshot.finalpay.toFixed(2).replace(".", ",")} €</strong>
                </a>
              </div>
              <a href="/zahlung" onClick={onPayment} className="inline-block text-sm font-semibold text-blue-700 underline">Zahlungsübersicht öffnen</a>
            </details>}

            {showArrival && snapshot.mode === "onsite" && <div className="mt-4" aria-live="polite"><ArrivalGuide compact /></div>}
          </>
        ) : (
          <>
            <div className="text-xs font-black uppercase tracking-[.14em] text-blue-700">Schnell anfragen</div>
            <div className="mt-1 font-black text-slate-950">Leistungen auswählen und komplette Auswahl direkt per WhatsApp senden.</div>
            <button type="button" disabled className="mt-4 w-full cursor-not-allowed rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-500">Termin online vereinbaren – zuerst Leistungen auswählen</button>
            <p className="mt-2 text-sm leading-6 text-slate-600">Terminart, Fahrzeug, Leistungen, Aktionsrabatt und Gesamtpreis werden automatisch in die Nachricht übernommen.</p>
          </>
        )}
      </div>

    </div>
  );
}

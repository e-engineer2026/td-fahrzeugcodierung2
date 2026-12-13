"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, MessageCircle } from "lucide-react";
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

export default function ConfiguratorLiveActions({ snapshot, onBook, onPayment }: {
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
      ...(snapshot.sfdFee ? [`Im Normalpreis enthalten: SFD1-Freischaltung ${snapshot.sfdFee.toFixed(2).replace(".", ",")} € (Aktionsrabatt berücksichtigt).`] : []),
      `${snapshot.hasRetrofits?"Richtpreis ab":snapshot.review?"Angebot:":"Mein Preis:"} ${snapshot.total} €`,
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black uppercase tracking-[.14em] text-blue-700">Deine Auswahl</div>
                <div className="mt-1 font-black text-slate-950">{snapshot.count} Leistung(en) · {snapshot.vehicle}</div>
              </div>
              <a href="#konfigurator" className="text-sm font-bold text-blue-700 hover:underline">Auswahl ändern</a>
            </div>
            <div aria-live="polite" aria-atomic="true">{reachedRate > 0 && reachedRate === snapshot.rate && <div key={reachedRate} className="td-discount-celebration">{reachedRate} % Rabatt erreicht</div>}</div>
            <div className="mt-4 grid gap-2 text-center min-[380px]:grid-cols-3">
              <div className="rounded-xl bg-white p-3"><div className="flex min-h-[3rem] items-center justify-center text-xs leading-tight text-slate-500">Normalpreis</div><div className="td-cart-price mt-1 font-black">{snapshot.subtotal} €</div></div>
              <div className="rounded-xl bg-white p-3"><div className="flex min-h-[3rem] items-center justify-center text-xs leading-tight text-slate-500">Aktionsrabatt</div><div className="td-cart-price mt-1 font-black text-blue-700">−{snapshot.discount} €</div><div className="mt-1 text-xs text-slate-500">({snapshot.rate} %)</div></div>
              <div className="rounded-xl bg-blue-600 p-3 text-white"><div className="flex min-h-[3rem] items-center justify-center text-xs leading-tight text-blue-100">{snapshot.hasRetrofits?"Richtpreis ab":snapshot.review?"Angebot":"Dein Preis"}</div><div key={snapshot.total} className="td-price-change td-cart-price td-cart-total mt-1 font-black">{snapshot.total} €</div></div>
            </div>
            {Boolean(snapshot.packageSubtotal)&&<p className="mt-2 text-sm text-slate-600">Pauschalleistungen: {snapshot.packageSubtotal?.toFixed(2).replace(".",",")} € · nicht rabattiert.</p>}
            {(!snapshot.packageSubtotal || Boolean(snapshot.discountableSubtotal))&&<div className="mt-3 rounded-xl border border-blue-100 bg-white px-3 py-3 text-sm leading-6 text-slate-600">
              <div className="mt-1 font-semibold text-blue-700">{snapshot.nextTier ? `Noch ${snapshot.nextDifference} € bis ${snapshot.nextTier} € (${snapshot.nextTier === "50" ? 10 : snapshot.nextTier === "100" ? 15 : snapshot.nextTier === "150" ? 20 : 25} % Rabatt).` : "25 % Maximalrabatt erreicht."}</div>
              <div className="td-discount-track" data-rate={snapshot.rate} role="progressbar" aria-label="Fortschritt zur nächsten Rabattstufe" aria-valuemin={0} aria-valuemax={Number(snapshot.nextTier || 200)} aria-valuenow={Math.min((snapshot.discountableSubtotal??Number(snapshot.subtotal.replace(/\./g, "").replace(",", "."))), Number(snapshot.nextTier || 200))}><div style={{ width: `${Math.min(100, (snapshot.discountableSubtotal??Number(snapshot.subtotal.replace(/\./g, "").replace(",", "."))) / Number(snapshot.nextTier || 200) * 100)}%` }} /></div><p className="mt-2">Gültig vom 04.10.2026 bis einschließlich 31.01.2027.</p>
            </div>}
            <div className="mt-3 rounded-xl border border-blue-100 bg-white p-3 text-sm leading-6 text-slate-700">
              <b>Zahlung</b>
              {snapshot.review ? <p>Technische Freigabe und verbindliche Preisbestätigung vor Zahlung. SFD1 bei Bedarf +10 €, sofern nicht bereits berücksichtigt.</p> : snapshot.mode === "onsite" ? <div className="mt-1">
                <div className="flex flex-wrap items-center gap-2"><b>Im Voraus:</b><a href={`https://paypal.me/TiDrechsler/${snapshot.total.replace(/\./g, "").replace(",", ".")}EUR`} onClick={onPayment} target="_blank" rel="noreferrer" aria-label={`Gesamtbetrag ${snapshot.total} € im Voraus per PayPal zahlen`} className="inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 font-bold leading-tight text-white transition hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">PayPal</a></div>
                <p><b>Direkt beim Termin:</b> Bar · PayPal · Sofortüberweisung</p>
              </div> : <p>PayPal – 70 % vorab, 30 % nach Durchführung.</p>}
            </div>
            <details className="mt-4 rounded-xl border border-blue-200 bg-white p-4"><summary className="cursor-pointer font-bold text-blue-700">Auswahl speichern & persönliches Angebot anfragen</summary><RequestComposer key={snapshot.vehicle+snapshot.mode+snapshot.codings.join("|")} selection={{vehicle:snapshot.requestVehicle??snapshot.vehicle,year:snapshot.requestYear??"",mode:snapshot.mode,services:snapshot.codings,estimateCents:Math.round(Number(snapshot.total.replace(/\./g,"").replace(",","."))*100)}}/></details>
            <a href={snapshot.calUrl} onClick={() => { onBook(); if (snapshot.mode === "onsite") setShowArrival(true); }} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700">
              <CalendarDays className="h-5 w-5" /> {snapshot.review?"Wunschtermin wählen":"Termin anfragen"}
            </a>
            <a href={whatsappUrl} onClick={() => { if (snapshot.mode === "onsite") setShowArrival(true); }} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white transition hover:brightness-95 sm:w-auto">
              <MessageCircle className="h-5 w-5" /> Auswahl per WhatsApp anfragen
            </a>
            {!snapshot.review && snapshot.mode === "remote" && <div className="mt-4 space-y-3">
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
            </div>}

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

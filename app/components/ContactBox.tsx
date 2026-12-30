"use client";

import BusinessRatingBadge from "./BusinessRatingBadge";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import ArrivalGuide from "./ArrivalGuide";

import { trackAnalytics as track } from "../lib/analytics";

export default function ContactBox({ homeReviewUrl, homeProfileUrl }: { homeReviewUrl?: string; homeProfileUrl?: string } = {}) {
  const [mode, setMode] = useState<"onsite" | "remote">("onsite");
  const [name, setName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [year, setYear] = useState("");
  const [coding, setCoding] = useState("");
  const [website, setWebsite] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [requestReference,setRequestReference]=useState("");
  const [notificationFailed,setNotificationFailed]=useState(false);
  const requestKey=useRef("");
  const [showArrival, setShowArrival] = useState(false);
  const [hasConfiguratorDetails, setHasConfiguratorDetails] = useState(false);
  const [editVehicleDetails, setEditVehicleDetails] = useState(false);

  const previousPrefill = useRef({ vehicle: "", year: "", coding: "" });

  useEffect(() => {
    const root = document.getElementById("konfigurator");
    if (!root) return;
    const update = () => {
      setMode(root.dataset.bookingMode === "remote" ? "remote" : "onsite");
      const next = {
        vehicle: root.dataset.contactVehicle ?? "",
        year: root.dataset.contactYear ?? "",
        coding: (JSON.parse(root.dataset.codings || "[]") as string[]).join(", "),
      };
      setHasConfiguratorDetails(Boolean(next.vehicle && next.year && next.coding));
      const previous = previousPrefill.current;
      // Keep customer edits; refresh only empty or previously automatic values.
      setVehicle((current) => !current || current === previous.vehicle ? next.vehicle : current);
      setYear((current) => !current || current === previous.year ? next.year : current);
      setCoding((current) => !current || current === previous.coding ? next.coding : current);
      previousPrefill.current = next;
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-contact-vehicle", "data-contact-year", "data-codings", "data-booking-mode"],
    });
    return () => observer.disconnect();
  }, []);

  const whatsappNumber = "4915563047044";
  const phoneDisplay = "01556 3047044";
  const email = "info@td-fahrzeugcodierung.de";
  const formRecipientEmail = "info@td-fahrzeugcodierung.de";

  const whatsappText = encodeURIComponent(
    `Hallo, ich möchte eine Codierung prüfen lassen.\n\nTerminart: ${mode === "remote" ? "Remote-Codierung" : "Vor Ort in Leipzig-Süd"}\nName: ${name || "-"}\nTelefonnummer: ${customerPhone || "-"}\nFahrzeug: ${vehicle || "-"}\nBaujahr: ${year || "-"}\nCodierung: ${coding || "-"}`
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (website || status === "sending") return;
    if (!customerEmail.trim() && !customerPhone.trim()) return;

    setStatus("sending");
    setNotificationFailed(false);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      if(!requestKey.current)requestKey.current=crypto.randomUUID();
      const savedResponse=await fetch("/api/customer-requests",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email:customerEmail,phone:customerPhone,vehicle,year,mode,services:[],message:coding,consent:privacyAccepted,website,idempotencyKey:requestKey.current})});
      const saved=await savedResponse.json();
      if(!savedResponse.ok)throw new Error(saved.error??"Anfrage konnte nicht gespeichert werden.");
      setRequestReference(saved.reference);
      // The database is the source of truth. A failed notification must not lose
      // the request or tell the customer to send it again.
      try {
      const response = await fetch(`https://formsubmit.co/ajax/${formRecipientEmail}`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `Neue Codierungsanfrage: ${vehicle}`,
          _template: "table",
          _captcha: "false",
          _honey: website,
          _replyto: customerEmail,
          _url: "https://td-fahrzeugcodierung.de/#kontakt",
          Name: name,
          "E-Mail": customerEmail,
          Telefonnummer: customerPhone,
          Terminart: mode === "remote" ? "Remote-Codierung" : "Vor Ort in Leipzig-Süd",
          Fahrzeug: vehicle,
          Baujahr: year,
          Codierung: coding,
          Vorgangsnummer: saved.reference,
        }),
      });

      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") throw new Error("Formularversand fehlgeschlagen");
      } catch {setNotificationFailed(true);}

      track("inquiry_sent", { channel: "form" });
      window.dispatchEvent(new Event("td-request-created"));
      requestKey.current="";
      setName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setVehicle("");
      setYear("");
      setCoding("");
      setPrivacyAccepted(false);
      setStatus("success");
    } catch {
      track("inquiry_error", { channel: "form" });
      setStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  }

  return (
    <div className={homeReviewUrl ? "td-home-contact" : "grid gap-4 sm:gap-6 lg:grid-cols-[.9fr_1.1fr]"}>
      {homeReviewUrl ? <section className="td-contact-intro td-contact-compact" aria-label="Beratung, Kontakt und Bewertung"><div className="td-container">
        <div className="td-contact-compact-row"><div className="td-contact-compact-copy"><h2>Nicht sicher, was möglich ist?</h2></div></div>
        <div className="td-direct-contact"><h3>Direkt Kontakt aufnehmen</h3><div className="td-direct-contact-links">
          <a className="td-direct-whatsapp" href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`} target="_blank" rel="noreferrer" onClick={() => { track("contact_clicked", { channel: "whatsapp" }); if (mode === "onsite") setShowArrival(true); }}><MessageCircle aria-hidden="true"/>WhatsApp</a>
          <a href={`tel:+${whatsappNumber}`} onClick={() => track("contact_clicked", { channel: "phone" })}><Phone aria-hidden="true"/>{phoneDisplay}</a>
          <a className="td-direct-email" href={`mailto:${email}`} onClick={() => track("contact_clicked", { channel: "email" })}><Mail aria-hidden="true"/>{email}</a>
        </div></div>
        <div className="td-contact-compact-row td-contact-review-row"><div className="td-contact-compact-copy"><h2>Deine Erfahrung zählt.</h2><p>{homeProfileUrl ? <BusinessRatingBadge detailed profileUrl={homeProfileUrl} /> : "Bewerte uns auf Google."}</p></div><div className="td-contact-compact-actions"><a href={homeReviewUrl} className="td-button" target="_blank" rel="noopener noreferrer">Google-Bewertung<ArrowRight aria-hidden="true" /></a></div></div>
        {showArrival && mode === "onsite" && <div className="td-direct-arrival" aria-live="polite"><ArrivalGuide compact /></div>}
      </div></section> : <div className="card p-4 sm:p-8">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-700 text-white">
          <MessageCircle className="h-7 w-7" />
        </div>

        <h3 className="mt-5 text-xl font-black sm:mt-6 sm:text-2xl">Direkt Kontakt aufnehmen</h3>
        <p className="mt-3 leading-7 text-slate-600">
          Für eine schnelle Vorprüfung benötigen wir Fahrzeugmodell, Baujahr und die gewünschte Codierung. Beim WhatsApp-Kontakt kannst du die vorbereitete Nachricht noch ergänzen.
        </p>

        <div className="mt-5 space-y-3 sm:mt-6">
          <a
            href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
            onClick={() => { track("contact_clicked", { channel: "whatsapp" }); if (mode === "onsite") setShowArrival(true); }}
            target="_blank"
            rel="noreferrer"
            className="flex min-w-0 items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:text-base"
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp: {phoneDisplay}
          </a>

          <a
            href={`tel:+${whatsappNumber}`}
            onClick={() => track("contact_clicked", { channel: "phone" })}
            className="flex min-w-0 items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-800 transition hover:bg-blue-100 sm:text-base"
          >
            <Phone className="h-5 w-5" />
            {phoneDisplay}
          </a>

          <a
            href={`mailto:${email}`}
            onClick={() => track("contact_clicked", { channel: "email" })}
            className="flex min-w-0 items-center gap-3 break-all rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-base"
          >
            <Mail className="h-5 w-5" />
            {email}
          </a>
        </div>
        {showArrival && mode === "onsite" && <div className="mt-4" aria-live="polite"><ArrivalGuide compact /></div>}
      </div>}

      <details key={homeReviewUrl?"home":"other"} open={homeReviewUrl?undefined:true} className={homeReviewUrl?"td-container td-contact-fold":"contents"} id={homeReviewUrl?"kontakt":undefined}>
      <summary className={homeReviewUrl?"cursor-pointer font-bold py-4":"hidden"}>Kontaktformular</summary>
      <form onSubmit={submit} className={homeReviewUrl ? "card td-home-inquiry td-container p-4 sm:p-8" : "card p-4 sm:p-8"} aria-busy={status === "sending"}>
        <h3 className="text-xl font-black sm:text-2xl">Codierung prüfen lassen</h3>
        <fieldset disabled={status === "sending"} className="td-inquiry-fields mt-5 grid min-w-0 gap-3 sm:mt-6 sm:gap-4">
          <label className="td-inquiry-full"><span className="mb-1.5 block text-sm font-semibold">Name</span><input name="name" value={name} onChange={e => setName(e.target.value)} placeholder="Vor- und Nachname" autoComplete="name" required /></label>
          <label><span className="mb-1.5 block text-sm font-semibold">E-Mail</span><input name="email" type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} autoComplete="email" required={!customerPhone.trim()} /></label>
          <label><span className="mb-1.5 block text-sm font-semibold">Telefonnummer</span><input name="tel" type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} autoComplete="tel" inputMode="tel" required={!customerEmail.trim()} /></label>
          {hasConfiguratorDetails && !editVehicleDetails ? <div className="td-inquiry-full rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-slate-700"><b>Aus deiner Auswahl übernommen</b><p className="mt-1">{vehicle} · {year}</p><p className="mt-1">{coding}</p><button type="button" onClick={() => setEditVehicleDetails(true)} className="mt-2 font-semibold text-blue-700 underline">Angaben bearbeiten</button></div> : <>
          <label><span className="mb-1.5 block text-sm font-semibold">Fahrzeug</span><input name="vehicle" value={vehicle} onChange={e => setVehicle(e.target.value)} placeholder="z. B. Audi A4 B9" required /></label>
          <label><span className="mb-1.5 block text-sm font-semibold">Baujahr</span><input name="year" value={year} onChange={e => setYear(e.target.value)} placeholder="z. B. 2017" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required /></label>
          <label className="td-inquiry-full"><span className="mb-1.5 block text-sm font-semibold">Gewünschte Codierung oder Fehlerbeschreibung</span><textarea name="coding" value={coding} onChange={e => setCoding(e.target.value)} placeholder="Welche Funktion möchtest du anpassen oder welchen Fehler prüfen lassen?" rows={3} required /></label>
          </>}
        </fieldset>

        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>Website<input value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" /></label>
        </div>

        <label className="td-inquiry-privacy mt-4 flex items-start gap-3 text-sm leading-6 text-slate-600">
          <input type="checkbox" checked={privacyAccepted} onChange={e => setPrivacyAccepted(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" required />
          <span>Ich habe die <a href="/datenschutz" className="font-semibold text-blue-700 hover:underline">Datenschutzerklärung</a> gelesen und stimme der Verarbeitung meiner Angaben zur Bearbeitung der Anfrage zu.</span>
        </label>

        <div className="td-inquiry-status mt-4" aria-live="polite">
          {status === "success" && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"><p>Anfrage gespeichert · {requestReference}. Wir prüfen deine Anfrage persönlich und bestätigen sie per E-Mail oder telefonisch.</p>{notificationFailed&&<p className="mt-2">Die zusätzliche E-Mail-Benachrichtigung war nicht möglich. Deine Anfrage ist in unserer Verwaltung vorhanden; bitte nicht erneut senden.</p>}<a href="/konto/anfragen" className="mt-2 inline-block underline">Angemeldet erstellte Anfragen im Kundenkonto ansehen</a></div>}
          {status === "error" && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">Die Anfrage konnte nicht gesendet werden. Deine Angaben bleiben erhalten. Bitte versuche es erneut, nutze WhatsApp oder schreibe an <a href={`mailto:${email}`} className="font-semibold underline">{email}</a>.</p>}
        </div>

        <div className="td-inquiry-actions mt-5 flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            <Mail className="mr-2 h-4 w-4" />
            {status === "sending" ? "Wird gesendet …" : "Anfrage direkt senden"}
          </button>

          <a
            href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
            onClick={() => { track("contact_clicked", { channel: "whatsapp_form" }); if (mode === "onsite") setShowArrival(true); }}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:brightness-95 sm:w-auto"
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            Per WhatsApp senden
          </a>
        </div>
      </form></details>
    </div>
  );
}

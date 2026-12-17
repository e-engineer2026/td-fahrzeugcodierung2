"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { trackAnalytics } from "../lib/analytics";

const CONSENT_KEY = "td_ga_consent";
const GA_ID = "G-MZCEY3WV5C";
let configured = false;

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

function getGtag() {
  const w = window as GtagWindow;
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function (...args: unknown[]) {
    w.dataLayer?.push(args);
  };
  return w.gtag;
}

function gtagEvent(name: string, params?: Record<string, string | number | boolean>) {
  trackAnalytics(name, params || {});
}

function updateConsent(value: "granted" | "denied") {
  getGtag()("consent", "update", {
    analytics_storage: value,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

export default function GoogleAnalytics() {
  const [choice, setChoice] = useState<"granted" | "denied" | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- The consent preference is hydrated once from browser-only storage. */
  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(CONSENT_KEY); } catch { /* No storage: no tracking. */ }
    if (stored === "granted" || stored === "denied") {
      setChoice(stored);
      updateConsent(stored);
      setShowBanner(false);
    } else {
      setShowBanner(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (choice !== "granted") return;
    const pathname = window.location.pathname;
    if (!configured) {
      const gtag = getGtag();
      gtag("js", new Date());
      gtag("config", GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      configured = true;
    }
    gtagEvent("page_view", {
      page_path: pathname,
      page_location: `${window.location.origin}${pathname}`,
      page_title: document.title,
    });
    // The verified GA4 stream has enhanced history-change page views enabled.
    // Only send the initial consented page view here, not a second view on each SPA navigation.
  }, [choice]);

  useEffect(() => {
    if (choice !== "granted") return;

    const onClick = (event: MouseEvent) => {
      const source = event.target as Element | null;
      const element = source?.closest("a,button") as HTMLAnchorElement | HTMLButtonElement | null;
      if (!element) return;

      const label = (element.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);

      if (element instanceof HTMLAnchorElement) {
        const href = element.getAttribute("href") || "";

        if (href.startsWith("tel:")) {
          gtagEvent("phone_click");
          return;
        }
        if (href.startsWith("mailto:")) {
          gtagEvent("email_click");
          return;
        }

        let url: URL;
        try {
          url = new URL(element.href, window.location.href);
        } catch {
          return;
        }

        const host = url.hostname.toLowerCase();
        const path = url.pathname;

        if (path.startsWith("/api/guide-shop/download/") || path.startsWith("/codieranleitungen/dokument/")) {
          gtagEvent("guide_pdf_opened");
          return;
        }
        if (path.startsWith("/leistungen/")) {
          gtagEvent("service_page_click", { service_path: path.slice(0,120) });
          return;
        }
        if (path === "/werkstatt-partner") {
          gtagEvent("partner_page_click");
          return;
        }
        if (url.hash === "#fahrzeugauswahl") {
          gtagEvent("vehicle_configurator_click");
          return;
        }
        if (path === "/codieranleitungen") {
          gtagEvent("guide_catalog_opened");
          return;
        }
        if (host === "cal.com" || host === "app.cal.com") {
          if (element.dataset.bookingFallback === "true") return;
          gtagEvent("booking_start", {
            booking_mode: path.includes("remote-codierung") ? "remote" : "onsite",
          });
          return;
        }
        if (host === "wa.me" || host === "api.whatsapp.com") {
          gtagEvent("whatsapp_click");
          return;
        }
        if (host === "paypal.me") {
          gtagEvent("payment_click", { provider: "paypal" });
          return;
        }
        if (path.startsWith("/fahrzeuge/") && path.split("/").filter(Boolean).length >= 3) {
          gtagEvent("vehicle_page_click", { vehicle_path: path.slice(0, 120) });
          return;
        }
        if (url.hash === "#direktbuchung") {
          gtagEvent("direct_booking_section_click");
          return;
        }
        if (url.hash === "#buchen") {
          gtagEvent("booking_section_click");
          return;
        }
        if (url.hash === "#kontakt") {
          gtagEvent("contact_section_click");
        }
        return;
      }

      const normalized = label.toLowerCase();
      if (normalized.includes("remote-codierung")) {
        gtagEvent("booking_mode_select", { booking_mode: "remote" });
      } else if (normalized.includes("vor ort in leipzig")) {
        gtagEvent("booking_mode_select", { booking_mode: "onsite" });
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
    };
  }, [choice]);

  const saveChoice = (value: "granted" | "denied") => {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch { value = "denied"; }
    updateConsent(value);
    setChoice(value);
    setShowBanner(false);
  };

  return (
    <>
      {choice === "granted" && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />}
      {showBanner && (
        <div role="region" aria-label="Analyse-Einstellungen" className="td-analytics-panel rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-5">
          <div className="text-base font-black text-slate-900">Analyse-Einstellungen</div>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Google Consent Mode startet mit verweigerter Analyse- und Werbespeicherung. Mit deiner Zustimmung erlaubst du Google Analytics, Seitenaufrufe und wichtige Aktionen wie Termin-, WhatsApp- und Kontaktklicks auszuwerten.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => saveChoice("granted")} className="btn-primary w-full sm:w-auto">
              Analyse erlauben
            </button>
            <button type="button" onClick={() => saveChoice("denied")} className="btn-secondary w-full sm:w-auto">
              Nur notwendige
            </button>
            <a href="/datenschutz" className="inline-flex items-center justify-center px-3 py-2 text-sm font-semibold text-blue-700 hover:underline">
              Datenschutz
            </a>
          </div>
        </div>
      )}

      {!showBanner && (
        <div className="td-analytics-footer"><button
          type="button"
          onClick={() => setShowBanner(true)}
          className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 underline underline-offset-2 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          Analyse-Einstellungen
        </button></div>
      )}
    </>
  );
}

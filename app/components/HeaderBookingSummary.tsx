"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, ShoppingCart } from "lucide-react";
import { openSelectedBooking } from "../lib/bookingShortcut";

function useBookingSummary() {
  const [count, setCount] = useState(0);
  const [remote, setRemote] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const update = () => {
      const source = document.getElementById("konfigurator");
      setCount(Number(source?.dataset.selectionCount ?? 0));
      setRemote(source?.dataset.bookingMode === "remote");
      setReady(Boolean(source?.dataset.calUrl));
    };

    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-selection-count", "data-booking-mode", "data-cal-url"] });
    return () => observer.disconnect();
  }, []);

  return { count, remote, ready };
}

export function HeaderBookingLink() {
  const { count, remote, ready } = useBookingSummary();
  const label = count && !ready ? "Auswahl prüfen"
    : remote ? "Remote-Termin anfragen"
    : count ? (count === 1 ? "Ausgewählte Leistung buchen" : "Ausgewählte Leistungen buchen")
    : "Termin buchen – Bezahlung vor Ort";
  return (
    <a className="td-online-booking-link" href={count ? "#termin-zahlung" : "#fahrzeugauswahl"}
      onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (openSelectedBooking()) event.preventDefault();
      }}>
      <CalendarCheck aria-hidden="true" />
      <span className="td-online-booking-copy"><strong>{label}</strong></span>
      <ArrowRight className="td-online-booking-arrow" aria-hidden="true" />
    </a>
  );
}

export default function HeaderBookingSummary() {
  const { count } = useBookingSummary();
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const animate = () => {
      setPulse((value) => value + 1);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const from = document.activeElement?.getBoundingClientRect();
      const target = document.querySelector(".td-cart-icon")?.getBoundingClientRect();
      if (!from || !target || !target.width || !target.height) return;
      const dot = document.createElement("span");
      dot.className = "td-cart-flight";
      dot.style.left = `${from.left + from.width / 2}px`; dot.style.top = `${from.top + from.height / 2}px`;
      document.body.appendChild(dot);
      const animation = dot.animate([{ transform: "translate(0, 0) scale(1)", opacity: 1 }, { transform: `translate(${target.left + target.width / 2 - from.left - from.width / 2}px, ${target.top + target.height / 2 - from.top - from.height / 2}px) scale(.3)`, opacity: 0 }], { duration: 650, easing: "ease-in-out" });
      animation.onfinish = () => dot.remove(); animation.oncancel = () => dot.remove();
    };
    window.addEventListener("td-coding-added", animate);
    return () => window.removeEventListener("td-coding-added", animate);
  }, []);

  return (
    <a
      href={count ? "#termin-zahlung" : "#konfigurator"}
      className="td-header-icon td-cart-icon"
      aria-label={`${count} Leistungen gewählt, Auswahl öffnen`}
    >
      <ShoppingCart aria-hidden="true" />
      <span key={`${count}-${pulse}`} className="td-cart-count td-cart-animate" aria-hidden="true">{count}</span>
    </a>
  );
}

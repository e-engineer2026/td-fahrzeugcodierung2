"use client";

import { useEffect, useState } from "react";
import { BookOpen, CarFront, House, Mail, Menu, ShieldCheck, SlidersHorizontal, UserRound, Wrench, X } from "lucide-react";
import Link from "next/link";

export default function HomeMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return <div className="td-mobile-navigation">
    <button type="button" aria-label={open ? "Menü schließen" : "Menü öffnen"} aria-expanded={open} aria-controls="home-mobile-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    {open && <nav id="home-mobile-menu" aria-label="Mobile Navigation" onClick={() => setOpen(false)}>
      <Link href="/"><House aria-hidden="true"/>Startseite</Link>
      <Link href="/codieranleitungen"><BookOpen aria-hidden="true"/>PDF-Anleitungen</Link>
      <Link href="/fahrzeug-kompatibilitaetscheck"><ShieldCheck aria-hidden="true"/>Fahrzeug-Kompatibilitätscheck</Link>
      <Link href="/nachruestungs-kompatibilitaetscheck"><Wrench aria-hidden="true"/>Nachrüstungs-Kompatibilitätscheck</Link>
      <a href="#fahrzeugauswahl"><CarFront aria-hidden="true"/>Fahrzeug auswählen</a>
      
      <Link href="/fahrzeuge"><SlidersHorizontal aria-hidden="true"/>Fahrzeuge &amp; Preise</Link>
      <a href="#kontakt"><Mail aria-hidden="true"/>Kontakt</a>
      <Link href="/sign-in?redirect_url=%2Fkonto"><UserRound aria-hidden="true"/>Mein Konto / Anmelden</Link>
    </nav>}
  </div>;
}

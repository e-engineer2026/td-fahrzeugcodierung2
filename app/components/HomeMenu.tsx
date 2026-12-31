"use client";

import { useEffect, useState } from "react";
import { Phone, MapPin, Moon, Sun, Monitor, BookOpen, House, CircleHelp, Mail, Menu, ShieldCheck, SlidersHorizontal, UserRound, Wrench, X } from "lucide-react";
import Link from "next/link";

export default function HomeMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const [theme,setTheme]=useState("system");
  const [desktopOpen,setDesktopOpen]=useState(false);
  useEffect(()=>{
    const sync=()=>{let value="system";try{value=localStorage.getItem("td-theme")||"system"}catch{}
      if(value!=="dark"&&value!=="light")value="system";
      setTheme(value);document.documentElement.dataset.theme=value;
    };
    const close=(e:Event)=>{if(e instanceof KeyboardEvent?e.key==="Escape":!(e.target instanceof Element && e.target.closest(".td-theme-desktop")))setDesktopOpen(false)};
    sync();window.addEventListener("storage",sync);document.addEventListener("pointerdown",close);document.addEventListener("keydown",close);
    return ()=>{window.removeEventListener("storage",sync);document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",close)};
  },[]);
  const picker=<div className="td-theme-options" role="group" aria-label="Darstellung" onClick={e=>e.stopPropagation()}>
    {(["system","light","dark"] as const).map((value,i)=>{
      const Icon=[Monitor,Sun,Moon][i];
      return <button key={value} type="button" aria-pressed={theme===value} onClick={()=>{
        document.documentElement.dataset.theme=value;setTheme(value);
        try{localStorage.setItem("td-theme",value)}catch{}
      }}><Icon size={16} aria-hidden="true"/>{["System","Hell","Dunkel"][i]}</button>
    })}
  </div>;
  return <><div className="td-theme-desktop">
    <button type="button" title="Darstellung" aria-label="Darstellung wählen" aria-expanded={desktopOpen} onClick={()=>setDesktopOpen(!desktopOpen)}><Moon size={19}/></button>
    {desktopOpen&&picker}
  </div><div className="td-mobile-navigation">
    <button type="button" aria-label={open ? "Menü schließen" : "Menü öffnen"} aria-expanded={open} aria-controls="home-mobile-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    {open && <nav id="home-mobile-menu" aria-label="Mobile Navigation" onClick={() => setOpen(false)}>
      {picker}
      <Link href="/"><House aria-hidden="true"/>Startseite</Link>
      <details className="td-mobile-partners">
        <summary onClick={e=>e.stopPropagation()}>Unternehmenspartner</summary>
      <a href="/partner/werkstatt">Werkstätten</a>
      <a href="/partner/autohaendler">Autohändler</a>
      <a href="/partner/geschaeftskunden">Geschäftskunden</a>
      </details>
      <Link href="/partner/login"><UserRound aria-hidden="true"/>Partner-Login</Link>
      <Link href="/codieranleitungen"><BookOpen aria-hidden="true"/>PDF-Anleitungen</Link>
      <Link href="/wissenswertes" prefetch={false}><CircleHelp aria-hidden="true"/>Wissenswertes</Link>
      <Link href="/fahrzeug-kompatibilitaetscheck"><ShieldCheck aria-hidden="true"/>Fahrzeug-Kompatibilitätscheck</Link>
      <a href="#nachruestungen"><Wrench aria-hidden="true"/>Nachrüstungen</a>

      <Link href="/fahrzeuge"><SlidersHorizontal aria-hidden="true"/>Fahrzeuge &amp; Preise</Link>
      <a href="#kontakt"><Mail aria-hidden="true"/>Kontakt</a>
      <a href="tel:+4915563047044"><Phone aria-hidden="true"/>Anrufen</a>
      <Link href="/anfahrt"><MapPin aria-hidden="true"/>Standort</Link>
      <Link href="/sign-in?redirect_url=%2Fkonto"><UserRound aria-hidden="true"/>Mein Konto / Anmelden</Link>
    </nav>}
  </div></>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

const tiers = [[10,50],[15,100],[20,150],[25,200]] as const;

export default function HeroDiscountTag() {
  const [hovered,setHovered]=useState(false);
  const [pinned,setPinned]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const button=useRef<HTMLButtonElement>(null);
  const open=hovered||pinned;
  useEffect(()=>{
    if(!open)return;
    const dismiss=(event:PointerEvent)=>{
      if(event.target instanceof Node&&!root.current?.contains(event.target)){setPinned(false);setHovered(false);}
    };
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[open]);
  return <div ref={root} className="td-hero-discount" onPointerEnter={event=>{if(event.pointerType==="mouse")setHovered(true);}} onPointerLeave={event=>{if(event.pointerType==="mouse")setHovered(false);}} onKeyDown={event=>{if(event.key==="Escape"){setPinned(false);setHovered(false);button.current?.focus();}}}>
    <button ref={button} type="button" className="td-hero-discount-tag" aria-label="Bis zu 25 Prozent Aktionsrabatt – Details" aria-expanded={open} aria-controls="td-hero-discount-details" onClick={()=>{if(pinned){setPinned(false);setHovered(false);}else setPinned(true);}}>
      <svg viewBox="0 0 112 72" aria-hidden="true" focusable="false"><path d="M7 3H78L109 36 78 69H7Q3 69 3 65V7Q3 3 7 3Z" fill="#dc2626" stroke="#fff" strokeWidth="2"/><circle cx="92" cy="36" r="4" fill="#fff"/><text x="43" y="24" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600">bis zu</text><text x="43" y="49" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="800">25%</text></svg>
    </button>
    <div className="td-hero-discount-panel" id="td-hero-discount-details" hidden={!open}>
      <strong>Aktionsrabatt für alle: 10–25 %</strong>
      <p>Ohne Anmeldung · bis 31.01.2027</p>
      <div className="td-hero-discount-tiers">{tiers.map(([rate,amount])=><span key={rate}><b>{rate} %</b> ab {amount} €</span>)}</div>
      <p>Für alle Kunden vom 04.10.2026 bis einschließlich 31.01.2027, auch bei weiteren Buchungen. Der Rabatt wird automatisch im Konfigurator berücksichtigt. Eine erforderliche SFD1-Freischaltung zählt zum Auftragswert und wird mitrabattiert.</p>
      <a href="#fahrzeugauswahl" onClick={()=>{setPinned(false);setHovered(false);}}>Leistungen auswählen <ArrowRight aria-hidden="true"/></a>
    </div>
  </div>;
}

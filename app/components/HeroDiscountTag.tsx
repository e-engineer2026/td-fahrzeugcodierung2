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
      <svg viewBox="0 0 120 175" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="td-tag-red" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d24a3b"/><stop offset=".46" stopColor="#a61921"/><stop offset="1" stopColor="#630e19"/></linearGradient>
          <linearGradient id="td-tag-ribbon" x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#51331e"/><stop offset=".35" stopColor="#b08050"/><stop offset=".62" stopColor="#88603d"/><stop offset="1" stopColor="#4a301e"/></linearGradient>
          <linearGradient id="td-tag-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1c9"/><stop offset=".45" stopColor="#bb8a45"/><stop offset=".7" stopColor="#f8dca1"/><stop offset="1" stopColor="#89602e"/></linearGradient>
          <pattern id="td-tag-weave" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H3M.5 0V3" stroke="#f3d9b8" strokeWidth=".35" opacity=".32"/></pattern>
          <pattern id="td-tag-grain" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1L2 0M3 4L5 3M1 3L2 2" stroke="#fff" strokeWidth=".4" opacity=".12"/><path d="M1 5L3 3" stroke="#30060a" strokeWidth=".5" opacity=".18"/></pattern>
        </defs>
        <g className="td-tag-vehicle-loop" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M56 49 C98 39 134 50 177 29 C220 8 247 1 270 4 C297 7 295 30 277 32 C252 35 246 10 270 4 C236 9 216 27 179 40 C130 58 93 47 56 49" stroke="#38251a" strokeWidth="9" opacity=".34" transform="translate(1 2)"/>
          <path d="M56 49 C98 39 134 50 177 29 C220 8 247 1 270 4 C297 7 295 30 277 32 C252 35 246 10 270 4 C236 9 216 27 179 40 C130 58 93 47 56 49" stroke="url(#td-tag-ribbon)" strokeWidth="7"/>
          <path d="M56 49 C98 39 134 50 177 29 C220 8 247 1 270 4 C297 7 295 30 277 32 C252 35 246 10 270 4 C236 9 216 27 179 40 C130 58 93 47 56 49" stroke="#e8cba6" strokeWidth="1.2" strokeDasharray=".6 2.4" opacity=".7"/>
        </g>
        <g className="td-tag-hanging-body">
          <path d="M29 40L80 40 104 64 104 162Q104 169 97 169H14Q7 169 7 162V64Z" fill="#510b12" transform="translate(2 2)"/>
          <path d="M29 40L80 40 104 64 104 162Q104 169 97 169H14Q7 169 7 162V64Z" fill="url(#td-tag-red)" stroke="#79151c" strokeWidth="1.5"/>
          <path d="M29 40L80 40 104 64 104 162Q104 169 97 169H14Q7 169 7 162V64Z" fill="url(#td-tag-grain)"/>
          <path d="M31 46H77L98 67V160Q98 163 94 163H17Q13 163 13 159V67Z" fill="none" stroke="#e8c28c" strokeWidth="1.4" strokeDasharray="2.6 2.4" opacity=".88"/>
          <circle cx="56" cy="51" r="8" fill="url(#td-tag-gold)" stroke="#815629" strokeWidth="1"/>
          <circle cx="56" cy="51" r="4.3" fill="#41261a"/>
          <path d="M52 39Q48 45 51 51Q55 57 60 51Q64 45 60 40L56 42Q59 46 55 49Q52 46 56 41Z" fill="url(#td-tag-ribbon)"/>
          <path d="M48 30Q46 42 51 51Q55 57 60 51Q65 39 61 30L55 32Q58 42 55 48Q52 42 54 33Z" fill="url(#td-tag-weave)"/>
          <text x="55" y="87" textAnchor="middle" fill="#fff1d2" fontSize="17" fontFamily="Georgia, serif" fontStyle="italic">bis zu</text>
          <text x="55" y="125" textAnchor="middle" fill="#fff1d2" fontSize="35" fontFamily="Georgia, serif" fontWeight="bold">25%</text>
          <path d="M28 140Q54 133 81 140" fill="none" stroke="#ebcc91" strokeWidth="1.5" strokeLinecap="round"/>
        </g>
      </svg>
    </button>
    <div className="td-hero-discount-panel" id="td-hero-discount-details" hidden={!open}>
      <strong>Aktionsrabatt für alle: 10–25 %</strong>
      <p>Bis 31.01.2027</p>
      <div className="td-hero-discount-tiers">{tiers.map(([rate,amount])=><span key={rate}><b>{rate} %</b> ab {amount} €</span>)}</div>
      <p>Für alle Kunden vom 04.10.2026 bis einschließlich 31.01.2027, auch bei weiteren Buchungen. Der Rabatt wird automatisch im Konfigurator berücksichtigt. Eine erforderliche SFD1-Freischaltung zählt zum Auftragswert und wird mitrabattiert.</p>
      <a href="#fahrzeugauswahl" onClick={()=>{setPinned(false);setHovered(false);}}>Leistungen auswählen <ArrowRight aria-hidden="true"/></a>
    </div>
  </div>;
}

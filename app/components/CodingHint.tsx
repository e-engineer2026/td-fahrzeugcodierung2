"use client";

import { useId, useRef } from "react";
import type { UnifiedCodingEntry } from "../lib/codingDisplay";

export default function CodingHint({entry, remote = true}: {entry: UnifiedCodingEntry; remote?: boolean}) {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const rows = [
    ["Hardware", entry.hardware],
    ["Hinweise", entry.requirements],
    ["Diagnosezugang", remote && entry.interfaceInfo],
    ["Preis", entry.sfd === "Ja" && "Für die Freischaltung fallen einmalig 10 € an."],
  ] as const;
  if (!rows.some(([,value]) => value)) return null;
  return <>
    <button type="button" ref={anchor} popoverTarget={id}
      aria-label={"Hinweise zu " + entry.name}
      className="inline-flex h-7 w-7 items-center justify-center rounded-full align-middle text-xl font-black text-blue-700 hover:bg-blue-50 focus-visible:ring-2"
    >*</button>
    <span id={id} popover="auto" role="note"
      className="fixed m-0 overflow-visible rounded-xl border border-blue-200 bg-white p-3 text-left text-sm font-normal leading-5 text-slate-800 shadow-xl"
      style={{inset:"auto",width:"min(21rem, calc(100vw - 24px))",margin:0}}
      onToggle={event=>{
        const bubble = event.currentTarget;
        if (!bubble.matches(":popover-open") || !anchor.current) return;
        const rect = anchor.current.getBoundingClientRect();
        const center = rect.left + rect.width/2;
        const left = Math.max(12, Math.min(center-bubble.offsetWidth/2, window.innerWidth-bubble.offsetWidth-12));
        const above = rect.top > window.innerHeight-rect.bottom;
        bubble.style.left = left+"px";
        bubble.style.top = above ? "auto" : rect.bottom+6+"px";
        bubble.style.bottom = above ? window.innerHeight-rect.top+6+"px" : "auto";
        bubble.style.setProperty("--tail-x", (center-left-6)+"px");
        bubble.style.setProperty("--tail-y", above ? "calc(100% - 6px)" : "-6px");
        bubble.style.setProperty("--hint-height", Math.max(60,(above?rect.top:window.innerHeight-rect.bottom)-46)+"px");
      }}>
      <span aria-hidden="true" className="absolute h-3 w-3 rotate-45 bg-white" style={{left:"var(--tail-x)",top:"var(--tail-y)"}} />
      <span className="block space-y-2 overflow-auto" style={{maxHeight:"var(--hint-height)"}}>
        {rows.map(([label,value])=>value && <span key={label} className="block">
          <strong className="block text-blue-800">{label}</strong>
          {value.replace(/SFD\s*\(?[12]\)?-?Freischaltung/gi,"Freischaltung").replace(/SFD\s*\(?[12]\)?/gi,"Diagnoseschutz")}
        </span>)}
      </span>
    </span>
  </>;
}

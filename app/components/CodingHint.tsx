"use client";

import { useId, useRef } from "react";
import type { UnifiedCodingEntry } from "../lib/codingDisplay";

import { assistanceCategoryForCoding } from "../lib/assistanceCategories";
import { getCodingExample } from "./FunctionExample";
import Image from "next/image";

// Bei Assistenzsystemen gehören Bilder zu neuen Freischaltungen/Nachrüstungen,
// nicht zu reinen Einstellungs- oder Anpassungsfunktionen.
function mayShowAssistExample(entry: Pick<UnifiedCodingEntry, "uiGroup" | "name">): boolean {
  if (assistanceCategoryForCoding(entry) === "Anpassungen für Assistenzsysteme") return false;
  if (entry.uiGroup !== "Assistenz") return true;
  return /(nachrüst|nachruest|freischalt|aktivier)/i.test(entry.name)
    && !/(anpass|einstell|speicher|memory|deaktivier|abschalt|ausschalt|moduswechsel|warnung|vibration)/i.test(entry.name);
}

function codingExplanation(name: string): string | null {
  const rules: Array<[RegExp, string]> = [
    [/spiegel.*anklappen/i, "Klappt vorhandene elektrisch anklappbare Außenspiegel beim Verriegeln ein."],
    [/spiegelabsenkung/i, "Senkt den Beifahrerspiegel beim Rückwärtsfahren ab, sofern die Ausstattung es unterstützt."],
    [/auto.lock|auto.unlock/i, "Passt das automatische Ver- und Entriegeln der Türen an."],
    [/komfortblinken/i, "Passt die Anzahl der Blinkimpulse beim kurzen Antippen des Blinkerhebels an."],
    [/regenschließen/i, "Kann geöffnete Fenster bei erkanntem Regen schließen, wenn die Ausstattung es unterstützt."],
    [/coming.home|leaving.home/i, "Passt die Beleuchtung beim Verlassen oder Öffnen des Fahrzeugs an."],
    [/heckleuchten.*tagfahrlicht|tagfahrlicht.*heckleuchten/i, "Passt an, ob die Heckleuchten zusammen mit dem Tagfahrlicht leuchten."],
    [/zeigertest|staging/i, "Lässt die Instrumentenzeiger beim Start einmal ausschlagen."],
    [/fernlichtassistent/i, "Unterstützt das automatische Auf- und Abblenden des Fernlichts, wenn die Ausstattung es ermöglicht."],
    [/smartphone.navigation.*(aid|cockpit)|navigation.*active info display/i, "Zeigt unterstützte Smartphone-Navigation im digitalen Kombiinstrument an, sofern das Fahrzeug kompatibel ist."],
  ];
  return rules.find(([pattern]) => pattern.test(name))?.[1] ?? null;
}

function points(value: string) {
  return value.replace(/SFD\s*\(?[12]\)?-?Freischaltung/gi,"Freischaltung")
    .replace(/SFD\s*\(?[12]\)?/gi,"Diagnoseschutz")
    .split(/;\s*|\n+|\s*•\s*|(?<!\b[Bb]\.)(?<!\bz\.)(?<=[.!?])\s+(?=[A-ZÄÖÜ])/)
    .map(part => part.trim()).filter(Boolean);
}

export default function CodingHint({entry, remote = true, inline = false}: {inline?: boolean; entry: UnifiedCodingEntry; remote?: boolean}) {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const example = !entry.included && mayShowAssistExample(entry) ? getCodingExample(entry.name) : undefined;
  const hardware = Array.from(new Set([entry.hardware, example?.hardware].flatMap(v => v ? points(v) : [])));
  const rows = [
    ["Mögliche Änderungen", entry.included?.map(item=>item.name).join("\n")],
    ["Details", !entry.included && (example?.benefit || codingExplanation(entry.name))],
    ["Hardware", hardware.join("\n")],
    ["Hinweise", entry.requirements],
    ["Diagnosezugang", remote && entry.interfaceInfo],
    ["Preis", entry.sfd === "Ja" && "Für die Freischaltung fallen einmalig 10 € an."],
  ] as const;
  if (inline) return <details className="td-info">
    <summary aria-label={"Hinweise zu "+entry.name}>*</summary>
    {example && <Image src={`/function-examples/${example.image}.webp`} alt={example.alt} width={1200} height={800} loading="lazy" unoptimized className="rounded-lg" />}
    {!rows.some(([,value])=>value) && <p>{entry.uiGroup} · {entry.name}</p>}
    {rows.map(([label,value])=>value && <div key={label}>
      <strong>{label}</strong>
      {points(value).map((part,i)=><p key={i}>{part}</p>)}
    </div>)}
    <p>{remote?"Per Remote":"Vor Ort in Leipzig"} · {entry.price} €</p>
  </details>;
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
        {example && <Image src={`/function-examples/${example.image}.webp`} alt={example.alt}
          width={1200} height={800} loading="lazy" unoptimized
          className="block h-auto w-full rounded-lg" />}
        {rows.map(([label,value])=>value && <span key={label} className="block">
          <strong className="block text-blue-800">{label}</strong>
          <span role="list" className="block space-y-1">
            {points(value).map((part,i) => <span key={i} role="listitem" className="flex gap-2">
              <span aria-hidden="true" className="text-blue-700">•</span><span>{part}</span>
            </span>)}
          </span>
        </span>)}
      </span>
    </span>
  </>;
}

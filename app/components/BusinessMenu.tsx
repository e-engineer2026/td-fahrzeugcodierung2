"use client";
import { Handshake, LogIn, Wrench, CarFront, Building2, ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";

export default function BusinessMenu() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: Event) => {
      if (menu.current && event.target instanceof Node && !menu.current.contains(event.target))
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  return (
    <details className="td-business" ref={menu} onKeyDown={event => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }}>
      <summary className="td-header-icon" aria-label="Unternehmenspartner" title="Unternehmenspartner">
        <span><Building2 aria-hidden="true" /></span>
      </summary>
      <nav aria-label="Unternehmenspartner">
        <a href="/partner"><Handshake aria-hidden="true"/>Unternehmenspartner<ArrowRight aria-hidden="true"/></a>
        <a href="/partner/login"><LogIn aria-hidden="true"/>Partner-Login</a>
        <a href="/partner/werkstatt"><Wrench aria-hidden="true"/>Werkstätten</a>
        <a href="/partner/autohaendler"><CarFront aria-hidden="true"/>Autohändler</a>
        <a href="/partner/geschaeftskunden"><Building2 aria-hidden="true"/>Geschäftskunden</a>
      </nav>
    </details>
  );
}

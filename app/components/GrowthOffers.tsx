"use client";
import {useLivePrices} from "../lib/useLivePrices";
import {pricePackages} from "../lib/livePriceKeys";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import {growthServices,serviceHref,partnerHref} from "../lib/growthServices";

const visuals = [
  {title:"Gebrauchtwagen-Kaufprüfung", hint:"Auto-Scan, KM-Stand & Lackdicke"},
  {title:"Radio-Software retten", hint:"Für geeignete MIB-Systeme"},
  {title:"Anhängerkupplung codieren", hint:"Nur Software-Inbetriebnahme"},
  {title:"Fahrzeugdiagnose", hint:"Fehlerspeicher & Fehleranalyse"},
] as const;

export default function GrowthOffers({googleBusiness}:{googleBusiness:string}){
  const priceState=useLivePrices();
  const services=pricePackages(growthServices,priceState.prices??{});
  return <section className="td-container td-growth-bar" aria-label="Pauschalleistungen für alle Fahrzeuge">
    <details className="td-growth-disclosure">
      <summary className="td-growth-summary">
        <span><strong>Pauschalleistungen für alle Fahrzeuge</strong><small>4 Angebote · feste Preise</small></span>
        <ChevronDown className="td-growth-chevron" size={20} aria-hidden="true"/>
      </summary>
      <div className="td-growth-panel">
        <ul className="td-growth-list">
          {services.map((service,index)=>{
            const {title,hint}=visuals[index];
            return <li key={service.slug}><Link className="td-growth-service" href={serviceHref(service.slug)}>
              <span className="td-growth-image" data-motif={index}><Image src="/service-thumbnails.webp" alt="" width={224} height={172} loading="lazy" unoptimized className="td-growth-motifs"/></span>
              <span className="td-growth-service-copy"><strong>{title}</strong><small>{hint}</small><b>{priceState.prices?service.price+" €":" "}</b></span>
              <ArrowRight size={16} className="td-growth-arrow" aria-hidden="true"/>
            </Link></li>;
          })}
        </ul>
        <a className="td-growth-booking" href="/#pauschalleistungen">Pauschalleistungen auswählen &amp; Termin anfragen <ArrowRight size={16} aria-hidden="true"/></a>
        <div className="td-growth-links">
          <a href="https://wa.me/4915563047044" target="_blank" rel="noopener noreferrer">WhatsApp-Anfrage</a>
          <a href={googleBusiness} target="_blank" rel="noopener noreferrer">Google-Bewertungen</a>
          <Link href="/ratgeber">Ratgeber</Link>
          <Link href={partnerHref}>Werkstattpartner</Link>
        </div>
      </div>
    </details>
  </section>;
}

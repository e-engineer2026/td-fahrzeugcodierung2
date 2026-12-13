import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CarFront, ChevronDown, Radio, ScanLine, Wrench } from "lucide-react";
import {growthServices,serviceHref,partnerHref} from "../lib/growthServices";

const visuals = [
  {src:"/vehicle-images/logo-free/skoda/td-vehicle-octavia-5e.webp", Icon:CarFront, title:"Gebrauchtwagen-Kaufprüfung", hint:"Mit Auto-Scan, ohne Hebebühne"},
  {src:"/vehicle-images/logo-free/vw/graphitgrauer-golf-vii-auf-hellem-steinplatz.webp", Icon:Radio, title:"Radio-Software retten", hint:"Für geeignete MIB-Systeme"},
  {src:"/vehicle-images/logo-free/vw/graphitgrauer-passat-b9-auf-steinplatz.webp", Icon:Wrench, title:"Anhängerkupplung codieren", hint:"Nur Software-Inbetriebnahme"},
  {src:"/hero-a6-winter.webp", Icon:ScanLine, title:"Fahrzeugdiagnose", hint:"Fehlerspeicher & Fehleranalyse"},
] as const;

export default function GrowthOffers({googleBusiness}:{googleBusiness:string}){
  return <aside className="td-growth-sidebar" aria-label="Weitere Leistungen">
    <details className="td-growth-disclosure">
      <summary className="td-growth-summary">
        <span><strong>Weitere Leistungen</strong><small>4 Angebote · feste Preise</small></span>
        <ChevronDown className="td-growth-chevron" size={20} aria-hidden="true"/>
      </summary>
      <div className="td-growth-panel">
        <ul className="td-growth-list">
          {growthServices.map((service,index)=>{
            const {src,Icon,title,hint}=visuals[index];
            return <li key={service.slug}><Link className="td-growth-service" href={serviceHref(service.slug)}>
              <span className="td-growth-image"><Image src={src} alt="" fill sizes="100px" loading="lazy"/><span className="td-growth-image-icon"><Icon size={16} aria-hidden="true"/></span></span>
              <span className="td-growth-service-copy"><strong>{title}</strong><small>{hint}</small><b>{service.price} €</b></span>
              <ArrowRight size={16} className="td-growth-arrow" aria-hidden="true"/>
            </Link></li>;
          })}
        </ul>
        <div className="td-growth-links">
          <a href="https://wa.me/4915563047044" target="_blank" rel="noopener noreferrer">WhatsApp-Anfrage</a>
          <a href={googleBusiness} target="_blank" rel="noopener noreferrer">Google-Bewertungen</a>
          <Link href="/ratgeber">Ratgeber</Link>
          <Link href={partnerHref}>Werkstattpartner</Link>
        </div>
      </div>
    </details>
  </aside>;
}

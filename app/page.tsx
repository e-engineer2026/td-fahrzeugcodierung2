import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, LockKeyhole, Mail, MapPin, MessageCircle } from "lucide-react";
import AccountMenu from "./components/AccountMenu";
import BookingConfigurator from "./components/BookingConfigurator";
import ContactBox from "./components/ContactBox";
import BusinessRatingBadge from "./components/BusinessRatingBadge";
import SelectedVehicleHeader from "./components/SelectedVehicleHeader";
import HeaderBookingSummary from "./components/HeaderBookingSummary";

import HomeMenu from "./components/HomeMenu";
import HomeVehicleFinder from "./components/HomeVehicleFinder";
import UpcomingAppointments from "./components/UpcomingAppointments";
import HeroVehicleCarousel from "./components/HeroVehicleCarousel";
import VehicleSelectionBridge from "./components/VehicleSelectionBridge";
import "./redesign.css";
import "./finish.css";
import BusinessMenu from "./components/BusinessMenu";
import "./business.css";

const whatsapp = "https://wa.me/4915563047044";

const googleBusiness = "https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU";
const googleReview = "https://search.google.com/local/writereview?placeid=ChIJbx46otT5pkcRX9IqdbeMmdU";
export default function Home() {
  return <main className="td-home">
    <VehicleSelectionBridge />
    <a href="#fahrzeugauswahl" className="td-skip">Direkt zur Fahrzeugauswahl</a>
    <header className="td-header">
      <div className="td-container td-header-inner">
        <div className="td-brand td-header-brand"><Link href="/" className="td-logo-shine" aria-label="TD Fahrzeugcodierung – Startseite"><Image src="/td-logo-status.webp" alt="TD" width={225} height={80} sizes="(max-width: 600px) 68px, 94px" priority /></Link><span className="td-brand-text"><span className="td-brand-title-row"><Link href="/">Fahrzeugcodierung</Link></span><span className="td-brand-location">Leipzig-Süd</span></span></div>
        <BusinessRatingBadge profileUrl={googleBusiness} />
        <nav className="td-desktop-nav" aria-label="Hauptnavigation"><Link href="/" aria-current="page">Startseite</Link><Link href="/codieranleitungen" className="inline-flex items-center gap-1.5"><LockKeyhole size={17} aria-hidden="true" />PDF-Anleitungen</Link><Link href="/fahrzeug-kompatibilitaetscheck">Kompatibilitätscheck</Link><Link href="/wissenswertes" prefetch={false}>Wissenswertes</Link><a href="#kontakt">Kontakt</a></nav>
        <div className="td-header-actions"><BusinessMenu /><AccountMenu /><HeaderBookingSummary /><a className="td-whatsapp-outline" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />WhatsApp</a><HomeMenu /></div>
      </div>

      <SelectedVehicleHeader />
    </header>

    <section className="td-hero" aria-labelledby="home-title">
      <HeroVehicleCarousel />
      <a className="td-sfd-stamp" href="/sfd-freischaltung-leipzig" title="SFD2 bei ausgewählten Modellen – Voraussetzungen prüfen">
        <b>SFD2-Fahrzeuge</b>
        <span>ab Bj. 2024</span>
        <strong>Modell prüfen</strong>
      </a>
      <div className="td-leipzig-skyline" aria-hidden="true"><Image src="/leipzig-skyline.webp" alt="" fill sizes="100vw" loading="lazy" /></div>
      <div className="td-container td-hero-inner"><div className="td-hero-copy">
        <h1 id="home-title" className="sr-only">Fahrzeugcodierung und Diagnose in Leipzig für VW, Audi, Škoda, SEAT, CUPRA, BMW und MINI</h1>
        <div className="td-hero-actions">
          <a className="td-quiet-link" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />Frage per WhatsApp stellen</a>
        </div>
      </div></div>
    </section>


    <section id="fahrzeugauswahl" className="td-container td-finder-wrap" aria-label="Zum Fahrzeugkonfigurator"><HomeVehicleFinder /></section>

    <section id="buchen" className="td-container td-booking-area" aria-label="Fahrzeugcodierungen auswählen" tabIndex={-1}>
      <BookingConfigurator integrated />
    </section>


    <UpcomingAppointments />
    <section className="td-container py-3" aria-labelledby="td-discover">
      <h2 className="mb-2 text-lg font-bold leading-tight" id="td-discover">Neue und beliebte Funktionen:</h2>
      <div className="grid gap-2 lg:grid-cols-3">
        {[
          ["/sfd-freischaltung-leipzig","Neu: SFD2 Codierung"],
          ["/carplay-freischalten-leipzig","Apple CarPlay & Android Auto"],
          [whatsapp + "?text=" + encodeURIComponent("Hallo, ist AppConnect im digitalen Cockpit bei meinem Fahrzeug möglich?"), "Neu: AppConnect (CarPlay/Android Auto) via DigitalDisplay"],
          [whatsapp + "?text=" + encodeURIComponent("Hallo, ich interessiere mich für LED-Heckleuchten-Standlicht am Tag. Ist das bei meinem Fahrzeug möglich?"), "LED-Heckleuchten-Standlicht am Tag"],
          [whatsapp + "?text=" + encodeURIComponent("Hallo, kann ich bei meinem Fahrzeug AppConnect über WLAN aktivieren lassen?"), "Neu: WiFi AppConnect aktivieren"],
          ["/ratgeber","Ratgeber"]
        ].map(([href,name])=>(
          <Link key={href} href={href} prefetch={false} className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-slate-400/40 px-3 py-2 text-sm hover:underline">
            <strong>{name.startsWith("Neu: ") ? <><span className="td-tag">Neu</span>{name.slice(5)}</> : name}</strong><span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
    <section className="td-container td-biz-card">
      <h2>Unternehmenspartner</h2>
      <p>TD übernimmt Diagnose, Codierung und Kaufprüfung direkt in Ihrem Betrieb in Leipzig und Umgebung.</p>
      <strong>20 % Vermittlungsprovision · Keine laufenden Gebühren</strong>
      <div><a href="/partner#bereiche">Bereich auswählen →</a><a href="/partner/login">Partner-Login</a></div>
    </section>
    <ContactBox homeReviewUrl={googleReview} homeProfileUrl={googleBusiness} />

    <section id="faq" className="td-container py-4" aria-label="Wissenswertes"><Link href="/wissenswertes" prefetch={false} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-blue-800"><span className="flex min-w-0 items-center gap-3"><span><strong className="block">Häufige Fragen &amp; Wissenswertes</strong></span></span><ArrowRight size={18} className="shrink-0" aria-hidden="true"/></Link></section>

    <footer className="td-footer">
      <div className="td-container">
        <div className="td-footer-main">
          <Link href="/" className="td-brand" aria-label="TD Fahrzeugcodierung – Startseite"><Image src="/td-logo-status.webp" alt="TD" width={225} height={80} sizes="68px" /><span>Fahrzeugcodierung</span></Link>

        </div>
        <details className="td-footer-more">
          <summary>Kontakt &amp; weitere Links <ChevronDown aria-hidden="true" size={18} /></summary>
          <div className="td-footer-content">
            <a className="td-footer-email" href="mailto:info@td-fahrzeugcodierung.de">
              <Mail aria-hidden="true" size={16} />info@td-fahrzeugcodierung.de
            </a>
            <nav className="td-footer-services" aria-label="Leistungen und Marken">
              <Link href="/fahrzeuge">Fahrzeuge &amp; Preise</Link>
              <Link href="/ahk-codierung-taucha">AHK-Codierung für Taucha</Link>
              <Link href="/gebrauchtwagencheck-markkleeberg">Gebrauchtwagencheck für Markkleeberg</Link>
              <Link href="/empfehlung">Mit Empfehlung buchen</Link>
              <Link href="/codieranleitungen/vze-modelle">VZE-Anleitungen nach Modell</Link>
              <Link href="/fahrzeugcodierung-leipzig">Fahrzeugcodierung Leipzig</Link>
              <Link href="/vw-codierung-leipzig">VW</Link>
              <Link href="/audi-codierung-leipzig">Audi</Link>
              <Link href="/skoda-codierung-leipzig">Škoda</Link>
              <Link href="/seat-codierung-leipzig">SEAT</Link>
              <Link href="/cupra-codierung-leipzig">CUPRA</Link>
              <Link href="/partner#bereiche">Unternehmenspartner</Link>
              <Link href="/ratgeber">Ratgeber</Link>
              <Link href="/vcds-codierung-leipzig">VCDS</Link>
              <Link href="/vcp-codierung-leipzig">VCP</Link>
              <Link href="/schluessel-anlernen-leipzig">Schlüssel anlernen</Link>
              <Link href="/remote-fahrzeugcodierung">Remote</Link>
              <a href={googleBusiness} target="_blank" rel="noreferrer">Google-Profil</a>
            </nav>
          </div>
        </details>
        <div className="td-footer-bottom">
          <span>© 2026 TD Fahrzeugcodierung</span>
          <nav aria-label="Rechtliche Informationen"><Link href="/partner">Unternehmenspartner</Link><Link href="/impressum">Impressum</Link><Link href="/bildnachweise">Bildnachweise</Link><Link href="/datenschutz">Datenschutz</Link><Link href="/widerruf">Widerruf</Link><Link href="/agb">AGB</Link></nav>
        </div>
      </div>
    </footer>
  </main>;
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ChevronDown, LockKeyhole, MapPin, MessageCircle, Star } from "lucide-react";
import AccountMenu from "./components/AccountMenu";
import ArrivalGuide from "./components/ArrivalGuide";
import BookingConfigurator from "./components/BookingConfigurator";
import ContactBox from "./components/ContactBox";
import HeaderBookingSummary from "./components/HeaderBookingSummary";
import SelectedVehicleHeader from "./components/SelectedVehicleHeader";
import HomeMenu from "./components/HomeMenu";
import HomeVehicleFinder from "./components/HomeVehicleFinder";
import UpcomingAppointments from "./components/UpcomingAppointments";
import HeroVehicleCarousel from "./components/HeroVehicleCarousel";
import VehicleSelectionBridge from "./components/VehicleSelectionBridge";
import "./redesign.css";

const whatsapp = "https://wa.me/4915563047044";
const maps = "https://www.google.com/maps/search/?api=1&query=51.323915%2C12.375662";
const googleBusiness = "https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU";
const googleReview = "https://search.google.com/local/writereview?placeid=ChIJbx46otT5pkcRX9IqdbeMmdU";
export default function Home() {
  return <main className="td-home">
    <VehicleSelectionBridge />
    <a href="#fahrzeugauswahl" className="td-skip">Direkt zur Fahrzeugauswahl</a>
    <header className="td-header">
      <div className="td-container td-header-inner">
        <div className="td-brand td-header-brand"><Link href="/" className="td-logo-shine" aria-label="TD Fahrzeugcodierung – Startseite"><Image src="/td-logo-status.webp" alt="TD" width={225} height={80} sizes="(max-width: 600px) 68px, 94px" priority /></Link><span className="td-brand-text"><span className="td-brand-title-row"><Link href="/">Fahrzeugcodierung</Link><a href={googleBusiness} className="td-top-google-rating" target="_blank" rel="noopener noreferrer" aria-label="Google-Bewertung: 5 von 5 Sternen bei 10 Rezensionen, Stand 5. Dezember 2026" title="Google: 5,0 von 5 bei 10 Rezensionen · Stand 05.12.2026"><Star aria-hidden="true"/><span><strong>5.0</strong></span></a></span><span className="td-brand-location">Leipzig-Süd - Remote deutschlandweit</span></span></div>
        <nav className="td-desktop-nav" aria-label="Hauptnavigation"><Link href="/" aria-current="page">Startseite</Link><Link href="/codieranleitungen" className="inline-flex items-center gap-1.5"><LockKeyhole size={17} aria-hidden="true" />PDF-Anleitungen</Link><Link href="/fahrzeug-kompatibilitaetscheck">Kompatibilitätscheck</Link><a href="#kontakt">Kontakt</a></nav>
        <div className="td-header-actions"><AccountMenu /><HeaderBookingSummary /><a className="td-whatsapp-outline" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />WhatsApp</a><HomeMenu /></div>
      </div>
      <SelectedVehicleHeader />
    </header>
    <div className="td-booking-strip"><div className="td-container td-booking-strip-inner"><a href="#fahrzeugauswahl" className="td-online-booking-link"><CalendarCheck aria-hidden="true"/><span className="td-online-booking-copy"><strong>Online-Buchungssystem <span className="td-booking-new">NEU</span></strong></span><ArrowRight className="td-online-booking-arrow" aria-hidden="true"/></a></div></div>


    <section className="td-hero" aria-labelledby="home-title">
      <HeroVehicleCarousel />
      <div className="td-leipzig-skyline" aria-hidden="true"><Image src="/leipzig-skyline.webp" alt="" fill sizes="100vw" preload /></div>
      <div className="td-container td-hero-inner"><div className="td-hero-copy">
        <h1 id="home-title" className="sr-only">TD Fahrzeugcodierung</h1>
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
    <ContactBox homeReviewUrl={googleReview} homeProfileUrl={googleBusiness} />

    <section id="faq" className="td-faq-section" aria-labelledby="faq-title"><div className="td-container td-faq"><div className="td-faq-heading"><p className="td-eyebrow">Gut zu wissen</p><h2 id="faq-title">Häufige Fragen</h2></div><div className="td-faq-list">
      <details><summary>Wo parke ich bei einem Vor-Ort-Termin?<ChevronDown aria-hidden="true" /></summary><ArrivalGuide /></details>
      <details><summary>Was brauche ich für eine Remote-Codierung?<ChevronDown aria-hidden="true" /></summary><p>Ein eigenes kompatibles Diagnoseinterface (zum Beispiel VCDS, VCP oder OBD11), einen Windows-PC/Laptop am Fahrzeug, eine stabile Internetverbindung und die vereinbarte Remote-Software. Interface, Software und eine geeignete Spannungsversorgung stimmen wir vorher ab.</p></details>
      <details><summary>Sind alle Funktionen bei meinem Fahrzeug möglich?<ChevronDown aria-hidden="true" /></summary><p>Die Möglichkeiten hängen von Hardware, Steuergeräten, Softwarestand und Ausstattung ab. Die Machbarkeit wird vor der Durchführung geprüft. Für Fahrzeuge mit SFD2 / UNECE bieten wir keine Codierungen an.</p></details>
      <details><summary>Wie funktioniert der Aktionsrabatt?<ChevronDown aria-hidden="true" /></summary><p>Alle Kunden erhalten ohne Anmeldung 10 % ab 50 €, 15 % ab 100 €, 20 % ab 150 € und 25 % ab 200 € Auftragswert – auch bei weiteren Buchungen. Der Rabatt wird im Konfigurator automatisch berücksichtigt. Die Aktion gilt vom 04.10.2026 bis einschließlich 31.01.2027. Eine erforderliche SFD1-Freischaltung zählt zum Auftragswert und wird mitrabattiert.</p></details>
      <details><summary>Wie kann ich bezahlen?<ChevronDown aria-hidden="true" /></summary><p>Vor Ort im Voraus per PayPal oder direkt beim Termin bar, per PayPal oder per Sofortüberweisung. Bei Remote-Aufträgen per PayPal: 70 % vor Beginn und 30 % nach Durchführung der vereinbarten Arbeiten.</p></details>
          <details><summary>Wie buche ich einen Termin?<ChevronDown aria-hidden="true" /></summary><p>Wähle Marke, Modell, Baujahr und die gewünschten Codierungen aus. Danach kannst du die Kosten einsehen und einen verfügbaren Termin online buchen.</p></details>
      <details><summary>Wie lange dauert eine Codierung?<ChevronDown aria-hidden="true" /></summary><p>Das hängt von der Anzahl der Funktionen, dem Fahrzeug und dem Diagnoseaufwand ab. Bei umfangreichen Änderungen stimmen wir den Zeitbedarf vorab ab.</p></details>
      <details><summary>Was bedeutet SFD und SFD2?<ChevronDown aria-hidden="true" /></summary><p>SFD ist ein Zugriffsschutz für bestimmte Steuergeräte. Bei erforderlicher SFD1-Freischaltung fallen zusätzlich 10 € an. SFD2-geschützte Codierungen bieten wir nicht an. Bei neueren Fahrzeugen ist eine technische Vorprüfung erforderlich.</p></details>
      <details><summary>Kann ich mehrere Codierungen kombinieren?<ChevronDown aria-hidden="true" /></summary><p>Ja. Im Konfigurator kannst du mehrere Funktionen auswählen. Gesamtpreis und ein gegebenenfalls gültiger Aktionsrabatt werden automatisch berechnet.</p></details>
      <details><summary>Sind Nachrüstungen möglich?<ChevronDown aria-hidden="true" /></summary><p>Wähle dein Fahrzeug und anschließend Nachrüstung. Wir prüfen die vorhandene Hardware, den Softwarestand und den Aufwand vor einem verbindlichen Angebot.</p></details>
      <details><summary>Kann ich mein Fahrzeug selbst codieren?<ChevronDown aria-hidden="true" /></summary><p>Unter PDF-Anleitungen findest du verfügbare fahrzeugbezogene Anleitungen. Prüfe vorab die Voraussetzungen, den Softwarestand und das benötigte Diagnosewerkzeug.</p></details>
      <details><summary>Kann man Codierungen rückgängig machen?<ChevronDown aria-hidden="true" /></summary><p>Viele reine Codierungsänderungen lassen sich zurücksetzen. Bei Parametrierungen, Softwareänderungen oder Nachrüstungen ist das nicht immer ohne zusätzlichen Aufwand möglich.</p></details>
      <details><summary>Was passiert bei einem Softwareupdate?<ChevronDown aria-hidden="true" /></summary><p>Ein Herstellerupdate kann geänderte Einstellungen überschreiben. Ob eine erneute Codierung möglich ist, hängt vom neuen Softwarestand und Zugriffsschutz ab.</p></details>
      <details><summary>Beeinflussen Codierungen Garantie oder Zulassung?<ChevronDown aria-hidden="true" /></summary><p>Änderungen können je nach Funktion Auswirkungen auf Garantieansprüche, Gewährleistung oder die Zulässigkeit im Straßenverkehr haben. Die konkrete Änderung muss individuell geprüft werden.</p></details>
      <details><summary>Kann ich eine Diagnose buchen?<ChevronDown aria-hidden="true" /></summary><p>Ja. Eine Fahrzeugdiagnose vor Ort in Leipzig-Süd kostet 39 €. Über Termin buchen kannst du die Diagnose auswählen oder uns direkt kontaktieren.</p></details>
</div></div></section>

    <footer className="td-footer"><div className="td-container"><div className="td-footer-main"><Link href="/" className="td-brand" aria-label="TD Fahrzeugcodierung – Startseite"><Image src="/td-logo-status.webp" alt="TD" width={225} height={80} sizes="68px" /><span>Fahrzeugcodierung</span></Link><a href={maps} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" />Kundenparkplatz gegenüber · Schenkendorfstraße 33</a><a href="mailto:info@td-fahrzeugcodierung.de">info@td-fahrzeugcodierung.de</a></div><nav className="td-footer-services" aria-label="Leistungen und Marken"><Link href="/fahrzeuge">Fahrzeuge &amp; Preise</Link><Link href="/fahrzeugcodierung-leipzig">Fahrzeugcodierung Leipzig</Link><Link href="/vw-codierung-leipzig">VW</Link><Link href="/audi-codierung-leipzig">Audi</Link><Link href="/skoda-codierung-leipzig">Škoda</Link><Link href="/seat-codierung-leipzig">SEAT</Link><Link href="/cupra-codierung-leipzig">CUPRA</Link><Link href="/ratgeber">Ratgeber</Link><Link href="/vcds-codierung-leipzig">VCDS</Link><Link href="/vcp-codierung-leipzig">VCP</Link><Link href="/schluessel-anlernen-leipzig">Schlüssel anlernen</Link><Link href="/remote-fahrzeugcodierung">Remote</Link><a href={googleBusiness} target="_blank" rel="noreferrer">Google-Profil</a></nav><div className="td-footer-bottom"><span>© 2026 TD Fahrzeugcodierung</span><nav aria-label="Rechtliche Informationen"><Link href="/impressum">Impressum</Link><Link href="/bildnachweise">Bildnachweise</Link><Link href="/datenschutz">Datenschutz</Link><Link href="/widerruf">Widerruf</Link><Link href="/agb">AGB</Link></nav></div></div></footer>
  </main>;
}

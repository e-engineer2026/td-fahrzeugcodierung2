import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import ArrivalGuide from "../components/ArrivalGuide";
import "../redesign.css";

export const metadata: Metadata = {
  title: "Wissenswertes",
  alternates: { canonical: "/wissenswertes" },
};

export default function KnowledgePage() {
  return <main className="td-home min-h-[70vh]">
    <div className="td-container py-6 sm:py-10">
      <nav className="flex flex-wrap gap-4 text-sm font-bold text-blue-700" aria-label="Zurück">
        <Link href="/">← Startseite</Link><Link href="/konto">Mein Konto</Link>
      </nav>
      <h1 className="mt-5 text-3xl font-black">Wissenswertes</h1>
    </div>
    <section className="td-faq-section" aria-labelledby="faq-title"><div className="td-container td-faq"><div className="td-faq-heading"><h2 id="faq-title">Häufige Fragen</h2></div><div className="td-faq-list">
      <details><summary>Wo parke ich bei einem Vor-Ort-Termin?<ChevronDown aria-hidden="true" /></summary><ArrivalGuide /></details>
      <details><summary>Was brauche ich für eine Remote-Codierung?<ChevronDown aria-hidden="true" /></summary><p>Ein eigenes kompatibles Diagnoseinterface (zum Beispiel VCDS, VCP oder OBD11), einen Windows-PC/Laptop am Fahrzeug, eine stabile Internetverbindung und die vereinbarte Remote-Software. Interface, Software und eine geeignete Spannungsversorgung stimmen wir vorher ab.</p></details>
      <details><summary>Sind alle Funktionen bei meinem Fahrzeug möglich?<ChevronDown aria-hidden="true" /></summary><p>Die Möglichkeiten hängen von Hardware, Steuergeräten, Softwarestand und Ausstattung ab. Wähle die passende Modellvariante und das Baujahr. Über das Sternchen siehst du die Voraussetzungen und die enthaltenen Einstellungen.</p></details>
      <details><summary>Wie funktioniert der Aktionsrabatt?<ChevronDown aria-hidden="true" /></summary><p>Alle Kunden erhalten ohne Anmeldung 10 % ab 50 €, 15 % ab 100 €, 20 % ab 150 € und 25 % ab 200 € Auftragswert – auch bei weiteren Buchungen. Der Rabatt wird im Konfigurator automatisch berücksichtigt. Die Aktion gilt vom 04.10.2026 bis einschließlich 31.01.2027. Eine erforderliche SFD1-Freischaltung zählt zum Auftragswert und wird mitrabattiert.</p></details>
      <details><summary>Wie kann ich bezahlen?<ChevronDown aria-hidden="true" /></summary><p>Vor Ort im Voraus per PayPal oder direkt beim Termin bar, per PayPal oder per Sofortüberweisung. Bei Remote-Aufträgen per PayPal: 70 % vor Beginn und 30 % nach Durchführung der vereinbarten Arbeiten.</p></details>
          <details><summary>Wie buche ich einen Termin?<ChevronDown aria-hidden="true" /></summary><p>Wähle Marke, Modell, Baujahr und die gewünschten Codierungen aus. Am Ende wählst du einen Termin in Leipzig oder per Remote. Der Termin wird persönlich bestätigt.</p></details>
      <details><summary>Wie lange dauert eine Codierung?<ChevronDown aria-hidden="true" /></summary><p>Das hängt von der Anzahl der Funktionen, dem Fahrzeug und dem Diagnoseaufwand ab. Bei umfangreichen Änderungen stimmen wir den Zeitbedarf vorab ab.</p></details>
      <details><summary>Was bedeutet SFD und SFD2?<ChevronDown aria-hidden="true" /></summary><p>SFD ist ein Zugriffsschutz für bestimmte Steuergeräte. Bei erforderlicher SFD1-Freischaltung fallen zusätzlich 10 € an. Für ausgewählte SFD2-Varianten findest du passende Funktionen direkt in der Codierliste.</p></details>
      <details><summary>Kann ich mehrere Codierungen kombinieren?<ChevronDown aria-hidden="true" /></summary><p>Ja. Bei einem Paket gilt der angezeigte Preis einmal für alle enthaltenen Einstellungen. Im Konfigurator kannst du mehrere Funktionen auswählen. Gesamtpreis und ein gegebenenfalls gültiger Aktionsrabatt werden automatisch berechnet.</p></details>
      <details><summary>Sind Nachrüstungen möglich?<ChevronDown aria-hidden="true" /></summary><p>Wähle dein Fahrzeug und anschließend Nachrüstung. Wir prüfen die vorhandene Hardware, den Softwarestand und den Aufwand vor einem verbindlichen Angebot.</p></details>
      <details><summary>Kann ich mein Fahrzeug selbst codieren?<ChevronDown aria-hidden="true" /></summary><p>Unter PDF-Anleitungen findest du verfügbare fahrzeugbezogene Anleitungen. Prüfe vorab die Voraussetzungen, den Softwarestand und das benötigte Diagnosewerkzeug.</p></details>
      <details><summary>Kann man Codierungen rückgängig machen?<ChevronDown aria-hidden="true" /></summary><p>Viele reine Codierungsänderungen lassen sich zurücksetzen. Bei Parametrierungen, Softwareänderungen oder Nachrüstungen ist das nicht immer ohne zusätzlichen Aufwand möglich.</p></details>
      <details><summary>Was passiert bei einem Softwareupdate?<ChevronDown aria-hidden="true" /></summary><p>Ein Herstellerupdate kann geänderte Einstellungen überschreiben. Ob eine erneute Codierung möglich ist, hängt vom neuen Softwarestand und Zugriffsschutz ab.</p></details>
      <details><summary>Beeinflussen Codierungen Garantie oder Zulassung?<ChevronDown aria-hidden="true" /></summary><p>Änderungen können je nach Funktion Auswirkungen auf Garantieansprüche, Gewährleistung oder die Zulässigkeit im Straßenverkehr haben. Die konkrete Änderung muss individuell geprüft werden.</p></details>
      <details><summary>Kann ich eine Diagnose buchen?<ChevronDown aria-hidden="true" /></summary><p>Ja. Eine Fahrzeugdiagnose vor Ort in Leipzig-Süd kostet 39 €. Über Termin buchen kannst du die Diagnose auswählen oder uns direkt kontaktieren.</p></details>
</div></div></section>
  </main>;
}

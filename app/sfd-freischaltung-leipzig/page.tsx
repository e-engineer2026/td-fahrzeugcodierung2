import type { Metadata } from "next";
import SeoServicePage from "../components/SeoServicePage";

export const metadata: Metadata = {
  title: "SFD1-Freischaltung und SFD2-Codierung in Leipzig",
  description: "SFD2-Codierungen für ausgewählte VW, Audi, Škoda, SEAT und CUPRA in Leipzig. Funktionen für 15 €, 19 € oder 25 € auswählen und direkt buchen.",
  alternates: { canonical: "/sfd-freischaltung-leipzig" },
};

export default function Page() {
  return <SeoServicePage
    directBooking
    eyebrow="SFD1 · SFD2 · Leipzig"
    title="SFD-Freischaltung in Leipzig"
    intro="Wähle Marke, Modell und Baujahr. Bei unterstützten SFD2-Varianten findest du die verfügbaren Funktionen für 15 €, 19 € oder 25 € in der Codierliste. Der Warenkorb zeigt dir den Gesamtpreis inklusive Rabatt. Anschließend buchst du deinen Termin direkt online."
    benefits={["SFD1 bei unterstützten Fahrzeugen", "Vor Ort in Leipzig-Süd", "Nur im Zusammenhang mit zulässigen Diagnose- und Codierarbeiten", "Festpreise für ausgewählte SFD2-Funktionen"]}
    models={["VW Golf 8", "VW Passat B9", "Audi A3 8Y Facelift", "Škoda Kodiaq II", "Škoda Octavia IV", "Škoda Superb IV", "SEAT / CUPRA MQB evo"]}
    detailsTitle="Wann ist eine SFD-Freischaltung notwendig?"
    details={[
      "SFD schützt bei neueren VAG-Fahrzeugen bestimmte Diagnose-, Anpassungs- und Codierzugriffe. Ob eine Freischaltung erforderlich ist, hängt vom Fahrzeug, Steuergerät und gewünschten Eingriff ab.",
      "Die SFD1-Freischaltung ist kein eigenständiges Tuning, sondern kann eine technische Voraussetzung für die eigentliche Diagnose- oder Codierarbeit sein.",
      "Die verfügbaren Funktionen hängen von Modellvariante, Ausstattung und Softwarestand ab."
    ]}
    relatedLinks={[{href:"/#fahrzeugauswahl",label:"Funktionen wählen und Termin buchen",description:"Fahrzeug und Baujahr auswählen, dann Codierung öffnen."}]}
    faq={[
      { question: "Was ist SFD?", answer: "SFD ist ein Schutzmechanismus bei neueren Fahrzeugen des Volkswagen-Konzerns, der bestimmte Diagnose- und Änderungszugriffe absichert." },
      { question: "Was ist bei einem Fahrzeug mit SFD2 möglich?", answer: "Je nach Ausstattung kommen etwa Cockpitanzeigen oder Komfortfunktionen infrage. Der Diagnoseschutz bleibt bestehen." },
      { question: "Brauche ich SFD für jede Codierung?", answer: "Nein. Ob SFD benötigt wird, hängt von Fahrzeugplattform, Steuergerät und gewünschter Funktion ab." }
    ]}
  />;
}

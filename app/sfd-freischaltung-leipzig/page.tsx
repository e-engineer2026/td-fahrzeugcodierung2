import type { Metadata } from "next";
import SeoServicePage from "../components/SeoServicePage";

export const metadata: Metadata = {
  title: "SFD1 und Carista-Anpassungen für SFD2 in Leipzig",
  description: "Für VW, Audi, Škoda, SEAT und CUPRA in Leipzig SFD1 prüfen oder ausgewählte SFD2-Anpassungen mit Carista und Richtpreisen anfragen.",
  alternates: { canonical: "/sfd-freischaltung-leipzig" },
};

export default function Page() {
  return <SeoServicePage
    eyebrow="SFD1 · SFD2 · Leipzig"
    title="SFD-Freischaltung in Leipzig"
    intro="Bei neueren Fahrzeugen des Volkswagen-Konzerns können bestimmte Codierungen und Anpassungen durch SFD geschützt sein. Für unterstützte Fahrzeuge kann eine SFD1-Freischaltung im Zusammenhang mit der gewünschten Arbeit durchgeführt werden. Für ausgewählte SFD2-Fahrzeuge kannst du Carista-Anpassungen anfragen. Wähle im Konfigurator Modell, Baujahr und Codierung. Wir bestätigen die verfügbaren Funktionen und den Preis nach der Fahrzeugprüfung."
    benefits={["SFD1 bei unterstützten Fahrzeugen", "Vor Ort in Leipzig-Süd", "Nur im Zusammenhang mit zulässigen Diagnose- und Codierarbeiten", "Carista für ausgewählte SFD2-Varianten"]}
    models={["VW Golf 8", "VW Passat B9", "VW ID.-Modelle nach Prüfung", "Audi MQB evo nach Prüfung", "Škoda Octavia IV", "Škoda Superb IV", "SEAT / CUPRA MQB evo"]}
    detailsTitle="Wann ist eine SFD-Freischaltung notwendig?"
    details={[
      "SFD schützt bei neueren VAG-Fahrzeugen bestimmte Diagnose-, Anpassungs- und Codierzugriffe. Ob eine Freischaltung erforderlich ist, hängt vom Fahrzeug, Steuergerät und gewünschten Eingriff ab.",
      "Die SFD1-Freischaltung ist kein eigenständiges Tuning, sondern kann eine technische Voraussetzung für die eigentliche Diagnose- oder Codierarbeit sein.",
      "Vor dem Termin wird geprüft, ob das Fahrzeug unter SFD1 fällt und ob die gewünschte Funktion mit der vorhandenen Hardware und Software grundsätzlich umsetzbar ist."
    ]}
    relatedLinks={[{href:"/#fahrzeugauswahl",label:"SFD2-Anpassungen und Richtpreise ansehen",description:"Fahrzeug und Baujahr auswählen, dann Codierung öffnen."}]}
    faq={[
      { question: "Was ist SFD?", answer: "SFD ist ein Schutzmechanismus bei neueren Fahrzeugen des Volkswagen-Konzerns, der bestimmte Diagnose- und Änderungszugriffe absichert." },
      { question: "Was ist bei einem Fahrzeug mit SFD2 möglich?", answer: "Je nach Ausstattung kommen etwa Cockpitanzeigen oder Komfortfunktionen infrage. Die Freigabe erfolgt für die einzelne unterstützte Änderung über Carista. Der Diagnoseschutz bleibt bestehen." },
      { question: "Brauche ich SFD für jede Codierung?", answer: "Nein. Ob SFD benötigt wird, hängt von Fahrzeugplattform, Steuergerät und gewünschter Funktion ab." }
    ]}
  />;
}

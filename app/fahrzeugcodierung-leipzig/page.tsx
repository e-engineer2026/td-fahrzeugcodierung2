import {serviceLinks} from "../lib/searchServices";
import type { Metadata } from "next";
import SeoServicePage from "../components/SeoServicePage";
import { growthServices } from "../lib/growthServices";
import {readLivePrices} from "../lib/livePriceDb";
import {pricePackages} from "../lib/livePriceKeys";
export const dynamic="force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Fahrzeugcodierung Leipzig | Preise & Online-Termin | TD" },
  description: "VW, Audi, Škoda, SEAT und CUPRA in Leipzig-Süd codieren lassen. Einzelpreise vergleichen und online buchen. BMW und MINI separat anfragen.",
  alternates: { canonical: "/fahrzeugcodierung-leipzig" },
  openGraph: { type:"website", locale:"de_DE", siteName:"TD Fahrzeugcodierung", url:"/fahrzeugcodierung-leipzig", title:"Fahrzeugcodierung Leipzig | Preise & Online-Termin | TD", description:"VW, Audi, Škoda, SEAT und CUPRA in Leipzig-Süd codieren lassen. Einzelpreise vergleichen und online buchen. BMW und MINI separat anfragen.", images:[{url:"/td-hero-chrome-v2.webp"}] },
};

export default async function Page() {
  const prices=await readLivePrices().catch(()=>null);
  const list=prices?pricePackages(growthServices,prices):[];
  const priceLabel=(slug:string)=>{const entry=list.find(s=>s.slug===slug);return entry?" – "+entry.price+" €":""};
  return <SeoServicePage
    directBooking
    eyebrow="Leipzig-Süd"
    title="Fahrzeugcodierung in Leipzig"
    intro="Spiegel beim Abschließen anklappen oder den Weg zur Haustür beleuchten? Wähle dein Fahrzeug für die Einzelpreise. Vor dem Termin prüfen wir, was mit deiner Ausstattung möglich ist."
    modelLinks={[
      {label:"BMW & MINI",href:"/bmw-mini"},
      {label:"VW Passat B8",href:"/fahrzeuge/vw/passat-b8-3g-codierung"},
      {label:"Škoda Karoq",href:"/fahrzeuge/skoda/karoq-nu-codierung"},
      { label: "Audi A4 B9", href: "/fahrzeuge/audi/a4-s4-b9-codierung" },
      { label: "Octavia 3 Facelift", href: "/fahrzeuge/skoda/octavia-3-5e-facelift-codierung" },
      { label: "VW Golf 7", href: "/fahrzeuge/vw/golf-7-5g-codierung" },
      { label: "VW Golf 8", href: "/fahrzeuge/vw/golf-8-cd-codierung" },
    ]}
    benefits={["Vor Ort in Leipzig-Süd", "VW · Audi · Škoda · SEAT · CUPRA", "VCDS · VCP · ODIS je nach Aufgabe", "Einzelpreise und Gesamtsumme im Warenkorb"]}
    models={["VW Golf 7 / Golf 8", "VW Passat", "VW Tiguan", "Audi A3", "Audi A4 / A5", "Audi A6", "Škoda Octavia 3 / 4", "Škoda Superb", "SEAT Leon", "CUPRA Formentor"]}
    detailsTitle="Codierung, Diagnose und Anpassungen vor Ort"
    details={[
      "Zum Leistungsspektrum gehören Komfort-, Licht-, Infotainment- und Assistenzfunktionen, Anpassungen nach Nachrüstungen sowie Diagnose und Grundeinstellungen. Häufig angefragt werden Coming Home und Leaving Home, Spiegelanklappen und Spiegelabsenkung, Fensterkomfort, Tagfahrlicht, Zeigertest/Staging sowie – bei vorhandener kompatibler Hardware – Verkehrszeichenerkennung, Lane Assist und Fernlichtassistent.",
      "Welche Codierung tatsächlich möglich ist, hängt nicht nur vom Modellnamen ab. Entscheidend sind unter anderem Baujahr, Plattform, verbaute Steuergeräte, Softwarestand und die vorhandene Hardware. Deshalb wird vor jeder Änderung geprüft, ob die gewünschte Funktion technisch unterstützt wird und ob zusätzliche Voraussetzungen bestehen.",
      "Bei neueren VAG-Fahrzeugen können Schutzmechanismen wie SFD den Zugriff auf Anpassungskanäle einschränken. SFD1 wird bei geeigneten Fahrzeugen berücksichtigt. Für unterstützte SFD2-Varianten kannst du die Funktionen zum Festpreis auswählen und direkt buchen.",
      "Für viele Fahrzeuge sind die verfügbaren Leistungen direkt im Online-Konfigurator hinterlegt. Dort lassen sich Fahrzeug, Baujahr und gewünschte Codierungen auswählen. Der Preis wird transparent angezeigt; bei mehreren Codierungen wird die hinterlegte Rabattstaffel automatisch berücksichtigt.",
      "Neben Vor-Ort-Terminen in Leipzig-Süd ist für geeignete Fahrzeuge und Aufgaben auch Remote-Codierung möglich. Voraussetzung sind ein kompatibles Diagnoseinterface, eine stabile Verbindung und eine Funktion, die sich technisch sicher aus der Ferne durchführen lässt."
    ]}
    relatedLinks={[
      ...serviceLinks.filter(link=>!link.href.includes("/remote-")),
      { href: "/leistungen/gebrauchtwagen-kaufpruefung-leipzig", label: "Gebrauchtwagen-Kaufprüfung Leipzig"+priceLabel("gebrauchtwagen-kaufpruefung-leipzig"), description: "Auto-Scan, Kilometerstand-Plausibilität und Lackdickenmessung vor dem Kauf." },
      { href: "/leistungen/fahrzeugdiagnose-leipzig", label: "Fahrzeugdiagnose Leipzig"+priceLabel("fahrzeugdiagnose-leipzig"), description: "Fehlerspeicher auslesen, Fehlerbild bewerten und weitere Diagnoseschritte planen." },
      { href: "/leistungen/anhaengerkupplung-codieren-leipzig", label: "Anhängerkupplung codieren"+priceLabel("anhaengerkupplung-codieren-leipzig"), description: "Software-Inbetriebnahme einer bereits eingebauten Anhängerkupplung." },
      { href: "/leistungen/mib-radio-software-wiederherstellung", label: "MIB-Radio Software wiederherstellen"+priceLabel("mib-radio-software-wiederherstellung"), description: "Geeignete VAG-Infotainmentsysteme nach einem fehlgeschlagenen Update prüfen." },
      { href: "/vw-codierung-leipzig", label: "VW Codierung Leipzig", description: "Codierungen und Diagnose für Golf 5 bis 8, Passat, Tiguan, Polo, T-Roc und weitere VW-Modelle." },
      { href: "/audi-codierung-leipzig", label: "Audi Codierung Leipzig", description: "Audi-spezifische Codierungen, Anpassungen und Diagnose für A1, A3, A4, A5, A6, A7 und Q-Modelle." },
      { href: "/skoda-codierung-leipzig", label: "Škoda Codierung Leipzig", description: "Codierungen für Octavia 3 und 4, Superb, Fabia, Kodiaq, Karoq, Enyaq und weitere Baureihen." },
      { href: "/assistenzsysteme-codieren-leipzig", label: "Assistenzsysteme codieren", description: "Informationen zu VZE, Lane Assist, Fernlichtassistent und weiteren unterstützten Funktionen." },
      { href: "/vcds-codierung-leipzig", label: "VCDS Codierung Leipzig", description: "VCDS-basierte Anpassungen, Diagnose und technische Prüfung für viele VAG-Fahrzeuge." },
      { href: "/vcp-codierung-leipzig", label: "VCP Codierung Leipzig", description: "VCP für Codierung, Diagnose sowie geeignete Parametrierungs- und Flash-Aufgaben." },
      { href: "/schluessel-anlernen-leipzig", label: "Schlüssel anlernen Leipzig", description: "PIN/Login auslesen und passende Schlüssel an die Wegfahrsperre anlernen lassen." },
      { href: "/remote-fahrzeugcodierung", label: "Remote Fahrzeugcodierung", description: "Geeignete Codierungen deutschlandweit per Remote durchführen lassen." }
    ]}
    faq={[
      { question: "Wo findet die Fahrzeugcodierung in Leipzig statt?", answer: "Vor-Ort-Termine finden in Leipzig-Süd in der Schenkendorfstraße 33, 04275 Leipzig, nach Vereinbarung statt. Die Terminart und die benötigten Fahrzeugdaten werden bei der Buchung angezeigt." },
      { question: "Kann ich vorher sehen, was die Codierung kostet?", answer: "Ja. Im Konfigurator kannst du Fahrzeug, Baujahr und gewünschte Funktionen auswählen. Hinterlegte Einzelpreise und mögliche Rabatte bei mehreren Codierungen werden direkt berechnet." },
      { question: "Sind auch Diagnose und Grundeinstellungen möglich?", answer: "Ja. Je nach Fahrzeug und Steuergerät sind Diagnose, Fehlerspeicher-Auswertung, Grundeinstellungen und weitere Anpassungen möglich. Der konkrete Umfang wird fahrzeugbezogen geprüft." },
      { question: "Welche Marken werden unterstützt?", answer: "Der Schwerpunkt liegt auf Fahrzeugen des VAG-Konzerns: Volkswagen, Audi, Škoda, SEAT und CUPRA. Je nach Plattform kommen VCDS, VCP oder ODIS zum Einsatz." },
      { question: "Kann jede gewünschte Funktion einfach freigeschaltet werden?", answer: "Nein. Viele Funktionen setzen bestimmte Hardware, kompatible Steuergeräte oder passende Softwarestände voraus. Deshalb wird die Machbarkeit vor der Durchführung geprüft." },
      { question: "Ist auch eine Codierung ohne Termin vor Ort möglich?", answer: "Für technisch geeignete Aufgaben ist eine Remote-Codierung möglich. Ob dein Fahrzeug dafür geeignet ist, wird anhand von Modell, Baujahr, Diagnosehardware und gewünschter Funktion geprüft." }
    ]}
  />;
}

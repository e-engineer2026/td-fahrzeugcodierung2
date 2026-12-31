"use client";
import { useState, type ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  CarFront,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  KeyRound,
  MapPin,
  MonitorSmartphone,
  Phone,
  PlugZap,
  Radio,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import {
  growthServices,
  workshopServices,
  inspectionPrice,
} from "../lib/growthServices";
import { services, money } from "./model";

const items = [
  {
    group: "Werkstatt",
    icon: Activity,
    title: "Fahrzeugdiagnose",
    price: growthServices[3].price,
    what: "Die Diagnose umfasst das Auslesen der erreichbaren Steuergeräte, die Auswertung der Fehler und bei Bedarf eine Messwertprüfung.",
    need: "Warnmeldung, Zeitpunkt des Fehlers und bisherige Arbeiten.",
    limit:
      "Sie erhalten ein Diagnoseprotokoll und eine Empfehlung für die nächsten Prüfschritte. Mechanische Prüfungen sind separat nötig.",
  },
  {
    group: "Handel",
    icon: ClipboardCheck,
    title: "Kaufprüfung",
    price: inspectionPrice,
    what: "Die Kaufprüfung umfasst eine Lackschichtdickenmessung, einen Fahrzeugscan und einen Plausibilitätscheck der Laufleistung.",
    need: "Modell, Baujahr, angezeigter Kilometerstand und Termin für die Besichtigung.",
    limit:
      "Für VW, Audi, Škoda, SEAT und CUPRA vor Ort. Das Protokoll enthält Messwerte und Hinweise auf mögliche Nachlackierungen. Der KM-Check ist eine Plausibilitätsprüfung. Ein mechanisches Gutachten ist nicht enthalten.",
  },
  {
    group: "Nachrüstung",
    icon: PlugZap,
    title: "Anhängerkupplung",
    price: growthServices[2].price,
    what: "Die montierte Anhängerkupplung wird in die Fahrzeugelektronik eingebunden. Anschließend folgt ein Funktionstest der Anhängererkennung.",
    need: "Teilenummer des Elektrosatzes und Angaben zum Einbau. Je nach Fahrzeug auch per Fernzugriff möglich.",
    limit:
      "Kupplung und passender Elektrosatz müssen bereits eingebaut sein. Bei SFD1 fallen bei Bedarf zusätzlich 10 € an. Für SFD2 ist diese Leistung nicht verfügbar.",
  },
  {
    group: "Werkstatt",
    icon: Cpu,
    title: "Steuergeräte",
    what: "Nach einem Austausch prüft TD die Kompatibilität des Ersatzgeräts. Je nach Gerät folgen Codierung, Parametrierung oder ein Softwareupdate.",
    need: "Teilenummern von Alt- und Ersatzteil, Softwarestand und möglichst ein Autoscan ohne Kundendaten.",
    limit:
      "TD klärt vor dem Termin, ob ein passender Datensatz oder eine Herstellerfreigabe nötig ist. Der mechanische Einbau ist nicht enthalten.",
  },
  {
    group: "Handel",
    icon: MonitorSmartphone,
    title: "CarPlay & Android Auto",
    what: "Vor der Fahrzeugübergabe prüft TD, ob sich CarPlay oder Android Auto freischalten und kabellos nutzen lassen.",
    need: "Foto der Systeminformationen mit Teilenummer und Softwareversion sowie die gewünschte Verbindung.",
    limit:
      "Die Freischaltung hängt von Infotainment, Schnittstellen und vorhandenen Lizenzen ab. Eine kabelgebundene Funktion garantiert keine Funkverbindung.",
  },
  {
    group: "Nachrüstung",
    icon: CarFront,
    title: "Kamera & Assistenz",
    what: "TD prüft die Codierung einer eingebauten Rückfahrkamera oder die Voraussetzungen für Licht- und Fahrassistenten.",
    need: "Gewünschte Funktion, Kamerateilenummer und gegebenenfalls Diagnoseauszug.",
    limit:
      "Für Fernlichtassistent, Lane Assist und Verkehrszeichenerkennung gelten jeweils eigene Anforderungen an Ausstattung und Freigaben. Einbau, Lizenzen und Kalibrierung sind nicht enthalten.",
  },
  {
    group: "Werkstatt",
    icon: BatteryCharging,
    title: "Batterie anlernen",
    price: workshopServices[2].price,
    what: "Nach dem Wechsel wird die neue 12-V-Batterie mit den passenden Werten im Energiemanagement des Fahrzeugs registriert.",
    need: "Kapazität in Ah und Batterietyp, zum Beispiel AGM oder EFB. Ein Foto des Etiketts hilft.",
    limit:
      "Nur für Fahrzeuge mit entsprechender Batterieverwaltung. Die neue Batterie muss bereits eingebaut sein.",
  },
  {
    group: "Handel",
    icon: KeyRound,
    title: "Fahrzeugschlüssel",
    what: "TD prüft, ob der Ersatz- oder Zweitschlüssel zum Fahrzeug passt und sich anlernen lässt.",
    need: "Modell, Baujahr, Anzahl der vorhandenen Schlüssel und Angaben zum Ersatzschlüssel.",
    limit:
      "Zum Termin werden Fahrzeug und Berechtigungsnachweis benötigt. Schlüsselbeschaffung und Fräsen sind nicht enthalten.",
  },
  {
    group: "Nachrüstung",
    icon: ShieldCheck,
    title: "Komfort, SFD1 & SFD2",
    what: "Licht, Spiegel und Anzeigen lassen sich je nach Ausstattung individuell einstellen. Bei SFD1 und SFD2 prüft TD die gewünschte Funktion vorab.",
    need: "Konkreter Funktionswunsch, Modell, Baujahr und bekannte Ausstattung.",
    limit:
      "Auch bei SFD1 und SFD2 hängt die Diagnose oder Codierung vom Steuergerät und dessen Softwarestand ab. Die Prüfung gilt jeweils für die angefragte Funktion.",
  },
  {
    group: "Werkstatt",
    icon: ScanLine,
    title: "Fehlerspeicher",
    price: workshopServices.find((i) => i.slug === "service-fault")!.price,
    what: "Sie erhalten eine Übersicht der gespeicherten Fehler. Auf Wunsch löscht TD die Einträge nach Rücksprache.",
    need: "Aktuelle Anzeige im Fahrzeug und Anlass für das Auslesen.",
    limit:
      "Für die Ursachenanalyse mit Messwerten wählen Sie die Fahrzeugdiagnose für " +
      growthServices[3].price +
      " €.",
  },
  {
    group: "Werkstatt",
    icon: Radio,
    title: "MIB-Radio",
    price: growthServices[1].price,
    what: "Nach einem fehlgeschlagenen Update prüft TD, ob sich die Software des Infotainments wiederherstellen lässt.",
    need: "Teilenummer, Softwareversion und Fehlerbild, etwa Neustarts oder ein hängen gebliebenes Update.",
    limit:
      "Voraussetzung sind ein erreichbarer Wiederherstellungsmodus und passende Software. Hardware-Reparaturen sind ausgeschlossen.",
  },
];
export function Catalog({ select, initial="Alle" }: { initial?:string; select?: (s: string) => void }) {
  const [group, change] = useState(initial);
  return (
    <div id="partnerleistungen" className="tp-catalog">
      <div className="tp-kicker">Leistungskatalog</div>
      <h2>Welche Leistung braucht Ihr Betrieb?</h2>
      <p className="tp-sub">{services}</p>
      <div className="tp-tabs" role="group" aria-label="Leistungen filtern">
        {["Alle", "Werkstatt", "Handel", "Geschäftskunden", "Nachrüstung"].map((g) => (
          <button
            type="button"
            aria-pressed={group === g}
            key={g}
            onClick={() => change(g)}
          >
            {g === "Handel" ? "Autohändler" : g === "Werkstatt" ? "Werkstätten" : g}
          </button>
        ))}
      </div>
      <div className="tp-grid">
        {items
          .filter((i) => group === "Alle" || i.group === group ||
            (group === "Geschäftskunden" && ["Fahrzeugdiagnose","Batterie anlernen","Fahrzeugschlüssel","CarPlay & Android Auto","Fehlerspeicher"].includes(i.title)))
          .map(({ icon: Icon, title, price, what, need, limit }) => (
            <article key={title}>
              <div className="tp-row">
                <span className="tp-icon">
                  <Icon size={22} aria-hidden />
                </span>
                <strong>{price ? price + " €" : "Nach Aufwand"}</strong>
              </div>
              <h3>{title}</h3>
              <p>{what}</p>
              <details>
                <summary>
                  Umfang und Voraussetzungen <ChevronDown size={16} />
                </summary>
                <p>{limit}</p>
                <b>Für die Anfrage</b>
                <p>{need}</p>
                {select ? (
                  <button type="button" onClick={() => select(title)}>
                    In Anfrage übernehmen
                  </button>
                ) : (
                  <a
                    href={
                      "mailto:info@td-fahrzeugcodierung.de?subject=" +
                      encodeURIComponent("Partneranfrage · " + title) +
                      "&body=" +
                      encodeURIComponent(
                        "Guten Tag Herr Drechsler,\n\nbitte senden Sie ein Angebot für folgende Leistung – " +
                          title +
                          ".\n\nFahrzeug und Baujahr\n\nGewünschte Arbeit\n\nKontakt und Terminwunsch\n",
                      )
                    }
                  >
                    Per E-Mail anfragen →
                  </a>
                )}
              </details>
            </article>
          ))}
      </div>
      <p className="tp-note">
        Die Preise gelten je Fahrzeug und Leistung, zuzüglich vereinbarter
        Anfahrt. Bei Leistungen nach Aufwand erhalten Sie vorab ein Angebot. Für
        BMW und MINI sind ausgewählte Diagnose- und Komfortfunktionen verfügbar.
        TD bestätigt den genauen Leistungsumfang anhand der Fahrzeugdaten.
      </p>
    </div>
  );
}
export function PartnerHead({
  account,
  nav = false,
}: {
  account?: ReactNode;
  nav?: boolean;
}) {
  return (
    <header className="tp-head">
      <a href="/" className="tp-brand">
        <img src="/td-logo-status.webp" width="82" height="33" alt="TD" />
        <span>Fahrzeugcodierung</span>
      </a>
      {nav && (
        <nav>
          <a href="#partnerleistungen">Leistungen</a>
          <a href="#provision">Provision</a>
          <a href="#konditionen">Konditionen</a>
        </nav>
      )}
      <div className="tp-account">{account}</div>
    </header>
  );
}
function Commission(){
  const [count,setCount]=useState(15);
  const [value,setValue]=useState(85);
  const monthly=count*value*20; // 20 percent of whole euros in cents
  return <div className="tp-calc" id="provision" tabIndex={-1}>
    <div className="tp-kicker">Unverbindliches Beispiel</div>
    <h3>Ihre Vermittlungsprovision</h3>
    <label>Aufträge pro Monat <b>{count}</b>
      <input type="range" min="0" max="50" value={count} onChange={e=>setCount(e.target.valueAsNumber)}/>
    </label>
    <label>Ø Auftragswert ohne Anfahrt <b>{value} €</b>
      <input type="range" min="10" max="500" step="1" value={value} aria-valuetext={value+" Euro"} onChange={e=>setValue(e.target.valueAsNumber)}/>
    </label>
    <dl aria-live="polite" aria-atomic="true">
      <div><dt>Pro Monat</dt><dd>{money(monthly)}</dd></div>
      <div><dt>Pro Jahr</dt><dd>{money(monthly*12)}</dd></div>
    </dl>
    <p>20 % auf vermittelte, abgeschlossene und bezahlte Dienstleistungen. Die Jahresrechnung setzt zwölf gleich starke Monate voraus.</p>
  </div>
}

export function Offer({ actions, initial, heading="Fahrzeugelektronik für Ihren Betrieb", intro="TD übernimmt Diagnose, Codierung und Kaufprüfung bei Ihnen vor Ort. Ihre Kunden behalten mit Ihrem Betrieb den vertrauten Ansprechpartner." }: { actions: ReactNode; initial?:string; heading?:string; intro?:string }) {
  return (
    <>
      <div className="tp-hero">
        <img src="/hero-s6-winter.webp" alt="" fetchPriority="high" />
        <div className="tp-copy">
          <div className="tp-kicker">
            <MapPin size={15} /> Leipzig-Süd · Unternehmenspartner
          </div>
          <h1>{heading}</h1>
          <p>{intro}</p>
          <div className="tp-actions">
            <a href="#kennenlernen">Kostenloses Kennenlernen</a>
            {actions}
          </div>
        </div>
      </div>
      <div className="tp-facts">
        <div>
          <a className="tp-fee-link" href="#provision">
            <b>20 % Provision</b>
            <span>Auf vermittelte, abgeschlossene und bezahlte Leistungen ohne Anfahrt</span>
            <strong>Provision berechnen ↓</strong>
          </a>
        </div>
        <div>
          <b>20 km</b>
          <span>Mobiler Service ab Leipzig-Süd</span>
        </div>
        <div>
          <b>2 €/km</b>
          <span>Einfache Entfernung, einmal pro Sammeltermin</span>
        </div>
      </div>
      <nav className="tp-audience" id="bereiche" aria-label="Unternehmenspartner">
        <a href="/partner/werkstatt" aria-current={initial==="Werkstatt"?"page":undefined}><strong>Werkstätten →</strong><span>Diagnose, Steuergeräte und Nachrüstungen</span></a>
        <a href="/partner/autohaendler" aria-current={initial==="Handel"?"page":undefined}><strong>Autohändler →</strong><span>Kaufprüfung, Lackdicke und Kilometerstand</span></a>
        <a href="/partner/geschaeftskunden" aria-current={initial==="Geschäftskunden"?"page":undefined}><strong>Geschäftskunden →</strong><span>Firmenwagen, Fuhrparks und Sammeltermine</span></a>
      </nav>
      <div className="tp-benefits">
        <span><ShieldCheck/>Kundenschutz ohne Abwerbung</span>
        <span>Keine laufenden Gebühren</span>
        <span>Keine Mindestabnahme</span>
      </div>
      <div className="tp-contact" id="kennenlernen">
        <div><h2>Kostenlos kennenlernen</h2>
          <p>Timo Drechsler · 01556 3047044</p>
          <p>Ohne Registrierung. Nennen Sie bitte Ihren Betrieb und einen Wunschtermin.</p>
        </div>
        <div>
          <a href={"mailto:info@td-fahrzeugcodierung.de?subject="+encodeURIComponent("Kostenloses Kennenlernen im Betrieb")+"&body="+encodeURIComponent("Guten Tag Herr Drechsler,\n\nbitte melden Sie sich für einen kostenlosen Kennenlerntermin.\nBetrieb und Ort: \nTelefon: \nWunschtermin: ")}>Rückruf per E-Mail anfragen ↗</a>
          <a href={"https://wa.me/4915563047044?text="+encodeURIComponent("Guten Tag Herr Drechsler, wann wäre ein kostenloses Kennenlernen möglich? Betrieb und Ort: ")}>WhatsApp öffnen ↗</a>
          <a href="tel:+4915563047044">Direkt anrufen</a>
        </div>
      </div>
      <Catalog initial={initial} />
      <div id="konditionen" className="tp-terms">
        <div>
          <div className="tp-kicker">Zusammenarbeit</div>
          <h2>Vom ersten Kontakt zur Provision</h2>
          <ol>
            <li>
              <b>Betrieb anmelden</b>
              <p>
                Nach der Freischaltung erhalten Sie einen persönlichen Link und
                QR-Code. Ein kostenloser Kennenlerntermin ist auf Wunsch
                möglich.
              </p>
            </li>
            <li>
              <b>Auftrag vermitteln</b>
              <p>
                Ihr Kunde fragt direkt über den Link an oder gibt Ihren Code bei
                der Onlinebuchung ein. Eigene Werkstattaufträge reichen Sie im
                Portal ein.
              </p>
            </li>
            <li>
              <b>Abrechnung einsehen</b>
              <p>
                Nach Abschluss und Zahlung sehen Sie Ihre Provision im Portal.
                Die Monatsübersicht steht anschließend als PDF bereit.
              </p>
            </li>
          </ol>
        </div>
        <Commission />
      </div>
      <div className="tp-faq">
        <h2>Häufige Fragen</h2>
        {[
          [
            "Welche Leistungen sind per Fernzugriff möglich?",
            "Für geeignete Fahrzeuge ist die Codierung einer bereits eingebauten Anhängerkupplung deutschlandweit möglich. Für weitere Arbeiten prüft TD die Eignung im Einzelfall. Für die Kaufprüfung mit Lackmessung muss das Fahrzeug vor Ort sein.",
          ],
          [
            "Welche Konditionen gelten für Partner?",
            "Sie haben keine Mindestabnahme und keine Vertragsbindung. Es fallen keine laufenden Partnergebühren an. TD vergibt Partnertermine bevorzugt und wirbt Ihre Kunden nicht aktiv ab. Bei mehreren Fahrzeugen am selben Standort fällt die Anfahrt pro Termin nur einmal an. Individuelle Händlerpreise sind nach vorheriger Vereinbarung als Alternative zur Provision möglich.",
          ],
          [
            "Welche Partnerstufen gibt es?",
            "Pro Monat zählen abgeschlossene und bezahlte Aufträge. Business umfasst ab einem Auftrag QR-Code und Druckvorlagen. Plus ergänzt ab fünf Aufträgen telefonische Technikberatung. Premium bietet ab 15 Aufträgen nach Absprache feste Codierungstage und einen Auftritt unter Ihrer Marke. Die Provision beträgt in allen Stufen 20 %.",
          ],
          [
            "Welche Angaben braucht TD für einen Auftrag?",
            "Nennen Sie Modell, Baujahr, Funktionswunsch und bisherige Arbeiten. Bei Nachrüstungen hilft die Teilenummer. Über das Partnerportal können Sie Fotos und einen Autoscan ohne Kundendaten ergänzen. Express-Termine und feste Codierungstage sind nach Absprache möglich.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <div className="tp-end">
        <div>
          <h2>Ein Fahrzeug steht schon bei Ihnen?</h2>
          <p>Timo Drechsler · TD Fahrzeugcodierung</p>
        </div>
        <a href="tel:+4915563047044">
          <Phone size={17} />
          01556 3047044
        </a>
        <a href="mailto:info@td-fahrzeugcodierung.de?subject=Anfrage%20Werkstattkooperation">
          E-Mail schreiben <ArrowRight size={16} />
        </a>
      </div>
    </>
  );
}


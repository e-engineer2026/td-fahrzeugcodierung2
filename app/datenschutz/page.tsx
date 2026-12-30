import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: { absolute: "Datenschutzerklärung | TD Fahrzeugcodierung" },
  description: "Datenschutzerklärung von TD Fahrzeugcodierung in Leipzig.",
  alternates: { canonical: "/datenschutz" },
  robots: { index: true, follow: true },
};


export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link href="/" className="text-sm font-semibold text-blue-600 hover:underline">← Zurück zur Startseite</Link>
      <div className="card mt-6 p-6 sm:p-10">
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Datenschutzerklärung</h1>
        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700">

          <section><h2 className="text-xl font-bold text-slate-900">1. Verantwortlicher</h2>
          <p className="mt-2">Timo Drechsler · TD Fahrzeugcodierung<br/>Schenkendorfstraße 33, 04275 Leipzig, Deutschland<br/>E-Mail: info@td-fahrzeugcodierung.de<br/>Telefon: 01556 3047044</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">2. Allgemeine Hinweise und Rechtsgrundlagen</h2>
          <p className="mt-2">Personenbezogene Daten werden nur verarbeitet, soweit dies zur Bereitstellung der Website, zur Bearbeitung von Anfragen, zur Terminvereinbarung, Zahlungsabwicklung sowie zur Anbahnung und Durchführung unserer Dienstleistungen erforderlich ist. Rechtsgrundlagen sind insbesondere Art. 6 Abs. 1 lit. b, c und f DSGVO. Einwilligungsabhängige Analysefunktionen werden nur nach einer entsprechenden Auswahl freigeschaltet.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">3. Hosting über Vercel</h2>
          <p className="mt-2">Diese Website wird über Vercel bereitgestellt. Beim Aufruf der Website können technisch erforderliche Verbindungs- und Protokolldaten verarbeitet werden, insbesondere IP-Adresse, Zeitpunkt des Zugriffs, angeforderte Seite, Browser- und Geräteinformationen. Die Verarbeitung dient der sicheren und zuverlässigen Bereitstellung der Website.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">4. Vercel Web Analytics</h2>
          <p className="mt-2">Zur technischen Auswertung der Nutzung dieser Website wird Vercel Web Analytics eingesetzt. Dabei werden insbesondere Seitenaufrufe und aggregierte Nutzungsinformationen erfasst. Nach Angaben von Vercel arbeitet Web Analytics ohne Drittanbieter-Cookies und stellt die Daten in anonymisierter beziehungsweise aggregierter Form bereit. Es werden von uns über Web Analytics keine FIN, Kontaktangaben oder Inhalte aus Formularfeldern als Analyseereignisse übermittelt.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">5. Google Analytics 4 und Consent Mode</h2>
          <p className="mt-2">Für Google Analytics 4 wird der Google Consent Mode verwendet. Beim ersten Aufruf sind die Zustände für Analyse- und Werbespeicherung standardmäßig auf „denied“ gesetzt. Die Werbefunktionen bleiben unabhängig von Ihrer Auswahl deaktiviert. Erst wenn Sie im Analyse-Hinweis ausdrücklich zustimmen, wird die Analysespeicherung auf „granted“ gesetzt und die reguläre Analyse von Seitenaufrufen und ausgewählten Interaktionen aktiviert.</p>
          <p className="mt-2">Bei verweigerter Analysespeicherung kann der technisch eingebundene Google-Tag im Rahmen des Consent Mode eingeschränkte, cookielose Signale an Google übermitteln. Bei aktivierter Analyse werden Seitenaufrufe und ausgewählte Interaktionen wie Termin-, WhatsApp-, Telefon-, E-Mail-, Kontakt- und PayPal-Klicks erfasst. Inhalte aus Formularfeldern, FIN oder andere frei eingegebene Fahrzeug- und Kontaktdaten werden von uns nicht als Analyseereignisse an Google Analytics übermittelt.</p>
          <p className="mt-2">Die Einwilligungsentscheidung wird lokal im Browser gespeichert und kann über „Analyse-Einstellungen“ jederzeit geändert werden. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Für die Verarbeitung durch Google gelten ergänzend die Datenschutzinformationen und Nutzungsbedingungen von Google.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">6. Kontaktaufnahme</h2>
          <p className="mt-2">Anfragen aus dem Kontaktformular, gespeicherte Konfiguratorauswahlen und manuell erfasste Kundenanfragen werden in unserer zugriffsgeschützten Neon-Datenbank verwaltet. Gespeichert werden Name, Kontaktdaten, Fahrzeug, gewünschte Leistungen, eine gegebenenfalls ungeprüfte Kalkulation, Nachrichten sowie persönlich bearbeiteter Angebots-, Termin- und Zahlungsstatus. Bei angemeldeter Erstellung wird der Vorgang Ihrer Clerk-Konto-ID zugeordnet; eine nachträgliche automatische Zuordnung von Gastanfragen anhand der E-Mail-Adresse erfolgt nicht. Intern erfasste Notizen sind nur für die Verwaltung sichtbar. Zur Missbrauchsbegrenzung speichern wir kurzzeitig eine mit einem geheimen Schlüssel gehashte, stündlich wechselnde IP-Kennung und einen Anfragezähler; diese Einträge laufen nach zwei Stunden ab. Die Speicherung dient der angefragten Bearbeitung und der Sicherung des Formulars.</p>
          <p className="mt-2">Angebotslinks werden nur auf ausdrücklichen Klick erstellt und sind 30 Tage gültig. Jeder mit dem Link kann Fahrzeug, Leistungsumfang und Gesamtpreis der freigegebenen Angebotsübersicht sehen; Kontaktdaten, Kunden-Nachrichten und interne Notizen werden dort nicht angezeigt. Änderungen am Vorgang machen bestehende Links ungültig. Bitte geben Sie solche Links nur an gewünschte Empfänger weiter. Nachrichten, Terminbestätigungen und Zahlungen werden in dieser Verwaltung nicht automatisch versendet beziehungsweise ausgeführt. Beim Löschen des Kundenkontos werden die Vorgänge vom Konto getrennt; für die weitere Bearbeitung oder Nachweispflichten erforderliche Anfragedaten bleiben nach den geltenden Aufbewahrungsregeln erhalten. Löschanfragen können Sie an die oben genannte Kontaktadresse richten.</p>
          <p className="mt-2">Bei Kontakt per E-Mail, Telefon, WhatsApp oder Kontaktformular verarbeiten wir die von Ihnen übermittelten Angaben zur Bearbeitung Ihrer Anfrage. Dazu können Name, Kontaktdaten, Fahrzeugdaten, FIN und Angaben zur gewünschten Codierung gehören. Die Daten werden gelöscht, wenn sie für den jeweiligen Zweck nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">7. Kontakt- und Flash-Anfrageformular über FormSubmit</h2>
          <p className="mt-2">Für den direkten Versand des Kontaktformulars und des Flash-Anfrageformulars verwenden wir FormSubmit. Beim Absenden werden die eingegebenen Angaben an FormSubmit übermittelt und per E-Mail an uns weitergeleitet. Je nach Formular können dazu insbesondere Name, E-Mail-Adresse, Telefonnummer, Fahrzeugmarke, Modell, Baujahr, FIN, Teilenummer, gewünschte Codierung oder Flash-Leistung, Art der Durchführung und eine Beschreibung der Anfrage gehören.</p>
          <p className="mt-2">Im Flash-Anfrageformular können Sie freiwillig einen VCDS-Scan oder eine Diagnosedatei hochladen. Dabei werden auch der Dateiname und der Inhalt der ausgewählten Datei über FormSubmit an uns übermittelt. Bitte laden Sie nur für die technische Prüfung erforderliche Dateien hoch und entfernen Sie nicht benötigte personenbezogene Angaben. Die Verarbeitung erfolgt zur Bearbeitung und technischen Vorprüfung Ihrer Anfrage. Weitere Informationen finden Sie in den Datenschutzbestimmungen von <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">FormSubmit</a>.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">8. WhatsApp</h2>
          <p className="mt-2">Wenn Sie den angebotenen WhatsApp-Link verwenden, verlassen Sie unsere Website und kommunizieren über WhatsApp. Dabei verarbeitet der Anbieter des Dienstes die für die Kommunikation erforderlichen Daten. Die Nutzung von WhatsApp ist freiwillig; alternativ können Sie uns per E-Mail oder Telefon kontaktieren.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">9. Terminbuchung über Cal.com</h2>
          <p className="mt-2">Für Terminbuchungen verwenden wir Cal.com. Beim Öffnen des Buchungslinks können von Ihnen zuvor ausgewählte oder eingegebene Auftragsdaten als URL-Parameter an Cal.com übermittelt werden, insbesondere Fahrzeug, Baujahr, FIN, Codierungen, Preis und Zahlungsart. Cal.com verarbeitet zusätzlich die dort von Ihnen eingegebenen Kontaktdaten. Für die weitere Verarbeitung gelten die Datenschutzinformationen von Cal.com.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">10. Lokaler Buchungsspeicher im Browser</h2>
          <p className="mt-2">Für den Remote-Buchungsablauf werden die ausgewählten Auftragsdaten vorübergehend im lokalen Speicher Ihres Browsers (Local Storage) abgelegt. Dies dient dazu, Fahrzeug, Codierungen sowie 70-%-Vorauszahlung und 30-%-Restbetrag auf der Zahlungsseite anzuzeigen. Die Daten verbleiben grundsätzlich auf dem verwendeten Endgerät und werden nicht allein durch diese Speicherung an unseren Server übertragen. Sie können den lokalen Speicher jederzeit über die Browser-Einstellungen löschen.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">11. Kundenkonto und gespeicherte Fahrzeuge</h2>
          <p className="mt-2">Das Kundenkonto ist freiwillig. Wenn Sie es nutzen, verarbeitet Clerk die für Anmeldung und Kontoverwaltung erforderlichen Kontodaten, insbesondere Ihre E-Mail-Adresse, eine Clerk-Konto-ID sowie technische Authentifizierungs- und Sitzungsdaten. Wenn Sie eine Fahrzeugauswahl speichern, speichern wir Marke, Modell, Baujahr, ausgewählte Codierungen und die Clerk-Konto-ID in einer Neon-Datenbank. Diese Angaben werden verwendet, um die angeforderte Konto- und Speicherfunktion bereitzustellen (Art. 6 Abs. 1 lit. b DSGVO). Sie können einzelne Fahrzeugauswahlen jederzeit im Konto löschen; dort können Sie auch Ihr Konto löschen. Beim Löschen des Kontos werden die damit verknüpften Fahrzeugauswahlen aus unserer aktiven Datenbank entfernt. Technische Sicherungskopien können im Rahmen der üblichen, von den Anbietern festgelegten Sicherungszyklen noch befristet fortbestehen.</p>
          <p className="mt-2">Clerk, Inc. stellt die Anmeldung und Kontoverwaltung bereit. Clerk verarbeitet Daten nach eigenen Angaben in den USA und bietet keine regionale Datenhaltung in der EU an. Neon, Inc. stellt die Datenbank bereit; unsere Datenbank ist in Frankfurt (EU) gehostet. Neon beschreibt in seinen Datenschutz- und Vertragsunterlagen eine Verarbeitung europäischer Kundendaten durch Neon in den USA. Soweit personenbezogene Daten in die USA übertragen werden, stützen die Anbieter die Übermittlung nach ihren Angaben auf das EU-US Data Privacy Framework, soweit anwendbar, und andernfalls auf geeignete Garantien wie Standardvertragsklauseln. Empfänger sind Clerk und Neon als technische Dienstleister. Weitere Informationen: <a href="https://clerk.com/legal/privacy" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Clerk Datenschutz</a>, <a href="https://clerk.com/legal/dpa" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Clerk Auftragsverarbeitungsvertrag</a>, <a href="https://neon.tech/privacy-policy" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Neon Datenschutz</a> und <a href="https://neon.tech/dpa" target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Neon Auftragsverarbeitungsvertrag</a>.</p></section>

          <section aria-label="Google-Anmeldung als freiwillige Alternative">
            <h2 className="text-lg font-bold text-slate-900">Freiwillige Anmeldung mit Google</h2>
            <p className="mt-2">Wenn Sie sich freiwillig über „Mit Google fortfahren“ anmelden oder registrieren, wird eine Verbindung zum Anmeldedienst von Google hergestellt. Dabei können insbesondere Ihre Google-Konto-ID, Name, E-Mail-Adresse und technisch erforderliche Anmeldedaten durch Google und unseren Authentifizierungsdienst Clerk verarbeitet werden. Diese Angaben dienen ausschließlich der gewünschten Anmeldung und Zuordnung zu Ihrem Kundenkonto. Die Nutzung von Google ist freiwillig; eine Anmeldung mit E-Mail bleibt als Alternative verfügbar. Anbieter des Google-Dienstes ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Weitere Informationen finden Sie in der <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 hover:underline">Datenschutzerklärung von Google</a>.</p>
            <p className="mt-2">Die optionale Funktion „Google One Tap“ wird nur auf Anmelde- und Registrierungsseiten angeboten, sofern sie ausdrücklich aktiviert ist. Dabei kann Google eine vereinfachte Kontoauswahl anzeigen. Die gewöhnliche E-Mail-Anmeldung bleibt unabhängig davon möglich.</p>
          </section>

          <section><h2 className="text-xl font-bold text-slate-900">12. Zahlung über PayPal</h2>
          <p className="mt-2">Bei Nutzung der PayPal-Zahlungslinks werden Sie zu PayPal weitergeleitet. PayPal verarbeitet die für die Zahlung erforderlichen Daten in eigener Verantwortung. Für diese Verarbeitung gelten ergänzend die Datenschutzbestimmungen von PayPal.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">13. Digitale PDF-Bestellungen</h2>
          <p className="mt-2">Für neue PDF-Bestellungen mit Kundenkonto speichern wir die Clerk-Konto-ID, verifizierte E-Mail-Adresse, Artikelnummer, Preis, Bestellzeitpunkt, Bestellstatus und nach manueller Zahlungsprüfung die PayPal-Transaktionsnummer in unserer Neon-Datenbank. So können wir die Zahlung zuordnen und die PDF nur im berechtigten Konto bereitstellen. Ältere PDF-Gastfreigaben über einen persönlichen Link verwenden ein technisch notwendiges HttpOnly-Cookie; in der Datenbank wird nur dessen SHA-256-Prüfsumme gespeichert. Die Inhalte werden nicht über öffentliche Download-URLs bereitgestellt. Zweck sind Kaufabwicklung, Berechtigungsprüfung und gesetzliche Nachweispflichten (Art. 6 Abs. 1 lit. b und c DSGVO). Bestell- und Abrechnungsnachweise werden im Rahmen gesetzlicher Aufbewahrungspflichten gespeichert.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">14. Remote-Zugriff</h2>
          <p className="mt-2">Bei Remote-Dienstleistungen kann nach Vereinbarung Fernwartungssoftware eingesetzt werden. Der Zugriff erfolgt nur zur Durchführung des vereinbarten Auftrags. Der Kunde muss die Remote-Verbindung aktiv freigeben und kann sie beenden. Zugangsdaten sollten nicht dauerhaft gespeichert oder weitergegeben werden.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">15. Speicherdauer</h2>
          <p className="mt-2">Daten werden nur so lange gespeichert, wie dies für den jeweiligen Zweck erforderlich ist. Gesetzliche handels- und steuerrechtliche Aufbewahrungspflichten bleiben unberührt.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">16. Ihre Rechte</h2>
          <p className="mt-2">Sie haben nach Maßgabe der DSGVO insbesondere Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Zudem besteht ein Beschwerderecht bei einer zuständigen Datenschutzaufsichtsbehörde.</p></section>

          <section><h2 className="text-xl font-bold text-slate-900">17. Werkstattpartner</h2><p>Für die Zusammenarbeit und Vermittlung verwenden wir das bestätigte Clerk-Konto, Betriebsangaben, Kontaktdaten, Partnerkennung, Aufträge und Abrechnungen in unserer Neon-Datenbank. Bei Anfragen über Partnerlinks sieht der Betrieb die Vorgangskennung, den Zeitpunkt, den Bearbeitungsstand und Beträge einschließlich Provision. Kontakt und Nachricht der direkt anfragenden Person bleiben bei TD. Partner können zu eigenen Aufträgen optional die FIN und geschwärzte Fotos oder Diagnosedaten übermitteln. Diese optionalen Dateien und das FIN-Feld werden nach 30 Tagen beim täglichen Bereinigungslauf entfernt. Bitte keine personenbezogenen Daten in andere Freitextfelder übernehmen. Der Betrieb erhält die für ihn erstellten Angebote und Protokolle. Für Auftrags- und Abrechnungsdaten gelten die oben genannten Aufbewahrungsregeln.</p></section><section><h2 className="text-xl font-bold text-slate-900">18. Stand</h2><p className="mt-2">Stand: Dezember 2026.</p></section>

        </div>
      </div>
    </main>
  );
}

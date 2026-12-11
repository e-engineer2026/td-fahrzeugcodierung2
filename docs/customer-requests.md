# Anfragen, Angebote und Kundenkonto

- Verwaltung: `/konto/anfragen-verwaltung` (bestehende verifizierte Admin-Allowlist).
- Kunden: `/konto/anfragen` (nur eigene Clerk-Konto-ID, keine automatische E-Mail-Zuordnung).
- Konfigurator: Auswahl als Anfrage speichern; aktuelle Kalkulation ist unbestätigt.
- Kontaktformular und Konfigurator: zuerst dauerhaft speichern, danach serverseitig eine FormSubmit-Benachrichtigung mit Vorgangsnummer und Verwaltungslink versenden. Manuelle Admin-Erfassungen und idempotente Wiederholungen lösen keine neue Mail aus. Versandstatus wird gespeichert; offene oder fehlgeschlagene Benachrichtigungen erscheinen im Business Center. Der Versanddienst kann eine Aktivierung benötigen; Annahme der Anfrage durch den Dienst ist kein Nachweis der Zustellung. Vorschau versendet keine Nachrichten.
- Gastanfragen bleiben Gastanfragen; Administratoren können Telefon-/Mail-/WhatsApp-Anfragen
  manuell ergänzen. Kein automatischer Mail-, WhatsApp-, Kalender- oder Zahlungsimport.
- Kunden sehen Status, freigegebenes Angebot, manuell eingetragenen Termin und manuell
  bestätigten Zahlungsstand. PDF-Bestellungen bleiben in der vorhandenen Kaufverwaltung.
- Admin-Speichern versendet keine Nachrichten. Mailto öffnet lediglich einen zu prüfenden Entwurf.
- Status Angebot/Termin/Abgeschlossen benötigt Machbarkeit „machbar“, Betrag und Umfang;
  Termin braucht zusätzlich einen Zeitpunkt. Kundenseitige Beträge bleiben klar als
  ungeprüfte Kalkulation getrennt. Es wird kein neuer Zahlungsauftrag ausgelöst.

## Betrieb

Bestehende Neon-`DATABASE_URL` und Clerk-Konfiguration werden genutzt. DDL ist additiv
und erfolgt beim ersten Zugriff. Für die Intake-Ratebegrenzung muss in Production
`TD_REQUEST_RATE_KEY` als eigener zufälliger, sensitiver Schlüssel gesetzt sein. Ohne
Schlüssel scheitern öffentliche Einsendungen geschlossen mit 503. Admin-Erfassung
bleibt hinter der bestehenden Allowlist. IPs werden nicht im Klartext gespeichert;
HMAC-Buckets wechseln stündlich, verfallen nach zwei Stunden und werden bei weiteren
Einsendungen bereinigt. Limit: 20 öffentliche Anfragen pro IP/Stunde.

Idempotency-UUIDs verhindern doppelte Vorgänge bei einem erneuten Übermittlungsversuch.
Jede Admin-Änderung prüft die bekannte Version und meldet veraltete Bearbeitungen mit 409.
Eine Kundenrückfrage setzt Status Rückfrage und erhöht ebenfalls die Version.
Es wird nur die letzte Rückfrage gespeichert, noch kein vollständiger Nachrichtenverlauf.
Die Listen zeigen die 100 neuesten Vorgänge; Filter durchsuchen diese geladene Stichprobe.

## Angebotslinks

Nur angemeldete Eigentümer oder Admins können für ein freigegebenes Angebot einen
Link erzeugen. 256-Bit-Zufallstoken, in der DB nur SHA-256-Hash; 30 Tage Laufzeit.
Der Empfänger sieht ausschließlich Fahrzeug, Jahr, Terminart, Leistungsumfang und
Angebotsgesamtbetrag. Kein Kundenname, Kontakt, Kontozugang, private Nachricht oder
interne Notiz. Jede Vorgangsänderung invalidiert bestehende Links durch Versionsprüfung.
Die HTML-Route ist ohne App-Layout, JavaScript oder Analytics, mit Noindex, No-store,
No-referrer und restriktiver CSP. Ausdruck / PDF-Speicherung ist per Browser möglich.
Ein Aufruf stellt weder einen Auftrag noch eine Buchung dar.

Kontolöschung trennt die Vorgänge vom Clerk-Konto und invalidiert Links; sie löscht keine
gesetzlich oder für weitere Bearbeitung erforderlichen Geschäftsunterlagen automatisch.
Datenschutztext beschreibt diese Verarbeitung. Aufbewahrung/Löschung ist weiterhin
inhaltlich zu prüfen und kein automatisches CRM-Aufbewahrungssystem.

## Prüfung

`node --experimental-strip-types --test scripts/customer-requests.test.mjs`
und `npx tsc --noEmit`, danach regulärer Produktionsbuild.
Keine realen Kundenanfragen oder Nachrichten für Tests erzeugen. Manuelle QA: Gast
speichert Anfrage, Admin erstellt Angebot, angemeldeter Eigentümer sieht es, fremder
Nutzer erhält keine Datensätze, Link zeigt nur öffentliche Angebotsfelder, eine Änderung
macht alten Link ungültig. DB-/OAuth-Geheimnisse niemals in Repository oder Logs schreiben.

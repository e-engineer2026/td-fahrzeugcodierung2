# Search Console in der internen SEO-Verwaltung

Die Admin-Seite `/konto/seo` unterstützt Google OAuth mit `webmasters.readonly`.
Die bestehende Dienstkonto-Methode bleibt verfügbar. Die OpenSEO-Freigabe gilt
nicht automatisch für diese Website.

## Konfiguration

1. Im eigenen Google-Cloud-Projekt die **Google Search Console API** aktivieren.
2. OAuth-Zustimmungsbildschirm konfigurieren. Für privaten Testbetrieb den
   berechtigten Search-Console-Nutzer als Testnutzer aufnehmen. Google kann
   Refresh-Tokens im Testmodus nach sieben Tagen ablaufen lassen; das Dashboard
   zeigt dann einen Abruffehler und bietet erneutes Verbinden an.
3. OAuth-Client **Webanwendung** erstellen. Exakte Weiterleitungs-URI:
   `https://td-fahrzeugcodierung.de/api/seo/google/callback`.
4. Vercel **Production** Umgebungsvariablen sicher setzen:
   - `GSC_OAUTH_CLIENT_ID`
   - `GSC_OAUTH_CLIENT_SECRET` (sensitiv)
   - `GSC_OAUTH_ENCRYPTION_KEY` (sensitiv; 32 zufällige Bytes als 64 Hex-Zeichen)
   - `GSC_SITE_URL`: exakt die freigegebene Property, etwa
     `https://td-fahrzeugcodierung.de/` oder `sc-domain:td-fahrzeugcodierung.de`.
   - Die bestehende `DATABASE_URL` wird für die verschlüsselte Speicherung genutzt.
5. Neu bereitstellen, als freigeschalteter Admin anmelden und **Mit Google
   verbinden** klicken. Das Google-Konto muss auf genau diese Property zugreifen können.

Nur Search Console wird angefragt, keine Gmail-/Drive-Zugriffe. Der Callback
verifiziert Admin-Sitzung, Ablaufzeit, OAuth-State, PKCE und Property-Zugriff,
bevor er einen bestehenden Zugang ersetzt. Refresh-Tokens werden AES-256-GCM-
verschlüsselt in `td_seo_google_oauth` gespeichert, nicht im Browser oder Git.
Der Verschlüsselungsschlüssel darf nicht ohne Neuverbindung ausgetauscht werden.

**Website-Verbindung trennen** löscht die lokale verschlüsselte Berechtigung.
Eine Google-seitige Freigabe kann zusätzlich im Google-Konto widerrufen werden.
Anzeigen von Klicks oder Indexstatus stellt keinen Indexierungsantrag.

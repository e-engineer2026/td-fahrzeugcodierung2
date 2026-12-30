import type { Metadata } from "next";
import { Offer, PartnerHead } from "../partner/Offer";
import "../partner/portal.css";
export const metadata: Metadata = {
  title: { absolute: "Codierpartner für Werkstätten in Leipzig | TD" },
  description:
    "Fahrzeugdiagnose, Codierung und Kaufprüfung für Werkstätten und Autohändler in Leipzig. Leistungsumfang, Preise, Anfahrt und Vermittlungsprovision.",
  alternates: { canonical: "/werkstatt-partner" },
};
export default function Page() {
  return (
    <main className="tdp">
      <PartnerHead nav account={<a href="/partner">Partnerportal</a>} />
      <Offer
        actions={
          <>
            <a href="/partner">Partner werden</a>
            <a href="#partnerleistungen" className="tp-secondary">
              Leistungen ansehen ↓
            </a>
          </>
        }
      />
      <footer>
        <a href="/empfehlung">TD weiterempfehlen</a> ·{" "}
        <a href="/gebrauchtwagencheck-markkleeberg">
          Kaufprüfung in Markkleeberg
        </a>{" "}
        · <a href="/ahk-codierung-taucha">AHK-Anfrage aus Taucha</a> ·{" "}
        <a href="/sfd-freischaltung-leipzig">SFD2-Codierung</a> ·{" "}
        <a href="/impressum">Impressum</a> ·{" "}
        <a href="/datenschutz">Datenschutz</a>
      </footer>
    </main>
  );
}

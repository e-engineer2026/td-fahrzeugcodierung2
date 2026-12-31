import { Offer, PartnerHead } from "../Offer";
import "../portal.css";
export const metadata = {
  title: {absolute:"Kaufprüfung für Autohändler in Leipzig | TD"},
  description:"Vor der Inzahlungnahme prüft TD Lackdicke, Fehlerspeicher und Laufleistung auf Plausibilität. Vor der Übergabe lassen sich passende Komfortfunktionen einrichten.",
  alternates:{canonical:"/partner/autohaendler"}
};
export default function Page(){
 return <main className="tdp">
   <PartnerHead nav account={<a href="/partner/login">Partner-Login</a>}/>
   <Offer initial="Handel" heading="Kaufprüfung für Autohändler" intro="Vor der Inzahlungnahme prüft TD Lackdicke, Fehlerspeicher und Laufleistung auf Plausibilität. Vor der Übergabe lassen sich passende Komfortfunktionen einrichten." actions={<a className="tp-secondary" href="/partner">Partner werden →</a>}/>
   <footer><a href="/partner">Partnerübersicht</a> · <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a></footer>
 </main>
}

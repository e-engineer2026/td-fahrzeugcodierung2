import { Offer, PartnerHead } from "../Offer";
import "../portal.css";
export const metadata = {
  title: {absolute:"Fahrzeugservice für Geschäftskunden in Leipzig | TD"},
  description:"Für Firmenwagen und Fuhrparks bündelt TD Diagnose, Batterieanlernen und Komfortfunktionen an einem Termin. Die Anfahrt fällt pro Sammeltermin nur einmal an. Bitte nennen Sie Fahrzeuganzahl, Modelle und Standort.",
  alternates:{canonical:"/partner/geschaeftskunden"}
};
export default function Page(){
 return <main className="tdp">
   <PartnerHead nav account={<a href="/partner/login">Partner-Login</a>}/>
   <Offer initial="Geschäftskunden" heading="Fahrzeugservice für Geschäftskunden" intro="Für Firmenwagen und Fuhrparks bündelt TD Diagnose, Batterieanlernen und Komfortfunktionen an einem Termin. Die Anfahrt fällt pro Sammeltermin nur einmal an. Bitte nennen Sie Fahrzeuganzahl, Modelle und Standort." actions={<a className="tp-secondary" href="/partner">Partner werden →</a>}/>
   <footer><a href="/partner">Partnerübersicht</a> · <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a></footer>
 </main>
}

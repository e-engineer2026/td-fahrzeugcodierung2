import { Offer, PartnerHead } from "../Offer";
import "../portal.css";
export const metadata = {
  title: {absolute:"Diagnose und Codierung für Werkstätten in Leipzig | TD"},
  description:"Nach dem Einbau einer Anhängerkupplung oder dem Tausch eines Steuergeräts übernimmt TD die passende Codierung. Für die Anfrage genügen Modell, Baujahr und die verbaute Teilenummer.",
  alternates:{canonical:"/partner/werkstatt"}
};
export default function Page(){
 return <main className="tdp">
   <PartnerHead nav account={<a href="/partner/login">Partner-Login</a>}/>
   <Offer initial="Werkstatt" heading="Diagnose und Codierung für Werkstätten" intro="Nach dem Einbau einer Anhängerkupplung oder dem Tausch eines Steuergeräts übernimmt TD die passende Codierung. Für die Anfrage genügen Modell, Baujahr und die verbaute Teilenummer." actions={<a className="tp-secondary" href="/partner">Partner werden →</a>}/>
   <footer><a href="/partner">Partnerübersicht</a> · <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a></footer>
 </main>
}

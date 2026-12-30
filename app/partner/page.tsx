import Portal from "./Portal";
export const metadata = {
  title: { absolute: "Werkstattpartner Leipzig | TD Fahrzeugcodierung" },
  description:
    "Partnerportal für Werkstätten und Autohändler in Leipzig. Leistungen und Preise ansehen, Kunden vermitteln und Aufträge verwalten.",
  alternates: { canonical: "/partner" },
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Portal />;
}

import Portal from "./Portal";
export const metadata = {
  title: { absolute: "Werkstattpartner Leipzig | TD Fahrzeugcodierung" },
  alternates: { canonical: "/partner" },
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Portal />;
}

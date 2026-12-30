import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {absolute:"Gebrauchtwagencheck für Käufer aus Markkleeberg | TD"},
  description: "Du besichtigst einen VW, Audi, Škoda, SEAT oder CUPRA in Markkleeberg? Plane die Prüfung in Leipzig-Süd vor der Unterschrift ein.",
  alternates: { canonical: "/gebrauchtwagencheck-markkleeberg" },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <article className="container-x max-w-3xl py-10">
        <Link href="/" className="text-blue-700">← TD Fahrzeugcodierung</Link>
        <h1 className="mt-6 text-3xl font-black">Gebrauchtwagencheck für Käufer aus Markkleeberg</h1>
        <p className="mt-4 leading-7">Du besichtigst einen VW, Audi, Škoda, SEAT oder CUPRA in Markkleeberg? Plane die Prüfung in Leipzig-Süd vor der Unterschrift ein.</p>
        <h2 className="mt-7 text-xl font-bold">So lässt sich die Probefahrt nutzen</h2>
        <p className="mt-3 leading-7">Kläre mit dem Verkäufer, ob ihr gemeinsam zur Prüfung fahren könnt. Schick mir Modell, Baujahr und das Zeitfenster der Probefahrt. Warte vor der Abfahrt auf die Terminbestätigung. Für 69 € prüfe ich den Fehlerspeicher, die Plausibilität des Kilometerstands anhand verfügbarer Daten und die Lackdicke an geeigneten Stellen. Das ersetzt keine mechanische Prüfung auf einer Hebebühne.</p>
        <div className="my-7 flex flex-wrap gap-3">
          <a className="btn-primary" href={"https://wa.me/4915563047044?text=" + encodeURIComponent("Ich möchte einen Gebrauchtwagen aus Markkleeberg prüfen lassen. Modell, Baujahr und Zeitfenster der Probefahrt sind …")}>Per WhatsApp anfragen</a>
          <Link className="btn-secondary" href="/leistungen/gebrauchtwagen-kaufpruefung-leipzig">Prüfumfang und Buchung</Link>
          
        </div>
        <p>Termine nach Absprache · Schenkendorfstraße 33, 04275 Leipzig</p>
        <Link className="text-blue-700 underline" href="/anfahrt">Anfahrt und Parkplatz gegenüber</Link>
      </article>
    <section className="mx-auto max-w-3xl px-5 py-8"><h2 className="text-xl font-bold">So bereitest du die Anfrage vor</h2><p className="mt-3 leading-7">Frage den Verkäufer vor der Probefahrt, ob ein Diagnosegerät angeschlossen werden darf. Plane für Hinweg und Rückgabe genug Zeit ein. Notiere Auffälligkeiten wie Warnlampen beim Start oder Aussetzer während der Fahrt. Ein leerer Fehlerspeicher allein schließt mechanische Mängel nicht aus.</p></section></main>
  );
}

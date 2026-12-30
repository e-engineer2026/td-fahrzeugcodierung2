import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {absolute:"AHK codieren bei Taucha | Leipzig-Süd | TD"},
  description: "Die Kupplung ist angebaut und der Elektrosatz ist angeschlossen? Ich prüfe vor deiner Fahrt aus Taucha, ob die Software-Inbetriebnahme in Leipzig-Süd möglich ist.",
  alternates: { canonical: "/ahk-codierung-taucha" },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <article className="container-x max-w-3xl py-10">
        <Link href="/" className="text-blue-700">← TD Fahrzeugcodierung</Link>
        <h1 className="mt-6 text-3xl font-black">Anhängerkupplung codieren für Fahrer aus Taucha</h1>
        <p className="mt-4 leading-7">Die Kupplung ist angebaut und der Elektrosatz ist angeschlossen? Ich prüfe vor deiner Fahrt aus Taucha, ob die Software-Inbetriebnahme in Leipzig-Süd möglich ist.</p>
        <h2 className="mt-7 text-xl font-bold">Welche Angaben brauche ich zum Elektrosatz?</h2>
        <p className="mt-3 leading-7">Schick mir für deinen VW, Audi, Škoda, SEAT oder CUPRA das Modell, Baujahr und möglichst die Teilenummer oder ein Foto der Verpackung. Sag dazu, ob Beleuchtung oder Einparkhilfe nach dem Einbau auffällig sind. Die Codierung bei kompatibler Technik kostet 69 €. Montage und Reparaturen an der Verkabelung sind nicht enthalten.</p>
        <div className="my-7 flex flex-wrap gap-3">
          <a className="btn-primary" href={"https://wa.me/4915563047044?text=" + encodeURIComponent("Ich komme aus Taucha und möchte eine AHK codieren lassen. Modell, Baujahr und Elektrosatz sind …")}>Per WhatsApp anfragen</a>
          <Link className="btn-secondary" href="/leistungen/anhaengerkupplung-codieren-leipzig">Details zur AHK-Codierung</Link>
          
        </div>
        <p>Termine nach Absprache · Schenkendorfstraße 33, 04275 Leipzig</p>
        <Link className="text-blue-700 underline" href="/anfahrt">Anfahrt und Parkplatz gegenüber</Link>
      </article>
    <section className="mx-auto max-w-3xl px-5 py-8"><h2 className="text-xl font-bold">So bereitest du die Anfrage vor</h2><p className="mt-3 leading-7">Für die Terminplanung hilft die Artikelnummer des Elektrosatzes. Teile mit, ob das Anhängersteuergerät bereits angeschlossen ist und ob beim Anstecken eines Anhängers eine Fehlermeldung erscheint. Ein Foto der Einbauanleitung mit der Modellzuordnung erleichtert die Unterscheidung zwischen fahrzeugspezifischem und universellem Elektrosatz.</p></section></main>
  );
}

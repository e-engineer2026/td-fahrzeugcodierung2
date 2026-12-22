import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Auf Empfehlung bei TD Fahrzeugcodierung | TD Fahrzeugcodierung",
  description: "Du hast diesen Link bekommen? Wähle eine Leistung oder beschreibe mir direkt, was an deinem Fahrzeug gemacht werden soll.",
  alternates: { canonical: "/empfehlung" },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <article className="container-x max-w-3xl py-10">
        <Link href="/" className="text-blue-700">← TD Fahrzeugcodierung</Link>
        <h1 className="mt-6 text-3xl font-black">Auf Empfehlung bei TD Fahrzeugcodierung</h1>
        <p className="mt-4 leading-7">Du hast diesen Link bekommen? Wähle eine Leistung oder beschreibe mir direkt, was an deinem Fahrzeug gemacht werden soll.</p>
        <h2 className="mt-7 text-xl font-bold">So funktioniert die Empfehlung</h2>
        <p className="mt-3 leading-7">Die WhatsApp-Anfrage enthält das Stichwort TD-FREUND. Lass es einfach in der Nachricht stehen. Den Namen der Person, die mich empfohlen hat, brauche ich nicht. Es gelten die regulären Preise. Möchtest du mich selbst weiterempfehlen? Über den Teilen-Button kannst du den Link vor dem Senden prüfen.</p>
        <div className="my-7 flex flex-wrap gap-3">
          <a className="btn-primary" href={"https://wa.me/4915563047044?text=" + encodeURIComponent("TD-FREUND – Ich komme auf Empfehlung. Mein Fahrzeug, Baujahr und Anliegen sind …")}>Per WhatsApp anfragen</a>
          <Link className="btn-secondary" href="/">Leistungen und Preise</Link>
          <a className="btn-secondary" href={"https://wa.me/?text=" + encodeURIComponent("Für Fahrzeugcodierung und Diagnose in Leipzig kann ich dir TD empfehlen. https://td-fahrzeugcodierung.de/empfehlung")}>Über WhatsApp teilen</a>
        </div>
        <p>Termine nach Absprache · Schenkendorfstraße 33, 04275 Leipzig</p>
        <Link className="text-blue-700 underline" href="/anfahrt">Anfahrt und Parkplatz gegenüber</Link>
      </article>
    </main>
  );
}

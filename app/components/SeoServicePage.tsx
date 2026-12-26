import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, MapPin, MessageCircle, ShieldCheck, Wrench } from "lucide-react";

export type SeoFaq = { question: string; answer: string };
export type SeoRelatedLink = { href: string; label: string; description?: string };

export type SeoServicePageProps = {
  directBooking?: boolean;
  eyebrow: string;
  title: string;
  intro: string;
  benefits: string[];
  models?: string[];
  modelLinks?: SeoRelatedLink[];
  modelsTitle?: string;
  detailsTitle: string;
  details: string[];
  faq: SeoFaq[];
  relatedLinks?: SeoRelatedLink[];
  relatedLinksTitle?: string;
};

const whatsapp = "https://wa.me/4915563047044";
const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU";

export default function SeoServicePage({
  directBooking = false,
  eyebrow,
  title,
  intro,
  benefits,
  models,
  modelLinks,
  modelsTitle = "Häufig angefragte Modelle",
  detailsTitle,
  details,
  faq,
  relatedLinks,
  relatedLinksTitle = "Passende Leistungen und Informationen",
}: SeoServicePageProps) {
  const contactUrl = modelLinks?.length
    ? whatsapp + "?text=" + encodeURIComponent(`Hallo Timo, ich interessiere mich für ${title}.\nModell und Baujahr: \nGewünschte Funktion: \nWunschtermin: `)
    : whatsapp;
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <main className="bg-[#f7fbff] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />

      <header className="border-b border-blue-100 bg-white">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center" aria-label="TD Fahrzeugcodierung – Startseite">
            <Image src="/td-logo-status.webp" alt="TD Fahrzeugcodierung Leipzig" width={128} height={85} className="h-10 w-auto" />
            <span className="ml-2 text-sm font-black sm:text-base">TD <span className="text-blue-600">Fahrzeugcodierung</span></span>
          </Link>
          <Link href="/fahrzeuge" className="text-sm font-bold text-blue-700 hover:underline">Fahrzeuge &amp; Preise</Link>
        </div>
      </header>

      <section className="border-b border-blue-100 bg-white">
        <div className="container-x py-12 sm:py-16 lg:py-20">
          <div className="max-w-4xl">
            <p className="text-sm font-black uppercase tracking-[.16em] text-blue-600">{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{intro}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={directBooking || modelLinks?.length ? "/#fahrzeugauswahl" : "/#buchen"} className="btn-primary">
                {modelLinks?.length ? "Fahrzeug wählen & Preise sehen" : "Preis & Termin konfigurieren"}
              </Link>
              <a href={contactUrl} target="_blank" rel="noreferrer" className="btn-secondary inline-flex items-center justify-center gap-2"><MessageCircle className="h-4 w-4" /> Per WhatsApp anfragen</a>
            </div>
            {modelLinks?.length ? (
              <nav aria-label="Direkt zur Codierliste" className="mt-7 border-t border-blue-100 pt-5">
                <h2 className="font-bold">Direkt zur Codierliste</h2>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  {modelLinks.map(({href, label}) => (
                    <Link key={href} href={href} className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline underline-offset-4">{label}</Link>
                  ))}
                  <Link href="/fahrzeuge" className="inline-flex min-h-11 items-center font-semibold text-blue-700">Alle Modelle →</Link>
                </div>
              </nav>
            ) : null}
          </div>
        </div>
      </section>

      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item, index) => {
            const Icon = [CheckCircle2, MapPin, Wrench, ShieldCheck][index % 4];
            return <div key={item} className="card p-5"><Icon className="h-6 w-6 text-blue-600" /><p className="mt-3 font-bold leading-6">{item}</p></div>;
          })}
        </div>
        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-blue-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-black text-slate-900">TD Fahrzeugcodierung · Leipzig-Süd</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Schenkendorfstraße 33 · 04275 Leipzig · Vor-Ort-Termine nach Vereinbarung</p>
          </div>
          <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="btn-secondary shrink-0">Google-Unternehmensprofil &amp; Standort</a>
        </div>
      </section>

      <section className="border-y border-blue-100 bg-white">
        <div className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">{detailsTitle}</h2>
            <div className="mt-5 space-y-4 text-slate-600">
              {details.map(item => <p key={item} className="leading-7">{item}</p>)}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">So läuft es ab</h2>
            <ol className="mt-5 space-y-4 text-slate-600">
              <li className="card p-4"><strong className="text-slate-900">1. Fahrzeug auswählen:</strong> Marke, Modell, Baujahr und gewünschte Funktion angeben.</li>
              {directBooking
                ? <li className="card p-4"><strong className="text-slate-900">2. Funktionen auswählen</strong> – Der Warenkorb zeigt dir die Einzelpreise und die Gesamtsumme mit Rabatt.</li>
                : <li className="card p-4"><strong className="text-slate-900">2. Machbarkeit prüfen:</strong> Steuergeräte, Softwarestand und vorhandene Hardware werden vor Durchführung berücksichtigt.</li>}
              <li className="card p-4"><strong className="text-slate-900">3. Termin durchführen:</strong> Vor Ort in Leipzig-Süd oder – wenn technisch geeignet – per Remote.</li>
            </ol>
          </div>
        </div>
      </section>

      {models?.length ? (
        <section className="container-x py-12 sm:py-16">
          <h2 className="text-2xl font-black sm:text-3xl">{modelsTitle}</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {models.map(model => <span key={model} className="rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">{model}</span>)}
          </div>
          <Link href="/fahrzeuge" className="mt-6 inline-flex font-bold text-blue-700 hover:underline">Alle unterstützten Fahrzeuge und Preise ansehen →</Link>
        </section>
      ) : null}

      {relatedLinks?.length ? (
        <section className="border-y border-blue-100 bg-white">
          <div className="container-x py-12 sm:py-16">
            <h2 className="text-2xl font-black sm:text-3xl">{relatedLinksTitle}</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map(item => (
                <Link key={item.href} href={item.href} className="card p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <p className="font-black text-blue-700">{item.label} →</p>
                  {item.description ? <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p> : null}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-blue-100 bg-white">
        <div className="container-x py-12 sm:py-16">
          <h2 className="text-2xl font-black sm:text-3xl">Häufige Fragen</h2>
          <div className="mt-6 space-y-3">
            {faq.map(item => (
              <details key={item.question} className="card p-5">
                <summary className="cursor-pointer font-bold">{item.question}</summary>
                <p className="mt-3 leading-7 text-slate-600">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-blue-100 bg-white">
        <div className="container-x flex flex-col gap-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 TD Fahrzeugcodierung · Leipzig &amp; Remote</span>
          <div className="flex flex-wrap gap-4"><Link href="/">Startseite</Link><Link href="/fahrzeuge">Fahrzeuge &amp; Preise</Link><a href={googleMapsUrl} target="_blank" rel="noreferrer">Google-Profil</a><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link></div>
        </div>
      </footer>
    </main>
  );
}

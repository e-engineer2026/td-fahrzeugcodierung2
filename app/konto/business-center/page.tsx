import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CarFront, ChartNoAxesCombined, CreditCard, FileText, Mail, Settings, Users } from "lucide-react";
import { isGuideAdmin } from "../../lib/guideAdmin";
import { shopDatabase } from "../../lib/guideShopDb";
import { searchConsoleConfigured } from "../../lib/searchConsoleSeo";
import { calendarOverview, recentBookingStats } from "../../lib/calAvailability";
import { retrofitOffers } from "../../lib/retrofitOffer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "TD Business Center",
  robots: { index: false, follow: false, noarchive: true },
};

async function requestSummary() {
  try {
    const sql = shopDatabase();
    const [row] = await sql`SELECT count(*) AS total,
      count(*) FILTER (WHERE status='neu') AS new_count,
      count(*) FILTER (WHERE status='termin') AS appointment_count,
      count(*) FILTER (WHERE status='abgeschlossen') AS completed_count
      FROM td_customer_requests WHERE created_at >= now()-interval '30 days'`;
    return {total:Number(row.total),fresh:Number(row.new_count),appointments:Number(row.appointment_count),completed:Number(row.completed_count)};
  } catch {return null;}
}
async function shopSummary() {
  try {
    const sql = shopDatabase();
    const [row] = await sql`
      SELECT count(*) FILTER (WHERE status='pending') AS pending,
        count(*) FILTER (WHERE status='paid') AS paid,
        coalesce(sum(amount_cents) FILTER (WHERE status='paid' AND currency='EUR'
          AND paid_at >= date_trunc('month', now() AT TIME ZONE 'Europe/Berlin') AT TIME ZONE 'Europe/Berlin'), 0) AS monthly_cents
      FROM (
        SELECT status, amount_cents, currency, paid_at FROM td_guide_orders
        UNION ALL
        SELECT status, amount_cents, currency, paid_at FROM td_guide_guest_orders
      ) AS orders`;
    return { pending: Number(row.pending), paid: Number(row.paid), monthlyCents: Number(row.monthly_cents) };
  } catch { return null; }
}

const areas = [
  { title: "Preisverwaltung", icon: CreditCard, description: "Codierungen, Nachrüstungen, Service & Diagnose und Pauschalleistungen zentral bepreisen, suchen und als CSV exportieren.", href: "/konto/preise", action: "Preisliste bearbeiten", status: "Interne Verwaltung" },
  { title: "TD-Wissenszentrale", icon: FileText, description: "Private technische Wissensseite zu Codierungen, Steuergeräten, Infotainment und Flash/Software. Separater Zugang; keine automatische Datensynchronisation.", href: "https://td-codierwissen.technik-lpz.chatgpt.site/", action: "TD-Wissenszentrale öffnen", status: "Externer interner Zugang" },
  { title: "Nachrüstungsfreigaben", icon: CarFront, description: "Fahrzeugbezogene Tests dokumentieren, Pauschalpreis und SFD1-Zuschlag festlegen und einzelne Aufträge freigeben.", href: "/konto/nachruestungsfreigaben", action: "Prüfaufträge öffnen", status: "Interne Verwaltung" },
  { title: "Anfragen & Angebote", icon: Users, description: "Fahrzeug, Machbarkeit, Angebot, persönlicher Termin und Zahlungsstatus in einem Vorgang. Sichere Angebotslinks und Kundenkonto-Anzeige.", href: "/konto/anfragen-verwaltung", action: "Anfragenverwaltung öffnen", status: "Interne Verwaltung" },
  { title: "Terminverwaltung", icon: CalendarDays, description: "Termine über das bestehende Buchungssystem verwalten.", href: "https://app.cal.com/bookings/upcoming", action: "Cal.com öffnen", status: "Externer Zugriff" },
  { title: "Finanzen", icon: CreditCard, description: "Offene PDF-Bestellungen prüfen und bestehende Zahlungsfreigaben verwalten.", href: "/konto/pdf-verwaltung?bereich=zahlungen", action: "Zahlungen verwalten", status: "Vorhandene Verwaltung" },
  { title: "PDF-Shop", icon: FileText, description: "Anleitungen, Entwürfe, Uploads und Freigaben.", href: "/konto/pdf-verwaltung", action: "PDF-Verwaltung öffnen", status: "Vorhandene Verwaltung" },
  { title: "Google-Bewertung", icon: Settings, description: "Sterne, Rezensionen und Prüfdatum manuell aktualisieren.", href: "/konto/bewertung", action: "Bewertung verwalten", status: "Interne Verwaltung" },
  { title: "SEO-Zentrale", icon: ChartNoAxesCombined, description: "Sitemap, IndexNow, Google Search Console und URL-Prüfung.", href: "/konto/seo", action: "SEO-Verwaltung öffnen", status: "Vorhandene Verwaltung" },
  { title: "E-Mail-Zentrale", icon: Mail, description: "Kundenanfragen und Antworten im bestehenden Postfach. Kein direkter Mailimport eingerichtet.", href: "https://mail.google.com/", action: "Postfach öffnen", status: "Externer Zugriff" },
  { title: "Fahrzeugdatenbank", icon: CarFront, description: "Bestehender Fahrzeug- und Codierungskatalog; eine interne Bearbeitung ist noch nicht angebunden.", href: "/fahrzeuge", action: "Fahrzeugkatalog öffnen", status: "Vorhandener Katalog" },
  { title: "Automatisierungen", icon: Settings, description: "IndexNow-Status und bestehende technische Prüfungen. Weitere Jobs sind noch nicht angebunden.", href: "/konto/seo", action: "IndexNow-Status öffnen", status: "Teilweise angebunden" },
];

export default async function BusinessCenter() {
  if (!(await isGuideAdmin())) notFound();
  // Do not display production financial figures in preview deployments.
  const production = process.env.VERCEL_ENV === "production";
  const [summary,calendar,bookings] = production ? await Promise.all([shopSummary(),calendarOverview(),recentBookingStats()]) : [null,null,null];
  const requests = production ? await requestSummary() : null;
  const money = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  const metrics = [
    ["Anfragen (30 Tage)",requests?String(requests.total):"Nicht verfügbar"],
    ["Neue Anfragen (30 Tage)",requests?String(requests.fresh):"Nicht verfügbar"],
    ["Anfragen im Terminstatus (30 Tage)",requests?String(requests.appointments):"Nicht verfügbar"],
    ["Abgeschlossene Anfragen (30 Tage)",requests?String(requests.completed):"Nicht verfügbar"],
    ["Offene PDF-Bestellungen", summary ? String(summary.pending) : "Nicht verfügbar"],
    ["Bezahlte PDF-Bestellungen gesamt", summary ? String(summary.paid) : "Nicht verfügbar"],
    ["PDF-Zahlungen im laufenden Monat", summary ? money.format(summary.monthlyCents / 100) : "Nicht verfügbar"],
    ["Cal.com-Buchungen (30 Tage)",bookings?String(bookings.total):"Nicht verfügbar"],
    ["Cal.com bestätigt (30 Tage)",bookings?String(bookings.accepted):"Nicht verfügbar"],
    ["Cal.com unbestätigt (30 Tage)",bookings?String(bookings.pending):"Nicht verfügbar"],
    ["Cal.com storniert/abgelehnt (30 Tage)",bookings?String(bookings.cancelled):"Nicht verfügbar"],
    ["Anstehende Cal.com-Termine",calendar?String(calendar.upcoming.count)+(calendar.upcoming.more?"+":""):"Nicht verfügbar"],
    ["Offene Terminbestätigungen",calendar?String(calendar.pending.count)+(calendar.pending.more?"+":""):"Nicht verfügbar"],
    ["Nachrüstleistungen im Katalog",String(retrofitOffers.length)],
    ["PayPal-Konfiguration",process.env.PAYPAL_CLIENT_ID&&process.env.PAYPAL_CLIENT_SECRET?"Konfiguriert":"Nicht verbunden"],
    ["Search Console", await searchConsoleConfigured().then(ready => ready ? "Konfiguriert" : "Nicht verbunden").catch(() => "Nicht abrufbar")],
  ];
  return <main className="container-x min-h-screen max-w-6xl py-8 sm:py-12">
    <Link href="/konto" className="text-sm font-bold text-blue-700 hover:underline">← Mein Konto</Link>
    <p className="mt-5 text-xs font-bold uppercase tracking-widest text-blue-700">Interne Verwaltung</p>
    <h1 className="mt-2 text-3xl font-black sm:text-4xl">TD Business Center</h1>
    <p className="mt-2 text-sm text-slate-600">Die zentrale Übersicht für TD Fahrzeugcodierung.</p>
    <section aria-label="Geschäftsübersicht" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 text-slate-950">
        <p className="text-xs text-slate-600">{label}</p>
        <p className="mt-2 break-words text-lg font-black sm:text-2xl">{value}</p>
      </div>)}
    </section>
    <p className="mt-3 text-xs text-slate-600">{production ? (summary ? "Quelle: Shop-Datenbank. Nur als bezahlt markierte EUR-PDF-Bestellungen; kein vollständiger Unternehmensumsatz oder PayPal-Kontostand. Manuelle Gastfreigaben ohne Bestellung sind nicht enthalten." : "Shop-Datenbank derzeit nicht abrufbar.") : "Vorschau: Finanzdaten werden nur in der Produktionsumgebung geladen."} Search-Console-Konfiguration ist keine Bestätigung der API-Verbindung.</p>
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-slate-950"><h2 className="font-black">Nächste Termine &amp; offene Bestätigungen</h2>{calendar?<div className="mt-3 grid gap-3 sm:grid-cols-2">{([["Anstehend",calendar.upcoming],["Unbestätigt",calendar.pending]] as const).map(([label,data])=><div key={label}><h3 className="text-sm font-bold">{label}</h3>{!data.rows.length?<p className="text-sm text-slate-600">Keine Einträge.</p>:data.rows.map((row,i)=><div key={i} className="border-b border-slate-100 py-2 text-sm"><b>{new Intl.DateTimeFormat("de-DE",{dateStyle:"short",timeStyle:"short",timeZone:"Europe/Berlin"}).format(new Date(row.start))}</b> · {row.title}</div>)}</div>)}</div>:<p className="mt-2 text-sm text-slate-600">{production?"Cal.com-Daten nicht abrufbar. CALCOM_API_KEY serverseitig konfigurieren bzw. Verbindung prüfen.":"Vorschau: keine privaten Termindaten."}</p>}<a href="https://app.cal.com/bookings/upcoming" className="mt-3 inline-block text-sm font-bold text-blue-700 underline" target="_blank" rel="noopener noreferrer">Alle Termine verwalten</a></section>
    <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-950"><h2 className="font-black">Kunden, Zahlungen und Nachfrage</h2><p className="mt-2 text-sm text-slate-600">PDF-Zahlungen stammen aus der Shop-Datenbank. Vollständige Serviceumsätze, PayPal-Kontobewegungen, Gmail-Kundenanfragen und Nachfrage-Ranglisten sind noch nicht als Datenquelle verbunden. Auswahlereignisse werden nur mit Analytics-Einwilligung erfasst.</p><div className="mt-3 flex flex-wrap gap-2"><a className="rounded-lg border px-3 py-2 text-sm font-bold" href="https://mail.google.com/" target="_blank" rel="noopener noreferrer">Kundenanfragen</a><a className="rounded-lg border px-3 py-2 text-sm font-bold" href="https://www.paypal.com/activity" target="_blank" rel="noopener noreferrer">PayPal-Aktivität</a><a className="rounded-lg border px-3 py-2 text-sm font-bold" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Funktionsnachfrage</a><Link className="rounded-lg border px-3 py-2 text-sm font-bold" href="/konto/pdf-verwaltung?bereich=zahlungen">PDF-Zahlungen</Link></div></section>
    <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-950"><h2 className="font-black">Marketing und Kundengewinnung</h2><p className="mt-2 text-sm text-slate-600">Die Anfragezahlen beziehen sich auf in den letzten 30 Tagen erstellte Website-Anfragen und deren aktuellen Status. Sie zählen keine WhatsApp-Anfragen oder direkten Cal.com-Buchungen. Fehlende Daten werden nicht als null ausgegeben.</p><div className="mt-3 flex flex-wrap gap-3"><Link className="text-blue-700 underline" href="/konto/seo">Google-Klicks und Impressionen</Link><a className="text-blue-700 underline" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Besucher, Herkunft und Interaktionen (GA4)</a><Link className="text-blue-700 underline" href="/konto/anfragen-verwaltung">Anfragen und Angebote</Link></div><p className="mt-3 text-sm text-slate-600">Cal.com-Buchungen werden nach Erstellungsdatum und aktuellem Status gezählt. GA4-Ereignisse booking_start, booking_success und booking_closed messen den eingebetteten Buchungsablauf bei Analyse-Einwilligung; externe Buchungen und stille Abbrüche sind darin nicht vollständig erfasst. Tatsächliche Serviceumsätze bleiben nicht angebunden.</p></section>
    <section aria-label="Verwaltungsbereiche" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {areas.map(({title, icon: Icon, description, href, action, status}) => <article key={title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-slate-950">
        <Icon size={24} className="text-blue-700" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-black">{title}</h2>
        <p className="mt-1 text-xs font-medium text-slate-500">{status}</p>
        <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
        {href.startsWith("https://") ? <a href={href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800 hover:bg-blue-100">{action}</a> : <Link href={href} className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800 hover:bg-blue-100">{action}</Link>}
      </article>)}
    </section>
  </main>;
}

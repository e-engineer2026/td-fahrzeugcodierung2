import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isGuideAdmin } from "../../lib/guideAdmin";
import { businessRatingSource, readBusinessRating, saveBusinessRating } from "../../lib/businessRating";
import { parseBusinessRating } from "../../lib/businessRatingInput";

export const metadata: Metadata = {
  title: "Google-Bewertung verwalten",
  robots: { index: false, follow: false },
};

function berlinToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
}

async function updateRating(form: FormData) {
  "use server";
  if (!(await isGuideAdmin())) notFound();
  const value = parseBusinessRating(String(form.get("rating") ?? ""), String(form.get("count") ?? ""),
    String(form.get("checkedAt") ?? ""), berlinToday());
  if (!value) redirect("/konto/bewertung?status=invalid");
  try {
    await saveBusinessRating(value);
  } catch {
    redirect("/konto/bewertung?status=error");
  }
  redirect("/konto/bewertung?status=saved");
}

export default async function BusinessRatingPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await isGuideAdmin())) notFound();
  const { status } = await searchParams;
  let unavailable = false;
  const current = await readBusinessRating().catch(() => { unavailable = true; return null; });
  return (
    <main className="container-x max-w-2xl py-10">
      <Link href="/konto/business-center" className="text-blue-700 underline">← TD Business Center</Link>
      <h1 className="mt-4 text-3xl font-black">Google-Bewertung verwalten</h1>
      <p className="mt-3">Lies Sterne und Gesamtzahl direkt im <a className="text-blue-700 underline" href={businessRatingSource} target="_blank" rel="noopener noreferrer">Google-Unternehmensprofil</a> ab. Gespeichert wird nur die Anzeige auf deiner Website, nicht der Eintrag bei Google.</p>
      {status === "saved" && <p role="status" className="mt-3 font-semibold">Bewertung gespeichert.</p>}
      {status === "invalid" && <p role="alert" className="mt-3">Bitte Sterne, Anzahl und ein gültiges Prüfdatum angeben.</p>}
      {(status === "error" || unavailable) && <p role="alert" className="mt-3">Die Bewertungsdatenbank ist derzeit nicht erreichbar.</p>}
      <form action={updateRating} className="mt-6 grid gap-4 rounded-xl border bg-white p-5 text-slate-950">
        <label>Sterne (1 bis 5)<input className="mt-1 block w-full rounded border p-2" name="rating" inputMode="decimal" maxLength={3} required defaultValue={current?.rating.toLocaleString("de-DE")} /></label>
        <label>Rezensionen insgesamt<input className="mt-1 block w-full rounded border p-2" name="count" type="number" min={1} max={99999999} step={1} required defaultValue={current?.reviewCount} /></label>
        <label>Geprüft am<input className="mt-1 block w-full rounded border p-2" name="checkedAt" type="date" min="2007-01-01" max={berlinToday()} required defaultValue={current?.checkedAt} /></label>
        <button className="btn-primary" type="submit">Bewertung auf der Website speichern</button>
      </form>
    </main>
  );
}

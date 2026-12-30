"use client";
import { useEffect, useState } from "react";
import { validCode, cleanCode, visitId } from "../partner/model";
type Entry = { code: string; visit: string; until: number };
const storage = "td_partner_v1";
let current: Entry | undefined;
function stored() {
  try {
    const e = JSON.parse(localStorage.getItem(storage) || "null");
    if (e && e.until > Date.now() && validCode(e.code)) return e as Entry;
    localStorage.removeItem(storage);
  } catch {}
}
function choose(e: Entry) {
  current = e;
  window.dispatchEvent(new Event("td-referral"));
}
export async function record(values: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  const r = await fetch("/api/partner", {
    method: "POST",
    body: data,
    keepalive: true,
  });
  if (!r.ok) throw Error((await r.json()).error || "Zuordnung fehlgeschlagen.");
}
let landing: Entry | undefined;
export function ReferralLanding({ code }: { code: string }) {
  const [entry, set] = useState<Entry>(),
    [note, say] = useState("Empfehlung wird geprüft …"),
    [saved, mark] = useState(false);
  useEffect(() => {
    if (!validCode(code)) {
      say("Empfehlungscode ungültig.");
      return;
    }
    if (landing?.code !== code)
      landing = {
        code,
        visit: crypto.randomUUID(),
        until: Date.now() + 2592000000,
      };
    const v = landing;
    record({
      action: "visit",
      code,
      id: v.visit,
      source:
        new URLSearchParams(location.search).get("src") === "qr"
          ? "qr"
          : "link",
    })
      .then(() => {
        set(v);
        say("");
        mark(stored()?.code === code);
        if (stored()?.code === code) {
          try {
            localStorage.setItem(
              storage,
              JSON.stringify({ ...v, until: stored()!.until }),
            );
          } catch {}
        }
      })
      .catch((e) => say(String(e)));
  }, [code]);
  function remember() {
    try {
      if (saved) localStorage.removeItem(storage);
      else localStorage.setItem(storage, JSON.stringify(entry));
      mark(!saved);
    } catch {
      say(
        "Speichern auf diesem Gerät nicht möglich. Die direkte Anfrage funktioniert weiterhin.",
      );
    }
  }
  return (
    <div>
      {entry && (
        <>
          <input type="hidden" name="visit" value={entry.visit} />
          <p>
            Empfehlung über <strong>TD-{code.toUpperCase()}</strong>
          </p>
          <label>
            <input type="checkbox" checked={saved} onChange={remember} /> Diese
            Empfehlung für spätere Buchungen auf diesem Gerät 30 Tage merken.
          </label>
          <a
            href={
              "/?tdref=" + code + "&tdvisit=" + entry.visit + "#fahrzeugauswahl"
            }
          >
            Zur normalen Onlinebuchung mit Fahrzeugauswahl →
          </a>
        </>
      )}
      <p role="status">{note}</p>
    </div>
  );
}
export function useReferral() {
  const [entry, set] = useState<Entry>({ code: "", visit: "", until: 0 });
  useEffect(() => {
    const q = new URLSearchParams(location.search),
      code = q.get("tdref") || "";
    if (!current && validCode(code))
      current = {
        code,
        visit: visitId(q.get("tdvisit")) || "",
        until: Date.now() + 2592000000,
      };
    const update = () => {
      const v = current || stored();
      set(v && v.until > Date.now() ? v : { code: "", visit: "", until: 0 });
    };
    update();
    window.addEventListener("td-referral", update);
    const t = setInterval(() => {
      if (
        (current?.until || entry.until) &&
        Date.now() >= (current?.until || entry.until)
      )
        update();
    }, 60000);
    return () => {
      window.removeEventListener("td-referral", update);
      clearInterval(t);
    };
  }, [entry.until]);
  function change(s: string) {
    const code = cleanCode(s);
    if (code !== entry.code) {
      try {
        localStorage.removeItem(storage);
      } catch {}
      const url = new URL(location.href);
      if (url.searchParams.has("tdref")) {
        url.searchParams.delete("tdref");
        url.searchParams.delete("tdvisit");
        history.replaceState(history.state, "", url);
      }
      choose({ code, visit: "", until: Date.now() + 2592000000 });
    }
  }
  const field = (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-left text-sm text-slate-800">
      <label className="block font-semibold">
        Empfehlungscode (optional)
        <input
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-base text-slate-900"
          autoComplete="off"
          placeholder="Code der Werkstatt"
          value={entry.code.toUpperCase()}
          maxLength={19}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      {entry.code && (
        <>
          <button
            type="button"
            className="my-1 font-semibold text-blue-700 underline"
            onClick={() => change("")}
          >
            Zuordnung entfernen
          </button>
          <p>
            Der Betrieb sieht Status und Beträge und erhält bei Erfolg 20 % auf
            die Leistung. Kontaktdaten werden nicht an ihn übermittelt.
          </p>
        </>
      )}
    </div>
  );
  return { entry, field };
}

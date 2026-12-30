"use client";
import { useEffect, useState, useRef, useCallback, FormEvent } from "react";
import { useUser, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import {
  money,
  stages,
  services,
  type Firm,
  type Job,
  type View,
} from "./model";
import "./portal.css";
import Push from "./Push";
import { ReferralLanding } from "../components/Referral";
import { conversion } from "./model";
const url = "/api/partner",
  link = (code: string) => "https://td-fahrzeugcodierung.de/partner?p=" + code;
const materials = [
  "Thekenaufsteller",
  "Visitenkarte",
  "Partnerurkunde",
  "Leistungsblatt",
];
const plans = [
  "Business · ab 1 Auftrag",
  "Plus · ab 5 Aufträgen",
  "Premium · ab 15 Aufträgen",
];
const options = [
  "Kennenlernen & kostenlose Vorführung",
  "Express-Termin",
  "Fester Codierungstag",
  "Sammeltermin",
  "Händlerpreis statt Provision",
  "White-Label-Service",
];
async function download(f: Firm, title: string, j?: Job) {
  const { paper } = await import("./doc");
  const card = title === materials[1],
    stand = title === materials[0],
    certificate = title === materials[2],
    quote = title === "Kostenvoranschlag";
  const qr =
    !j && !certificate
      ? await (
          await import("qrcode")
        ).toDataURL(link(f.code) + "&src=qr", { width: 600, margin: 4 })
      : "";
  const lines = j
    ? [
        j.vehicle,
        "Vorgang " + j.id.slice(0, 8),
        "",
        j.work,
        "",
        ...(quote
          ? [
              j.details,
              "",
              "Leistung   " + money(j.cents),
              "Anfahrt   " + money(j.travel),
              "Summe   " + money(j.cents + j.travel),
              "Unverbindliche Schätzung für den beschriebenen Umfang.",
            ]
          : [j.report]),
      ]
    : card
      ? ["TD Fahrzeugcodierung · 01556 3047044"]
      : certificate
        ? [
            "TD Fahrzeugcodierung bestätigt die Zusammenarbeit mit",
            f.name,
            "als regionalem Kooperationspartner in Leipzig.",
            "",
            "Partnerkennung   " + f.code,
            "Gültig während der aktiven Zusammenarbeit.",
            "",
            "Timo Drechsler · TD Fahrzeugcodierung",
          ]
        : [
            "TD Fahrzeugcodierung · Leipzig",
            services,
            "",
            "Diagnose und Codierung bei SFD1 und SFD2 je nach Fahrzeug",
            "CarPlay, Android Auto und Codierung von Nachrüstungen",
            "Kaufprüfung mit Lackdickenmessung und KM-Plausibilitätscheck",
            "",
            ...(stand
              ? []
              : [
                  "Bei der Kaufprüfung lese ich erreichbare Steuergeräte aus, vergleiche verfügbare Kilometerangaben und dokumentiere die Lackstärken. Ein vollständiges mechanisches Gutachten ist separat erforderlich.",
                  "",
                  "Für die Anfrage genügen Modell, Baujahr und der gewünschte Service. Ob eine Funktion verfügbar ist, hängt von Ausstattung und Software ab.",
                  "",
                  "Mobiler Einsatz bis 20 km ab Leipzig-Süd · 2 € je einfachem Kilometer",
                  "",
                ]),
            "QR-Code scannen und Termin anfragen",
            "01556 3047044 · td-fahrzeugcodierung.de",
          ];
  const bytes = await paper(
    card ? "Termin anfragen" : stand ? "Ihr Fahrzeug im Check" : title,
    f.name,
    lines,
    f.logo,
    qr,
    card ? "card" : stand ? "stand" : "A4",
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
  );
  a.download = "TD-" + title + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Hidden({ data }: { data: Record<string, string> }) {
  return (
    <>
      {Object.entries(data).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
    </>
  );
}
function Photo({ name, label }: { name: string; label: string }) {
  return (
    <label>
      {label}
      <input type="file" accept="image/jpeg,image/png,image/webp" name={name} />
    </label>
  );
}
async function compress(file: File, logo: boolean) {
  const img = await createImageBitmap(file),
    s = Math.min(1, (logo ? 500 : 1600) / Math.max(img.width, img.height)),
    canvas = document.createElement("canvas");
  canvas.width = img.width * s;
  canvas.height = img.height * s;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Foto unlesbar."))),
      "image/jpeg",
      0.78,
    ),
  );
}
export default function Portal() {
  const { user } = useUser();
  return <Session key={user?.id || "guest"} />;
}
function Session() {
  const { isSignedIn, isLoaded, user } = useUser();
  const [ref, setRef] = useState(""),
    [view, setView] = useState<View>(),
    [msg, message] = useState(""),
    [busy, setBusy] = useState(false),
    [copy, setCopy] = useState<Job>(),
    [done, setDone] = useState(false);
  const seen = useRef(""),
    key = useRef(""),
    running = useRef(false);
  const refresh = useCallback(async () => {
    if (!isSignedIn || new URLSearchParams(location.search).has("p")) return;
    try {
      const r = await fetch(url, { cache: "no-store" }),
        v = await r.json();
      if (!r.ok) {
        setView(undefined);
        throw Error(v.error);
      }
      const stamp = JSON.stringify([
        v.jobs.map((j: Job) => [j.id, j.version]),
        v.firms.map((f: Firm) => [f.code, f.active]),
      ]);
      if (seen.current && seen.current !== stamp)
        message("Neue Anfrage oder Statusänderung im Partnerportal");
      seen.current = stamp || "-";
      setView(v);
    } catch (e) {
      message(String(e));
    }
  }, [isSignedIn]);
  useEffect(() => {
    setRef(new URLSearchParams(location.search).get("p") || "");
    setView(undefined);
    seen.current = "";
    void refresh();
    const t = setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    return () => clearInterval(t);
  }, [refresh, user?.id]);
  async function send(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (running.current) return;
    running.current = true;
    setBusy(true);
    message("");
    const form = ev.currentTarget,
      data = new FormData(form),
      action = data.get("action");
    try {
      if (action === "refer" || action === "job")
        data.set("id", (key.current ||= crypto.randomUUID()));
      for (const k of ["photo", "document", "logo"]) {
        const f = data.get(k);
        if (f instanceof File && f.size)
          data.set(k, await compress(f, k === "logo"), "bild.jpg");
      }
      const r = await fetch(url, { method: "POST", body: data }),
        v = await r.json();
      if (!r.ok) throw Error(v.error);
      key.current = "";
      if (action === "refer") setDone(true);
      if (action === "create") form.reset();
      if (action === "job") {
        form.reset();
        setCopy(undefined);
      }
      await refresh();
      message(
        action === "job" || action === "refer"
          ? "Anfrage eingegangen. TD bestätigt den Termin separat."
          : "Gespeichert.",
      );
    } catch (e) {
      message(String(e));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  const firm = view?.firms[0],
    admin = view?.admin;
  function request(code: string, direct: boolean) {
    return (
      <form id="td-new" key={copy?.id || "new"} onSubmit={send}>
        <h2>
          {direct
            ? "Termin über einen Partner anfragen"
            : "Neuen Auftrag anfragen"}
        </h2>
        <Hidden data={{ code, action: direct ? "refer" : "job" }} />
        {direct && <ReferralLanding code={code} />}
        <input hidden tabIndex={-1} autoComplete="off" name="website" />
        {direct && (
          <label>
            Telefon oder E-Mail für die Rückmeldung
            <input name="contact" required maxLength={140} />
          </label>
        )}
        <label>
          Modell und Baujahr
          <input
            required
            name="vehicle"
            placeholder="z. B. VW Golf VIII, 2024"
            defaultValue={copy?.vehicle}
            maxLength={100}
          />
        </label>
        <label>
          Auftrag und Wunschtermin
          <textarea
            required
            name="work"
            defaultValue={copy?.work}
            maxLength={700}
          />
        </label>
        {!direct && (
          <details>
            <summary>FIN, Fahrzeugschein oder Diagnose ergänzen</summary>
            <p>
              Optional. Bitte Halterdaten und Kennzeichen schwärzen. Fotos
              werden verkleinert. Dateien und FIN werden nach 30 Tagen zur
              Löschung vorgemerkt.
            </p>
            <label>
              FIN · 17 Zeichen
              <input name="fin" pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}" />
            </label>
            <Photo name="document" label="Fahrzeugschein als Foto" />
            <Photo name="photo" label="Technisches Foto" />
            <label>
              Autoscan · TXT, LOG oder CSV bis 450 KB
              <input type="file" name="scan" accept=".txt,.log,.csv" />
            </label>
          </details>
        )}
        {direct && (
          <p>
            Vor Ort bis 20 km ab Leipzig-Süd kostet die Anfahrt 2 € je einfachem
            Kilometer. Der vermittelnde Betrieb sieht Vorgangsnummer, Status und
            Beträge. Kontaktdaten und Nachricht gehen nur an TD. Bei
            erfolgreicher Vermittlung erhält der Betrieb 20 % auf die Leistung.
          </p>
        )}
        <label>
          <input type="checkbox" required name="agree" /> Ich darf diese Daten
          übermitteln und habe die{" "}
          <a href="/datenschutz">Datenschutzhinweise</a> gelesen.
        </label>
        <button disabled={busy}>Unverbindlich anfragen</button>
      </form>
    );
  }
  return (
    <main className="tdp">
      <header>
        <a href="/">
          <img
            src="/td-logo-status.webp"
            alt="TD Fahrzeugcodierung"
            width="92"
          />
        </a>{" "}
        Leipzig-Süd <UserButton />
      </header>
      {msg && (
        <aside role="status">
          {msg} <button onClick={() => message("")}>OK</button>
        </aside>
      )}
      {ref ? (
        done ? (
          <section>Danke für Ihre Anfrage. Ich melde mich bei Ihnen.</section>
        ) : (
          request(ref, true)
        )
      ) : (
        <>
          <section className="intro">
            <small>TD FAHRZEUGCODIERUNG / PARTNER</small>
            <h1>
              {admin
                ? "Partnerverwaltung"
                : firm
                  ? firm.name
                  : "Technische Unterstützung für Ihren Kfz-Betrieb"}
            </h1>
            {!firm && !admin && (
              <p>
                Sie haben eine Anhängerkupplung eingebaut oder ein Steuergerät
                ersetzt? Ich prüfe die passende Codierung und komme nach
                Absprache in Ihre Werkstatt.
              </p>
            )}
            <p>
              20 % Provision auf abgeschlossene und bezahlte Dienstleistungen.
              Für die Anfahrt berechne ich einmalig 2 € je einfachem
              Entfernungskilometer bis 20 km ab Leipzig-Süd. Die Anfahrt bleibt
              provisionsfrei.
            </p>
            {!isSignedIn && isLoaded && (
              <>
                <SignUpButton mode="modal">
                  <button>Partner werden</button>
                </SignUpButton>{" "}
                <SignInButton mode="modal">
                  <button>Anmelden</button>
                </SignInButton>
              </>
            )}
          </section>
          {!firm && !admin && (
            <section>
              <h2>Was ich für Sie übernehme</h2>
              <p>{services}</p>
              <p>
                Je nach Modell und Ausstattung biete ich Diagnose und Codierung
                bei SFD1 und SFD2, Parametrierung, Schlüsselanlernen, CarPlay
                und Android Auto an. Zur Kaufprüfung gehören
                Lackschichtdickenmessung und KM-Check auf Plausibilität.
              </p>
              <p>
                Keine Mindestabnahme, keine laufenden Partnergebühren und keine
                Vertragsbindung. Ich stimme Termine bevorzugt mit Ihnen ab und
                werbe Ihre Kunden nicht aktiv ab.
              </p>
              <p>
                Gern zeige ich Ihnen die Möglichkeiten bei einem kostenlosen
                Kennenlerntermin an einem passenden Fahrzeug. Express-Service
                und feste Codierungstage vereinbaren wir nach Verfügbarkeit.
              </p>
              <details>
                <summary>Partnerstufen und Sonderkonditionen</summary>
                {plans.map((p, i) => (
                  <p key={p}>
                    {p} pro Monat ·{" "}
                    {
                      [
                        "QR-Code und Druckvorlagen",
                        "zusätzlich telefonische Technikberatung",
                        "zusätzlich feste Codierungstage und Auftritt unter Ihrer Marke nach Absprache",
                      ][i]
                    }
                  </p>
                ))}
                <p>
                  Für Sammeltermine am selben Ort fällt die Anfahrt nur einmal
                  an. Händlerpreise vereinbaren wir alternativ zur Vermittlung
                  vorab separat.
                </p>
              </details>
            </section>
          )}
          {isSignedIn && view && !firm && !admin && (
            <form onSubmit={send}>
              <h2>Betrieb anmelden</h2>
              <Hidden data={{ action: "register" }} />
              <label>
                Firma
                <input name="name" required maxLength={60} />
              </label>
              <label>
                Ansprechpartner und Telefon oder E-Mail
                <input required name="contact" maxLength={140} />
              </label>
              <Photo
                name="logo"
                label="Eigenes Firmenlogo für PDF-Dokumente (optional)"
              />
              <label>
                Interesse
                <select name="interest">
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <button disabled={busy}>Freischaltung anfragen</button>
            </form>
          )}
          {isSignedIn && view && (
            <>
              {(admin || firm?.active) && (
                <section>
                  <h2>Benachrichtigungen</h2>
                  <Push />
                </section>
              )}
              {admin && (
                <details>
                  <summary>+ Partner ohne Registrierung anlegen</summary>
                  <form onSubmit={send}>
                    <Hidden data={{ action: "create" }} />
                    <h2>Neuer Vermittlungspartner</h2>
                    <label>
                      Betrieb
                      <input name="name" required maxLength={60} />
                    </label>
                    <label>
                      Kontakt für TD
                      <input name="contact" required maxLength={140} />
                    </label>
                    <p>
                      Der Code ist sofort nutzbar. Es entsteht kein
                      Benutzerkonto. Der Betrieb erhält keine automatische
                      Einladung.
                    </p>
                    <button disabled={busy}>
                      Partner anlegen und aktivieren
                    </button>
                  </form>
                </details>
              )}
              {view.firms.map((f) => (
                <section key={f.code}>
                  <h2>{f.name}</h2>
                  <p>
                    <strong>TD-{f.code.toUpperCase()}</strong> ·{" "}
                    {f.manual ? "ohne Partnerkonto" : "mit Partnerkonto"}
                  </p>
                  <div className="tdstats">
                    {[
                      ["QR-Aufrufe", f.scans],
                      ["Linkaufrufe", f.links],
                      ["Vermittlungen", f.referred],
                      ["Gebucht", f.booked],
                      ["QR-Buchungsquote", conversion(f.converted, f.scans)],
                      ["Buchungsquote", conversion(f.booked, f.referred)],
                    ].map(([label, num]) => (
                      <div key={label}>
                        <strong>{num}</strong>
                        <br />
                        {label}
                      </div>
                    ))}
                  </div>
                  <details>
                    <summary>Wie wird gezählt?</summary>
                    <p>
                      Gesamter Zeitraum. QR-Aufrufe zählen Seitenaufrufe über
                      neu erstellte Druckvorlagen. Alte QR-Codes zählen als
                      Link. Pro QR-Aufruf zählt höchstens eine Buchung. Die
                      allgemeine Quote bezieht sich auf alle Vermittlungen, ohne
                      eigene Werkstattaufträge. Als gebucht zählen die Status
                      Termin und Abgeschlossen. Kalenderangaben vor der
                      Bestätigung prüfen.
                    </p>
                  </details>
                  <p>
                    {f.contact} · {f.interest}
                  </p>
                  {admin && (
                    <form onSubmit={send}>
                      <Hidden
                        data={{
                          action: "activate",
                          code: f.code,
                          active: f.active ? "no" : "yes",
                        }}
                      />
                      <button disabled={busy}>
                        {f.active ? "Zugang sperren" : "Betrieb freischalten"}
                      </button>
                    </form>
                  )}
                  {!f.active ? (
                    <p>Zugang derzeit inaktiv. Freischaltung durch TD.</p>
                  ) : (
                    <>
                      <p>
                        {f.count} bezahlte Aufträge im laufenden Monat ·{" "}
                        {f.count
                          ? plans[f.count >= 15 ? 2 : f.count >= 5 ? 1 : 0]
                          : "Startphase"}
                      </p>
                      <a href={link(f.code)}>{link(f.code)}</a>
                      <div>
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                "TD-" + f.code.toUpperCase(),
                              );
                              message("Empfehlungscode kopiert.");
                            } catch {
                              message(
                                "Bitte den angezeigten Code markieren und kopieren.",
                              );
                            }
                          }}
                        >
                          Code kopieren
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              const a = document.createElement("a");
                              a.href = await (
                                await import("qrcode")
                              ).toDataURL(link(f.code) + "&src=qr", {
                                width: 1200,
                                margin: 4,
                              });
                              a.download = "TD-QR-" + f.code + ".png";
                              a.click();
                            } catch {
                              message("QR-Code nicht verfügbar.");
                            }
                          }}
                        >
                          QR-Code als PNG ↓
                        </button>
                      </div>
                      <div>
                        {materials.map((t) => (
                          <button
                            key={t}
                            onClick={() =>
                              download(f, t).catch(() =>
                                message("PDF konnte nicht erstellt werden."),
                              )
                            }
                          >
                            {t} ↓
                          </button>
                        ))}
                      </div>
                      {view.statements
                        .filter((s) => s.code === f.code)
                        .map((s) => (
                          <p key={s.month}>
                            <a
                              href={
                                url + "?month=" + s.month + "&code=" + f.code
                              }
                            >
                              Provision {s.month} · {money(s.total)} · PDF
                            </a>
                          </p>
                        ))}
                    </>
                  )}
                </section>
              ))}
              {!admin && firm?.active && request(firm.code, false)}
              <h2>Vorgänge · Aktualisierung alle 30 Sekunden</h2>
              {view.jobs.length === 0 && <p>Keine sichtbaren Aufträge.</p>}
              {view.jobs.map((j) => {
                const f = view.firms.find((x) => x.code === j.code)!;
                return (
                  <section key={j.id}>
                    <small>
                      {f.name} · {j.channel} · {j.id.slice(0, 8)} ·{" "}
                      {new Date(j.created).toLocaleDateString("de-DE")}
                    </small>
                    <h2>
                      {j.vehicle} · {j.state}
                    </h2>
                    <p>{j.work}</p>
                    <p>
                      {j.contact} {j.fin}
                    </p>
                    {j.files?.map((t, i) => (
                      <a key={i} href={url + "?id=" + j.id + "&file=" + i}>
                        {t} ↓{" "}
                      </a>
                    ))}
                    <p>
                      Leistung {money(j.cents)} · Anfahrt {money(j.travel)} ·
                      Provision {money(j.fee)}
                    </p>
                    <p>{j.details}</p>
                    {j.cents > 0 && (admin || j.own) && (
                      <button
                        onClick={() =>
                          download(f, "Kostenvoranschlag", j).catch(() =>
                            message("PDF-Fehler"),
                          )
                        }
                      >
                        Kostenvoranschlag ↓
                      </button>
                    )}
                    {j.report && (
                      <button
                        onClick={() =>
                          download(f, "Prüfprotokoll", j).catch(() =>
                            message("PDF-Fehler"),
                          )
                        }
                      >
                        Prüfprotokoll ↓
                      </button>
                    )}
                    {!admin && j.own && (
                      <button
                        onClick={() => {
                          setCopy(j);
                          document.getElementById("td-new")?.scrollIntoView();
                        }}
                      >
                        Auftrag erneut vorbereiten
                      </button>
                    )}
                    {admin && !j.month && (
                      <details>
                        <summary>Auftrag bearbeiten</summary>
                        <form key={j.version} onSubmit={send}>
                          <Hidden
                            data={{
                              action: "update",
                              id: j.id,
                              version: String(j.version),
                            }}
                          />
                          <label>
                            Status
                            <select name="state" defaultValue={j.state}>
                              {stages.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Leistung in €
                            <input
                              name="price"
                              required
                              defaultValue={j.cents / 100}
                            />
                          </label>
                          <label>
                            Einfache km · bei Sammeltermin nur einmal
                            <input
                              name="km"
                              required
                              defaultValue={j.travel / 200}
                            />
                          </label>
                          <label>
                            Leistungsumfang und Termin
                            <textarea
                              name="details"
                              maxLength={1000}
                              defaultValue={j.details}
                            />
                          </label>
                          <label>
                            Prüfprotokoll · Befunde, Messwerte und Hinweise
                            <textarea
                              name="report"
                              maxLength={3000}
                              defaultValue={j.report}
                            />
                          </label>
                          <label>
                            <input type="checkbox" value="yes" name="paid" />{" "}
                            Zahlung erhalten und Provision endgültig buchen
                          </label>
                          <button disabled={busy}>Speichern</button>
                        </form>
                      </details>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </>
      )}
      <footer>
        TD Fahrzeugcodierung · Timo Drechsler
        <br />
        <a href="tel:+4915563047044">
          Technik & Express · 01556 3047044
        </a> · <a href="https://wa.me/4915563047044">WhatsApp</a> ·{" "}
        <a href="/impressum">Impressum</a> ·{" "}
        <a href="/datenschutz">Datenschutz</a>
      </footer>
    </main>
  );
}

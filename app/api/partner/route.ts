import { auth, clerkClient } from "@clerk/nextjs/server";
import { randomBytes } from "node:crypto";
import { partners } from "../../lib/partnerDb";
import { amounts, vinOK, stages } from "../../partner/model";
import {
  privateHeaders,
  allowRequest,
  sameOrigin,
} from "../../lib/customerRequests";
const reply = (data: unknown, status = 200) =>
  Response.json(data, { headers: privateHeaders, status });
const fail = (error = "Eingaben prüfen.", status = 400) =>
  reply({ error }, status);
async function identity() {
  const { userId } = await auth();
  if (!userId) return { uid: "", admin: false };
  const user = await (await clerkClient()).users.getUser(userId);
  const addr = user.primaryEmailAddress;
  const uid = addr?.verification?.status === "verified" ? userId : "";
  return {
    uid,
    admin: Boolean(
      uid &&
      addr?.emailAddress.toLowerCase() ===
        process.env.TD_GUIDE_OWNER_ADMIN_EMAIL?.trim().toLowerCase(),
    ),
  };
}
export async function GET(req: Request) {
  try {
    const { uid, admin } = await identity();
    if (!uid) return fail("Bitte mit bestätigter E-Mail anmelden.", 401);
    const sql = await partners(),
      q = new URL(req.url).searchParams;
    if (q.has("month")) {
      const [row] =
        await sql`select doc from td_partner_month join td_firms using(code) where code=${q.get("code")} and month=${q.get("month")} and (${admin} or (uid=${uid} and active))`;
      if (!row) return fail("Kein Dokument.", 404);
      return new Response(new Uint8Array(Buffer.from(row.doc, "base64")), {
        headers: {
          ...privateHeaders,
          "Content-Type": "application/pdf",
          "Content-Disposition": "attachment; filename=TD-Provision.pdf",
        },
      });
    }
    if (q.has("file")) {
      if (!admin) return fail("Kein Zugriff.", 403);
      const [row] =
        await sql`select uploads -> ${Number(q.get("file"))}::int as item from td_partner_jobs where id=${q.get("id")} and created>now()-interval '30 days'`;
      if (!row?.item) return fail("Datei fehlt.", 404);
      const jpg = row.item.jpg;
      return new Response(
        new Uint8Array(Buffer.from(row.item.data, "base64")),
        {
          headers: {
            ...privateHeaders,
            "Content-Type": jpg ? "image/jpeg" : "text/plain",
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition":
              "attachment; filename=TD-" + (jpg ? "Foto.jpg" : "Scan.txt"),
          },
        },
      );
    }
    const firms =
      await sql`select code,name,active,contact,interest,logo,(select count(*)::int from td_partner_jobs j where j.code=f.code and month=to_char(now() at time zone 'Europe/Berlin','YYYY-MM')) as count from td_firms f where ${admin} or uid=${uid} order by active,name`;
    const jobs =
      await sql`select id,code,own,created,state,cents,travel,fee,month,version,case when ${admin} or own then vehicle else 'Direktanfrage' end vehicle,case when ${admin} or own then work else '' end as work,case when ${admin} or own then details else '' end details,case when ${admin} or own then report else '' end report,case when ${admin} then j.contact else '' end contact,case when ${admin} and created>now()-interval '30 days' then fin else '' end fin,case when ${admin} then files else '{}' end files from td_partner_jobs j join td_firms using(code) where ${admin} or (uid=${uid} and active) order by created desc limit 300`;
    const statements =
      await sql`select code,month,total::int from td_partner_month join td_firms using(code) where ${admin} or (uid=${uid} and active) order by month desc`;
    return reply({ admin, firms, jobs, statements });
  } catch {
    return fail("Portal vorübergehend nicht verfügbar.", 503);
  }
}
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bitte die Hauptdomain verwenden.", 403);
  if (
    !Number(req.headers.get("content-length")) ||
    Number(req.headers.get("content-length")) > 2600000
  )
    return fail("Maximal 2,5 MB pro Anfrage.");
  try {
    const form = await req.formData();
    const val = (k: string, max = 100, required = false) => {
      const s = String(form.get(k) ?? "").trim();
      if (s.length > max || (required && !s)) throw new RangeError();
      return s;
    };
    const action = val("action"),
      code = val("code"),
      id = val("id");
    const { uid, admin } =
      action === "refer" ? { uid: "", admin: false } : await identity();
    if (!uid && action !== "refer") return fail("Bitte anmelden.", 401);
    if (!admin && !(await allowRequest(req)))
      return fail("Anfragelimit erreicht.", 429);
    const sql = await partners();
    async function upload(key: string, max: number, label: string) {
      const f = form.get(key);
      if (!(f instanceof File) || !f.size) return null;
      if (f.size > max) throw new RangeError();
      const buf = Buffer.from(await f.arrayBuffer()),
        jpg = key !== "scan";
      if (
        jpg
          ? !buf.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
          : buf.includes(0)
      )
        throw new RangeError();
      return { label, jpg, data: buf.toString("base64") };
    }
    const contact = () => val("contact", 140, true);
    if (action === "register" && !admin) {
      const logo = (await upload("logo", 160000, "Logo"))?.data || "";
      await sql`insert into td_firms(uid,code,name,contact,interest,logo) values(${uid},${randomBytes(8).toString("hex")},${val("name", 60, true)},${contact()},${val("interest", 500)},${logo}) on conflict(uid) do nothing`;
      return reply({ ok: true });
    }
    if (action === "activate" && admin) {
      await sql`update td_firms set active=${val("active") === "yes"} where code=${code}`;
      return reply({ ok: true });
    }
    if (action === "job" || action === "refer") {
      const own = action === "job",
        fin = own ? val("fin", 17).toUpperCase() : "";
      if (!vinOK(fin) || val("website") || !val("agree"))
        return fail("FIN und Bestätigung prüfen.");
      const files = own
        ? (
            await Promise.all([
              upload("photo", 1000000, "Foto"),
              upload("document", 1000000, "Fahrzeugschein"),
              upload("scan", 450000, "Autoscan"),
            ])
          ).filter((x) => x !== null)
        : [];
      const [row] =
        await sql`insert into td_partner_jobs(id,code,own,vehicle,work,contact,fin,uploads,files) select ${id}::uuid,code,${own},${val("vehicle", 100, true)},${val("work", 700, true)},${own ? "" : contact()},${fin},${JSON.stringify(files)}::jsonb,array(select jsonb_array_elements_text(${JSON.stringify(files.map((x) => x.label))}::jsonb)) from td_firms where active and code=${code} and (${!own} or uid=${uid}) on conflict do nothing returning id`;
      return row
        ? reply({ ok: true })
        : fail("Verweis inaktiv oder Anfrage bereits vorhanden.", 409);
    }
    if (action === "update" && admin) {
      const state = val("state"),
        paid = val("paid") === "yes";
      if (
        !stages.some((s) => s === state) ||
        (paid && state !== "Abgeschlossen")
      )
        return fail("Zahlungen nur bei abgeschlossenen Aufträgen bestätigen.");
      let a;
      try {
        a = amounts(val("price"), val("km"));
      } catch {
        return fail("Preis oder Entfernung ungültig. Maximal 20 km.");
      }
      if ((paid || state === "Angebot") && !a.cents)
        return fail("Leistungspreis fehlt.");
      const [row] =
        await sql`update td_partner_jobs set state=${state},details=${val("details", 1000)},report=${val("report", 3000)},cents=${a.cents},travel=${a.travel},fee=${paid ? a.fee : 0},month=case when ${paid} then to_char(now() at time zone 'Europe/Berlin','YYYY-MM') end,version=version+1 where id=${id} and version=${Number(val("version"))} and month is null returning id`;
      return row
        ? reply({ ok: true })
        : fail("Vorgang geändert oder bereits abgerechnet. Neu laden.", 409);
    }
    return fail("Kein Zugriff.", 403);
  } catch (e) {
    return e instanceof RangeError
      ? fail("Felder, Dateiformate und Größen prüfen.")
      : fail("Speichern fehlgeschlagen. Bitte später erneut versuchen.", 503);
  }
}

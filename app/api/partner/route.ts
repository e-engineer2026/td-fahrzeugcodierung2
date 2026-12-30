import { alertReferral, publicKey, subscription } from "../../lib/partnerPush";
import { cleanCode, visitId, validCode } from "../../partner/model";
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
      await sql`select code,name,active,contact,interest,logo,uid like 'manual:%' as manual,
 (select count(*)::int from td_partner_visits v where v.code=f.code and source='qr') as scans,
 (select count(*)::int from td_partner_visits v where v.code=f.code and source='link') as links,
 (select count(*)::int from td_partner_jobs j where j.code=f.code and not own) as referred,
 (select count(*)::int from td_partner_jobs j where j.code=f.code and not own and state in ('Termin','Abgeschlossen')) as booked,
 (select count(distinct o.visit)::int from td_partner_origins o join td_partner_jobs j on j.id=o.job join td_partner_visits v on v.id=o.visit where j.code=f.code and v.source='qr' and j.state in ('Termin','Abgeschlossen')) as converted,
 (select count(*)::int from td_partner_jobs j where j.code=f.code and month=to_char(now() at time zone 'Europe/Berlin','YYYY-MM')) as count from td_firms f where ${admin} or uid=${uid} order by active,name`;
    const jobs =
      await sql`select id,code,own,created,state,coalesce((select o.channel from td_partner_origins o where o.job=j.id),case when own then 'Partnerauftrag' else 'Direktanfrage' end) as channel,cents,travel,fee,month,version,case when ${admin} or own then vehicle else 'Direktanfrage' end vehicle,case when ${admin} or own then work else '' end as work,case when ${admin} or own then details else '' end details,case when ${admin} or own then report else '' end report,case when ${admin} then j.contact else '' end contact,case when ${admin} and created>now()-interval '30 days' then fin else '' end fin,case when ${admin} then files else '{}' end files from td_partner_jobs j join td_firms using(code) where ${admin} or (uid=${uid} and active) order by created desc limit 300`;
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
      code = cleanCode(val("code")),
      id = val("id");
    const anonymous = ["refer", "visit", "check", "calendar"].includes(action);
    const { uid, admin } = anonymous
      ? { uid: "", admin: false }
      : await identity();
    if (!uid && !anonymous) return fail("Bitte anmelden.", 401);
    if (!admin && !(await allowRequest(req)))
      return fail("Anfragelimit erreicht.", 429);
    const sql = await partners();
    if (action === "pushKey") return reply({ key: await publicKey(sql) });
    if (action === "pushOn" || action === "pushOff")
      return (await subscription(
        sql,
        uid,
        admin,
        val("subscription", 3500, true),
        action === "pushOff",
      ))
        ? reply({ ok: true })
        : fail("Gerät nicht unterstützt.", 403);
    if (anonymous && !validCode(code))
      return fail("Ungültiger Empfehlungscode.");
    if (action === "visit" || action === "check") {
      const [firm] =
        await sql`select code from td_firms where active and code=${code}`;
      if (!firm) return fail("Dieser Empfehlungscode ist nicht aktiv.");
      if (action === "visit" && visitId(id))
        await sql`insert into td_partner_visits(id,code,source) values(${id},${code},${val("source") === "qr" ? "qr" : "link"}) on conflict do nothing`;
      return reply({ ok: true });
    }
    const visit = visitId(val("visit"));
    if (action === "calendar") {
      if (!visitId(id)) return fail();
      const external = val("booking", 120) || id;
      const [row] = await sql`with newjob as (
       insert into td_partner_jobs(id,code,own,vehicle,work,contact,fin,uploads,files)
       select ${id}::uuid,code,false,${val("vehicle", 160) || "Onlinebuchung"},${"Cal.com · " + external + " · Termin vor Bestätigung in Cal.com abgleichen. " + val("work", 700)},'','',null,'{}'
       from td_firms where active and code=${code} and not exists(select 1 from td_partner_origins where external_id=${"cal:" + external}) on conflict do nothing returning id)
       insert into td_partner_origins(job,visit,channel,external_id) select id,(select id from td_partner_visits where id=${visit} and code=${code} and created>now()-interval '30 days'),'Kalender',${"cal:" + external} from newjob returning job`;
      if (row) alertReferral(code, id);
      if (
        !row &&
        !(
          await sql`select 1 from td_partner_origins where job=${id} and external_id=${"cal:" + external}`
        ).length
      )
        return fail("Zuordnung prüfen.", 409);
      return reply({ ok: true });
    }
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
    if (action === "create" && admin) {
      const generated = randomBytes(4).toString("hex");
      const [added] =
        await sql`insert into td_firms(uid,code,name,contact,interest,logo,active)
      select ${"manual:" + generated},${generated},${val("name", 60, true)},${contact()},'Von TD angelegt','',true
      where not exists(select 1 from td_firms where lower(name)=lower(${val("name", 60, true)}) and lower(contact)=lower(${contact()})) on conflict do nothing returning code`;
      return added
        ? reply({ ok: true, code: added.code })
        : fail("Betrieb bereits vorhanden. Bitte Liste prüfen.", 409);
    }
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
        await sql`with added as (insert into td_partner_jobs(id,code,own,vehicle,work,contact,fin,uploads,files) select ${id}::uuid,code,${own},${val("vehicle", 100, true)},${val("work", 700, true)},${own ? "" : contact()},${fin},${JSON.stringify(files)}::jsonb,array(select jsonb_array_elements_text(${JSON.stringify(files.map((x) => x.label))}::jsonb)) from td_firms where active and code=${code} and (${!own} or uid=${uid}) on conflict do nothing returning id)
 insert into td_partner_origins(job,visit,channel) select id,(select id from td_partner_visits where code=${code} and id=${own ? null : visit} and created>now()-interval '30 days'),${own ? "Partnerauftrag" : "Partnerformular"} from added returning job`;
      if (row && !own) alertReferral(code, id);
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

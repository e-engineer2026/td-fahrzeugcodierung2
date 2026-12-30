import { partners } from "../../lib/partnerDb";
import { paper, summary } from "../../partner/doc";
export const maxDuration = 60;
export async function GET(req: Request) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 401 });
  const sql = await partners();
  await sql`update td_partner_jobs set uploads=null,files='{}',fin='' where created<now()-interval '30 days' and uploads is not null`;
  const due =
    await sql`select distinct j.code,f.name,j.month from td_partner_jobs j join td_firms f using(code) left join td_partner_month m using(code,month) where m.doc is null and j.month<to_char(now() at time zone 'Europe/Berlin','YYYY-MM') order by j.month limit 50`;
  for (const item of due) {
    const jobs =
      await sql`select id,cents,travel,fee from td_partner_jobs where code=${item.code} and month=${item.month} order by created`;
    const doc = await paper(
      "Provisionsübersicht",
      item.name,
      summary(
        item.month,
        jobs.map((j) => ({
          id: j.id,
          cents: j.cents,
          travel: j.travel,
          fee: j.fee,
        })),
      ),
    );
    await sql`insert into td_partner_month values(${item.code},${item.month},${jobs.reduce((s, j) => s + j.fee, 0)},${Buffer.from(doc).toString("base64")}) on conflict do nothing`;
  }
  return Response.json({ count: due.length });
}

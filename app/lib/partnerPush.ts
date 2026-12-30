import { after } from "next/server";
import webpush from "web-push";
import { shopDatabase } from "./guideShopDb";
type Sql = ReturnType<typeof shopDatabase>;
export async function publicKey(sql: Sql) {
  const keys = webpush.generateVAPIDKeys();
  await sql`insert into td_notify_keys(id,pub,secret) values(1,${keys.publicKey},${keys.privateKey}) on conflict do nothing`;
  return (await sql`select pub from td_notify_keys where id=1`)[0].pub;
}
export async function subscription(
  sql: Sql,
  uid: string,
  admin: boolean,
  raw: string,
  remove: boolean,
) {
  const item = JSON.parse(raw);
  const endpoint = new URL(item.endpoint);
  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.port ||
    (![
      "fcm.googleapis.com",
      "updates.push.services.mozilla.com",
      "web.push.apple.com",
      "push.services.mozilla.com",
    ].includes(endpoint.hostname) &&
      !endpoint.hostname.endsWith(".notify.windows.com"))
  )
    return false;
  if (remove) {
    await sql`delete from td_notify where uid=${uid} and endpoint=${endpoint.href}`;
    return true;
  }
  if (
    !admin &&
    !(await sql`select 1 from td_firms where uid=${uid} and active`).length
  )
    return false;
  if (
    !/^[a-zA-Z0-9_-]{87}$/.test(item.keys?.p256dh) ||
    !/^[a-zA-Z0-9_-]{22}$/.test(item.keys?.auth)
  )
    return false;
  await sql`insert into td_notify(endpoint,uid,owner,keys) values(${endpoint.href},${uid},${admin},${JSON.stringify({ p256dh: item.keys.p256dh, auth: item.keys.auth })}::jsonb) on conflict(endpoint) do update set uid=excluded.uid,owner=excluded.owner,keys=excluded.keys`;
  return true;
}
export function alertReferral(code: string, id: string) {
  after(async () => {
    const sql = shopDatabase();
    const list =
      await sql`select endpoint,keys,pub,secret from td_notify cross join td_notify_keys where owner or uid in (select uid from td_firms where code=${code} and active)`;
    await Promise.allSettled(
      list.map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: s.keys },
            JSON.stringify({ id: id.slice(0, 8) }),
            {
              TTL: 86400,
              timeout: 6000,
              vapidDetails: {
                subject: "mailto:info@td-fahrzeugcodierung.de",
                publicKey: s.pub,
                privateKey: s.secret,
              },
            },
          );
        } catch (e) {
          if ([404, 410].includes((e as { statusCode: number }).statusCode))
            await sql`delete from td_notify where endpoint=${s.endpoint}`;
          else console.warn("TD: Push nicht zugestellt");
        }
      }),
    );
  });
}

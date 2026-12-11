import "server-only";
import { createHash, createHmac } from "node:crypto";
import { shopDatabase } from "./guideShopDb";
import { SEO_ORIGIN } from "./indexNowConfig";

export const privateHeaders={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"};
export const tokenHash=(token:string)=>createHash("sha256").update(token).digest("hex");
export function sameOrigin(request:Request){return request.headers.get("origin")===SEO_ORIGIN;}
export async function requestBody(request:Request) {
  if(Number(request.headers.get("content-length")??0)>24000)throw new Error("Anfrage zu groß.");
  const raw=await request.text();
  if(raw.length>24000)throw new Error("Anfrage zu groß.");
  return JSON.parse(raw);
}
export async function requestDatabase() {
  const sql=shopDatabase();
  await sql`CREATE TABLE IF NOT EXISTS td_customer_requests (
    id uuid PRIMARY KEY,reference text NOT NULL UNIQUE,clerk_user_id text,
    idempotency_key uuid NOT NULL UNIQUE,name text NOT NULL,email text NOT NULL,phone text NOT NULL,
    vehicle text NOT NULL,year text NOT NULL,mode text NOT NULL CHECK(mode IN ('onsite','remote')),
    services jsonb NOT NULL,message text NOT NULL,estimate_cents integer,
    status text NOT NULL DEFAULT 'neu' CHECK(status IN ('neu','rueckfrage','angebot','termin','abgeschlossen')),
    feasibility text NOT NULL DEFAULT 'offen' CHECK(feasibility IN ('offen','machbar','nicht_machbar')),
    offer_cents integer CHECK(offer_cents>0),offer_lines text NOT NULL DEFAULT '',
    customer_note text NOT NULL DEFAULT '',internal_note text NOT NULL DEFAULT '',
    payment_status text NOT NULL DEFAULT 'offen' CHECK(payment_status IN ('offen','angezahlt','bezahlt')),
    appointment_at timestamptz,customer_reply text NOT NULL DEFAULT '',version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`ALTER TABLE td_customer_requests ADD COLUMN IF NOT EXISTS notification_status text NOT NULL DEFAULT 'not_requested'`;
  await sql`CREATE INDEX IF NOT EXISTS td_customer_requests_owner ON td_customer_requests(clerk_user_id,created_at DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS td_customer_offer_links (
    token_hash text PRIMARY KEY,request_id uuid NOT NULL REFERENCES td_customer_requests(id) ON DELETE CASCADE,
    version integer NOT NULL,expires_at timestamptz NOT NULL DEFAULT now()+interval '30 days'
  )`;
  await sql`CREATE TABLE IF NOT EXISTS td_customer_request_limits (bucket text PRIMARY KEY,count integer NOT NULL,expires_at timestamptz NOT NULL)`;
  return sql;
}
export async function allowRequest(request:Request) {
  const secret=process.env.TD_REQUEST_RATE_KEY;
  if(!secret)throw new Error("Request service not configured");
  const ip=(request.headers.get("x-vercel-forwarded-for")??request.headers.get("x-forwarded-for")??"unknown").split(",")[0].trim();
  const bucket=createHmac("sha256",secret).update(`${Math.floor(Date.now()/3600000)}:${ip}`).digest("hex");
  const sql=await requestDatabase();
  await sql`DELETE FROM td_customer_request_limits WHERE expires_at<now()`;
  const [limit]=await sql`INSERT INTO td_customer_request_limits(bucket,count,expires_at) VALUES(${bucket},1,now()+interval '2 hours')
    ON CONFLICT(bucket) DO UPDATE SET count=td_customer_request_limits.count+1 RETURNING count`;
  return Number(limit.count)<=20;
}
